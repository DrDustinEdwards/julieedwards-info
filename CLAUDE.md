# CLAUDE.md - julieedwards.info

Site for Julie Edwards, trustee on the Bluff Dale ISD School Board: one page on a Worker, its copy in D1, edited through Carrel.

## Rules for this repo

- **Facts.** This is a real person's site. Keep content faithful to what she provides; never invent positions, claims or quotes.
- **Sections.** The page is a fixed set of sections. Carrel never unpublishes, renames, trashes or deletes one; removing a section is a change to `app/lib/source.ts` and the seed.
- **Production.** Never deploy, tag, release or run production DDL from a session, except a table drop Dustin approved on a card with row counts; a merge deploys. Back up and restore D1 only with d1-dump.

## Commands

- `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test`.
