# Attachment OS MCP route

Copy `app/api/mcp/route.ts` into the existing Next.js app. For a project with
a `src/app` directory, place the route under `src/app/api/mcp` instead.

From the Next.js project root, install the runtime dependencies:

```sh
npm install mcp-handler@2.5.0 @modelcontextprotocol/server@2 zod@4 @supabase/supabase-js
```

Apply `supabase/001_relationship_profiles.sql` once in the Supabase project.
Set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` in `.env.local`. Use the
publishable key so the database applies the signed-in user's row-level policies.

Run the Next.js dev server and connect an MCP client to
`http://localhost:3000/api/mcp` using a valid Supabase user access token as a bearer token.
Do not paste access tokens into chat or commit them to the repository.

The route supports bearer-token testing. ChatGPT sign-in still needs an OAuth
client flow and protected-resource metadata. Verify access with two separate
accounts on the configured Supabase project before deployment.

Anxiety and avoidance totals are each in the range 0–12. Send null for an
incomplete scale. Saving replaces the whole approved profile, clearing omitted
preferences. Reading returns only the requested fields. The caller must obtain
user confirmation before replacing or deleting a profile.
