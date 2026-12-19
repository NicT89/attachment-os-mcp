import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import { database } from "@/lib/db";
import { allowRequest } from "@/lib/rate-limit";
import { appUrl } from "@/lib/app-url";

const code = z.string().regex(/^[A-Za-z0-9_-]{43}$/);
const schema = z.discriminatedUnion("action", [
  z.strictObject({
    action: z.literal("create"),
    consent: z.literal(true),
    practices: z.array(z.number().int().min(0).max(23)).max(8),
    completed: z.number().int().min(0).max(1073741823),
  }),
  z.strictObject({ action: z.literal("read"), code }),
  z.strictObject({
    action: z.literal("mark"),
    code,
    day: z.number().int().min(0).max(29),
    checked: z.boolean(),
  }),
  z.strictObject({
    action: z.literal("delete"),
    code,
    confirmed: z.literal(true),
  }),
]);
function headers(req: Request) {
  const origin = req.headers.get("origin");
  if (
    !origin ||
    !(
      origin === new URL(appUrl()).origin ||
      /^https:\/\/[a-z0-9-]+\.(web-sandbox\.)?oaiusercontent\.com$/.test(origin)
    )
  )
    return;
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type",
    Vary: "Origin",
    "Cache-Control": "private, no-store",
  };
}
export function OPTIONS(req: Request) {
  const h = headers(req);
  return new Response(null, { status: h ? 204 : 403, headers: h });
}
export async function POST(req: Request) {
  const h = headers(req);
  if (!h) return new Response(null, { status: 403 });
  const reply = (data: object, status = 200) =>
    Response.json(data, { status, headers: h });
  if (req.headers.get("content-type")?.split(";")[0] !== "application/json")
    return reply({}, 415);
  const body = await req.text();
  if (body.length > 1024) return reply({}, 413);
  const parsed = schema.safeParse(
    await Promise.resolve()
      .then(() => JSON.parse(body))
      .catch(() => null),
  );
  if (!parsed.success) return reply({}, 400);
  const input = parsed.data;
  // Only a holder of the random code can read or mutate the plan. No cookies.
  const key =
    input.action === "create"
      ? randomBytes(32).toString("base64url")
      : input.code;
  const hash = createHash("sha256").update(key).digest("hex");
  try {
    const sql = database();
    if (!(await allowRequest("plan-global", "global", 1200)))
      return reply({}, 429);
    if (input.action === "create") {
      if (!(await allowRequest("plan-create", "global", 60)))
        return reply({}, 429);
      await sql`insert into practice_plans(key_hash, practices, completed) values(${hash},${input.practices}::smallint[],${input.completed})`;
      return reply({ code: key, completed: input.completed }, 201);
    }
    if (input.action === "delete") {
      await sql`delete from practice_plans where key_hash=${hash}`;
      return reply({ deleted: true });
    }
    const [row] =
      input.action === "read"
        ? await sql`select completed,practices from practice_plans where key_hash=${hash} and expires_at>now()`
        : await sql`update practice_plans set completed=case when ${input.checked}::boolean then completed | ${1 << input.day}::integer else completed & ~(${1 << input.day}::integer) end where key_hash=${hash} and expires_at>now() returning completed,practices`;
    return row ? reply(row) : reply({}, 404);
  } catch {
    return reply({}, 503);
  }
}
