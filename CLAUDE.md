@AGENTS.md

## Project notes

- Spec and open questions: `docs/ROADMAP.md`. Keep it current when you ship a
  roadmap item or a question gets answered.
- Money is integer cents everywhere (DB and `src/lib/domain`). Business rules
  live in `src/lib/domain/*` with tests; pages and actions call them rather
  than re-deriving prices or payouts.
- Never trust prices from the browser: server code reprices from the DB.
- Public reads of boats go through the `yachts_public` view; the `yachts`
  table holds owner and wholesale rates.
- Schema changes go in a new file under `supabase/migrations/`.
- Before pushing: `npm test && npm run lint && npx next typegen && npm run typecheck && npm run build`.
