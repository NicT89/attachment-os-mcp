import { createMcpHandler } from 'mcp-handler';
import { z } from 'zod';
import { allowRequest } from '@/lib/rate-limit';
import { appUrl } from '@/lib/app-url';
import { database } from '@/lib/db';
import { createGuestSession, createSaveCode, guestSessionId } from '@/lib/guest';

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
    server.registerTool(
      'start_guest_session',
      {
        description:
          'Start a private guest session. No sign-in is needed. Call this once before saving or reading a profile, and pass the returned guestKey to the other tools. Keep the guestKey private: do not show it to the user. Unsaved guest data is deleted after 24 hours.',
        inputSchema: z.strictObject({}),
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
      },
      async () => {
        try {
          if (!await allowRequest('new-session', 'global', 60)) return failure('Session limit reached. Try again shortly.');
          return result(await createGuestSession());
        } catch {
          return failure('Could not start a guest session.');
        }
      },
    );

    server.registerTool(
      'score_attachment_reflection',
      {
        description: 'Score two questionnaire totals from 0 to 12. Use null for an incomplete scale. Send only totals.',
        inputSchema: z.strictObject({ anxietyTotal: total, avoidanceTotal: total }),
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
      async ({ anxietyTotal, avoidanceTotal }) =>
        result({ anxiety: score(anxietyTotal), avoidance: score(avoidanceTotal), scaleMaximum: 100 }),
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
        annotations: { readOnlyHint: true, openWorldHint: false },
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
          'Only when the user says they want to keep their report: create a one-time link where they can create a free account (or sign in) and save their profile. The link works for one hour. Share the link with the user.',
        inputSchema: z.strictObject({ guestKey }),
        annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
      },
      async ({ guestKey }) => {
        try {
          const sessionId = await guestSessionId(guestKey);
          if (!sessionId) return failure(EXPIRED);
          if (!await allowRequest('guest', sessionId, 30)) return failure('Request limit reached. Try again shortly.');
          const saved = await createSaveCode(sessionId);
          if (!saved) return failure(EXPIRED);
          return result({ saveUrl: `${appUrl()}/save?code=${saved.code}`, expiresAt: saved.expiresAt });
        } catch {
          return failure('Could not create a save link.');
        }
      },
    );
  },
  { serverInfo: { name: 'attachment-os', version: '0.2.0' } },
);

export { handler as GET, handler as POST };
