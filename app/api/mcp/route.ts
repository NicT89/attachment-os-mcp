import { createMcpHandler } from 'mcp-handler';
import { z } from 'zod';
import { allowRequest } from '@/lib/rate-limit';
import { appUrl } from '@/lib/app-url';
import { version } from '@/package.json';
import { database } from '@/lib/db';
import { createGuestSession, createSaveCode, guestSessionId } from '@/lib/guest';
import { QUIZ_URI, QUIZ_MIME, QUIZ_HTML, QUIZ_QUESTIONS, QUIZ_OPTIONS, QUIZ_NOTICE } from '@/lib/attachment-quiz';

export const runtime = 'nodejs';

const profileFields = ['summary', 'preferred_tone', 'conflict_preferences', 'support_preferences'] as const;
const profileField = z.enum(profileFields);
const preference = z.string().trim().min(1).max(500);
const total = z.number().int().min(0).max(12).nullable();
const guestKey = z
  .string()
  .min(20)
  .max(100)
  .describe('The private guestKey returned by start_guest_session. Never show it to the user.');

type ProfileRow = Record<(typeof profileFields)[number], string | null>;

const EXPIRED = 'This guest session has expired or is not valid. Call start_guest_session to begin a new one.';

function result(value: Record<string, unknown>) {
  return {
    structuredContent: value,
    content: [{ type: 'text' as const, text: JSON.stringify(value) }],
  };
}

function failure(message: string) {
  return { isError: true, content: [{ type: 'text' as const, text: message }] };
}

function score(value: number | null) {
  return value === null ? null : Math.round((value / 12) * 1000) / 10;
}

const handler = createMcpHandler(
  (server) => {
    server.registerResource(
      'attachment-quiz',
      QUIZ_URI,
      { title: 'Attachment OS interactive questionnaire', description: 'Eight-question educational relationship reflection and scoring UI.', mimeType: QUIZ_MIME },
      async () => ({
        contents: [{
          uri: QUIZ_URI,
          mimeType: QUIZ_MIME,
          text: QUIZ_HTML.replace('__PLAN_URL__', new URL('/api/plan',appUrl()).href).replace('__VOICE_URL__',new URL('/reflection',appUrl()).href),
          _meta: {
            ui: { domain: new URL(appUrl()).origin, prefersBorder: true, csp: { connectDomains: [new URL(appUrl()).origin], resourceDomains: [] } },
            'openai/widgetDescription': 'Adaptive reflection with an interactive report and 30-day plan. Keep guidance appropriate for teens. Only discuss answers after explicit sharing. Use the plan inside this component as the only tracker.',
            'openai/widgetDomain': new URL(appUrl()).origin,
            'openai/widgetCSP': { connect_domains: [new URL(appUrl()).origin], resource_domains: [] },
          },
        }],
      }),
    );

    server.registerTool(
      'open_attachment_quiz',
      {
        title: 'Start interactive attachment quiz',
        description: 'Open the interactive attachment reflection with adaptive follow-ups, report and 30-day plan when a user asks to take the quiz or start their attachment reflection. Renders a dedicated interactive questionnaire. Let the participant complete the report in the component and choose whether to share answers with chat. Do not repeat the questions unless the component is unavailable. Resume saved plans in this same UI. Never request recovery codes in chat. Do not generate a duplicate tracker. For spoken mode ask one question at a time when Live is active. No guest session, account or saving is required. For ages 13+. If the user says they are under 13, do not start or collect information. If they describe coercion or danger, prioritize safety and trusted support over the quiz. In a non-UI client, use the returned questions and answer options in chat and allow skips.',
        inputSchema: z.strictObject({}),
        outputSchema: z.strictObject({
          questions: z.array(z.string()).length(8),
          options: z.array(z.string()).length(4),
          canSkip: z.literal(true),
          notice: z.string(),
        }),
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
        _meta: {
          ui: { resourceUri: QUIZ_URI, visibility: ['model', 'app'] },
          'openai/outputTemplate': QUIZ_URI,
          'openai/toolInvocation/invoking': 'Opening your reflection',
          'openai/toolInvocation/invoked': 'Quiz ready',
        },
      },
      async () => result({ questions: QUIZ_QUESTIONS, options: QUIZ_OPTIONS, canSkip: true, notice: QUIZ_NOTICE }),
    );

    server.registerTool(
      'start_guest_session',
      {
        description:
          'Start a private guest session. No sign-in is needed. Call this once before saving or reading a profile, and pass the returned guestKey to the other tools. Keep the guestKey private: do not show it to the user. Guest access expires after 24 hours; scheduled cleanup removes expired data.',
        inputSchema: z.strictObject({}),
        outputSchema: z.strictObject({ guestKey: z.string() }),
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
      },
      async () => {
        try {
          if (!await allowRequest('new-session', 'global', 60)) return failure('Session limit reached. Try again shortly.');
          const { guestKey } = await createGuestSession();
          return result({ guestKey });
        } catch {
          return failure('Could not start a guest session.');
        }
      },
    );

    server.registerTool(
      'score_attachment_reflection',
      {
        description: 'Score two questionnaire totals from 0 to 12. Use null for an incomplete scale. Send only totals. Educational reflection only, not a diagnosis or therapy.',
        inputSchema: z.strictObject({ anxietyTotal: total, avoidanceTotal: total }),
        outputSchema: z.strictObject({ anxiety: z.number().nullable(), avoidance: z.number().nullable(), scaleMaximum: z.number(), disclaimer: z.string() }),
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
        _meta: { ui: { visibility: ['model', 'app'] }, 'openai/widgetAccessible': true },
      },
      async ({ anxietyTotal, avoidanceTotal }) =>
        result({ anxiety: score(anxietyTotal), avoidance: score(avoidanceTotal), scaleMaximum: 100, disclaimer: 'Educational reflection only; not a diagnosis or therapy.' }),
    );

    server.registerTool(
      'save_relationship_profile',
      {
        description:
          'Replace the guest’s profile with the complete set of fields they have reviewed and explicitly approved. Omitted preferences are cleared.',
        inputSchema: z.strictObject({
          guestKey,
          summary: z.string().trim().min(1).max(1000),
          preferred_tone: preference.optional(),
          conflict_preferences: preference.optional(),
          support_preferences: preference.optional(),
        }),
        outputSchema: z.strictObject({ saved: z.boolean() }),
        annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
      },
      async ({ guestKey, summary, preferred_tone, conflict_preferences, support_preferences }) => {
        try {
          const sessionId = await guestSessionId(guestKey);
          if (!sessionId) return failure(EXPIRED);
          if (!await allowRequest('guest', sessionId, 30)) return failure('Request limit reached. Try again shortly.');
          await database()`
            insert into guest_profiles
              (session_id, summary, preferred_tone, conflict_preferences, support_preferences, updated_at)
            values
              (${sessionId}, ${summary}, ${preferred_tone ?? null}, ${conflict_preferences ?? null}, ${support_preferences ?? null}, now())
            on conflict (session_id) do update set
              summary = excluded.summary,
              preferred_tone = excluded.preferred_tone,
              conflict_preferences = excluded.conflict_preferences,
              support_preferences = excluded.support_preferences,
              updated_at = now()`;
          return result({ saved: true });
        } catch {
          return failure('Could not save the profile.');
        }
      },
    );

    server.registerTool(
      'get_relationship_context',
      {
        description:
          'Read only the fields needed for the current task from the guest’s approved profile. Use the smallest relevant field list.',
        inputSchema: z.strictObject({ guestKey, requiredFields: z.array(profileField).min(1).max(4) }),
        outputSchema: z.strictObject({ profile: z.strictObject({ summary: z.string().nullable().optional(), preferred_tone: z.string().nullable().optional(), conflict_preferences: z.string().nullable().optional(), support_preferences: z.string().nullable().optional() }).nullable() }),
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
      },
      async ({ guestKey, requiredFields }) => {
        try {
          const sessionId = await guestSessionId(guestKey);
          if (!sessionId) return failure(EXPIRED);
          if (!await allowRequest('guest', sessionId, 30)) return failure('Request limit reached. Try again shortly.');
          const rows = (await database()`
            select summary, preferred_tone, conflict_preferences, support_preferences
            from guest_profiles where session_id = ${sessionId}`) as ProfileRow[];
          const row = rows[0];
          // Return only the requested fields (columns are a fixed allow-list, never user text).
          const profile = row ? Object.fromEntries([...new Set(requiredFields)].map((f) => [f, row[f]])) : null;
          return result({ profile });
        } catch {
          return failure('Could not read the profile.');
        }
      },
    );

    server.registerTool(
      'delete_relationship_profile',
      {
        description: 'Delete the guest’s saved profile after they explicitly confirm deletion.',
        inputSchema: z.strictObject({ guestKey, confirmed: z.literal(true) }),
        outputSchema: z.strictObject({ deleted: z.boolean() }),
        annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
      },
      async ({ guestKey }) => {
        try {
          const sessionId = await guestSessionId(guestKey);
          if (!sessionId) return failure(EXPIRED);
          if (!await allowRequest('guest', sessionId, 30)) return failure('Request limit reached. Try again shortly.');
          await database()`delete from guest_profiles where session_id = ${sessionId}`;
          return result({ deleted: true });
        } catch {
          return failure('Could not delete the profile.');
        }
      },
    );

    server.registerTool(
      'create_save_link',
      {
        description:
          'Only when the user says they want to keep their report: create a one-time link where they can create a free account (or sign in) and save their profile. The link works for up to one hour, capped by guest expiry. Share the link with the user.',
        inputSchema: z.strictObject({ guestKey }),
        outputSchema: z.strictObject({ saveUrl: z.string() }),
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
      },
      async ({ guestKey }) => {
        try {
          const sessionId = await guestSessionId(guestKey);
          if (!sessionId) return failure(EXPIRED);
          if (!await allowRequest('guest', sessionId, 30)) return failure('Request limit reached. Try again shortly.');
          const saved = await createSaveCode(sessionId);
          if (!saved) return failure(EXPIRED);
          return result({ saveUrl: `${appUrl()}/save?code=${saved.code}` });
        } catch {
          return failure('Could not create a save link.');
        }
      },
    );
  },
  { serverInfo: { name: 'attachment-os', version } },
);

export { handler as GET, handler as POST };
