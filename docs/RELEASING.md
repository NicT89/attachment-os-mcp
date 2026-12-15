# Versioning and releases

These rules apply to everyone who changes this repo, including Claude Code,
ChatGPT and people.

## Two separate version numbers

| What | Where it lives | When it changes |
|---|---|---|
| **Server version** | `package.json` (`version`), reported as `serverInfo.version` | Every production deploy that changes code |
| **Plugin package version** | `version` in the plugin ZIP's `plugin.json` (outside this repo) | Every new ZIP uploaded to the OpenAI portal (metadata, logo, test cases, skills) |

Tool changes on the server don't need a new ZIP: OpenAI rescans the live
server. New metadata does need a new ZIP with a higher plugin version.

## Picking the next server version (semantic versioning, `MAJOR.MINOR.PATCH`)

- **PATCH** (0.3.0 → 0.3.1): bug fixes, text changes, and nothing tools or
  users depend on changes.
- **MINOR** (0.3.x → 0.4.0): a new tool, a new optional input, a new page, or
  a database migration.
- **MAJOR** (0.x → 1.0.0): the first public listing. After that, any change
  that can break an existing chat: removing or renaming a tool or input,
  making an input required, or changing what a tool returns.

## Release steps

1. **Branch.** Never commit to `main` directly. Use `release/X.Y.Z` or
   `fix/<topic>`, and open a pull request.
2. **Bump** `version` in `package.json` (run `npm version X.Y.Z
   --no-git-tag-version` so `package-lock.json` matches). Move the
   changelog's "unreleased" heading to the new version.
3. **Migrations.** Add new database changes as the next numbered file in
   `db/migrations/`, and never edit a migration that has already been
   applied. Migrations must be additive (old code keeps working with them),
   so they can be applied **before** the deploy.
4. **Test on staging, never on production data.** Create a disposable Neon
   branch and run the built app against it:
   ```sh
   neon branches create --name staging-X-Y-Z --parent main
   neon env pull --branch staging-X-Y-Z --file .env.staging
   psql "$DATABASE_URL_UNPOOLED" -f db/migrations/<new>.sql   # with .env.staging loaded
   npm run typecheck && npm run build
   # start: load .env.staging, set APP_URL=http://localhost:3124, then npx next start -p 3124
   node --env-file=.env.staging scripts/guest-test.mjs http://localhost:3124
   ALLOW_STAGING_DB_TESTS=1 node --env-file=.env.staging scripts/security-db-test.mjs
   neon branches delete staging-X-Y-Z
   ```
   Both must report ALL PASSED.
5. **Owner approval.** Nic approves the pull request, the migrations and the
   deploy. Merging does not deploy, because Vercel isn't connected to GitHub.
6. **Apply migrations** to the production database, then **deploy**
   (`vercel --prod`).
7. **Verify production:** `node scripts/guest-test.mjs
   https://attachment-os.vercel.app`.
8. **Tag** the deployed commit and push the tag:
   `git tag -a vX.Y.Z -m "X.Y.Z" && git push origin vX.Y.Z`.
   A tag means "this exact commit is or was live in production". Never tag
   code that hasn't been deployed, and never move a tag.

## Rolling back

Redeploy the previous tag: `git checkout vX.Y.Z && vercel --prod`, or use
`vercel rollback`. Because migrations are additive, the older code still runs
against the newer database.
