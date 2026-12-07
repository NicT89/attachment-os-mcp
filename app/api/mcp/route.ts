import { createMcpHandler, withMcpAuth } from 'mcp-handler';
import { z } from 'zod';
import { verifyNeonAuthToken } from '@/lib/auth';
import { database } from '@/lib/db';

export const runtime = 'nodejs';

const profileFields = ['summary', 'preferred_tone', 'conflict_preferences', 'support_preferences'] as const;
const profileField = z.enum(profileFields);
const preference = z.string().trim().min(1).max(500);
const total = z.number().int().min(0).max(12).nullable();

type ProfileRow = Record<(typeof profileFields)[number], string | null>;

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

/** The verified Neon Auth user id, set by withMcpAuth below. Every query filters on it. */
function userIdFrom(ctx: { http?: { authInfo?: { extra?: Record<string, unknown> } } }) {
  const userId = ctx.http?.authInfo?.extra?.userId;
  return typeof userId === 'string' && userId ? userId : undefined;
}

const handler = createMcpHandler((server) => {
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
      description: 'Replace the signed-in user’s profile with the complete set of fields they have reviewed and explicitly approved. Omitted preferences are cleared.',
      inputSchema: z.strictObject({
        summary: z.string().trim().min(1).max(1000),
        preferred_tone: preference.optional(),
        conflict_preferences: preference.optional(),
        support_preferences: preference.optional(),
      }),
      annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
    },
    async ({ summary, preferred_tone, conflict_preferences, support_preferences }, ctx) => {
      const userId = userIdFrom(ctx);
      if (!userId) return failure('Sign in to save your profile.');
      try {
        await database()`
          insert into relationship_profiles
            (user_id, summary, preferred_tone, conflict_preferences, support_preferences, updated_at)
          values
            (${userId}, ${summary}, ${preferred_tone ?? null}, ${conflict_preferences ?? null}, ${support_preferences ?? null}, now())
          on conflict (user_id) do update set
            summary = excluded.summary,
            preferred_tone = excluded.preferred_tone,
            conflict_preferences = excluded.conflict_preferences,
            support_preferences = excluded.support_preferences,
            updated_at = now()`;
        return result({ saved: true });
      } catch {
        return failure('Could not save your profile.');
      }
    },
  );

  server.registerTool(
    'get_relationship_context',
    {
      description: 'Read only the fields needed for the current task from the signed-in user’s approved profile. Use the smallest relevant field list.',
      inputSchema: z.strictObject({ requiredFields: z.array(profileField).min(1).max(4) }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ requiredFields }, ctx) => {
      const userId = userIdFrom(ctx);
      if (!userId) return failure('Sign in to read your profile.');
      try {
        const rows = (await database()`
          select summary, preferred_tone, conflict_preferences, support_preferences
          from relationship_profiles where user_id = ${userId}`) as ProfileRow[];
        const row = rows[0];
        // Return only the requested fields (columns are a fixed allow-list, never user text).
        const profile = row ? Object.fromEntries([...new Set(requiredFields)].map((f) => [f, row[f]])) : null;
        return result({ profile });
      } catch {
        return failure('Could not read your profile.');
      }
    },
  );

  server.registerTool(
    'delete_relationship_profile',
    {
      description: 'Delete the signed-in user’s saved profile after they explicitly confirm deletion.',
      inputSchema: z.strictObject({ confirmed: z.literal(true) }),
      annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
    },
    async (_args, ctx) => {
      const userId = userIdFrom(ctx);
      if (!userId) return failure('Sign in to delete your profile.');
      try {
        await database()`delete from relationship_profiles where user_id = ${userId}`;
        return result({ deleted: true });
      } catch {
        return failure('Could not delete your profile.');
      }
    },
  );
}, { serverInfo: { name: 'attachment-os', version: '0.1.0' } });

const authenticatedHandler = withMcpAuth(handler, async (_request, token) => {
  if (!token) return undefined;
  const userId = await verifyNeonAuthToken(token);
  if (!userId) return undefined;
  return { token, clientId: 'attachment-os', scopes: [], extra: { userId } };
}, { required: true });

export { authenticatedHandler as GET, authenticatedHandler as POST };
