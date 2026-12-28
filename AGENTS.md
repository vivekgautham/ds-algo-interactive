# Repository Agent Guidelines

## Versioning and Releases

- **Always bump version on changes**: Whenever making functional changes, fixes, or feature updates to the repository, ALWAYS bump the patch version across all version-tracking files:
  - `package.json`
  - `package-lock.json` (both root `version` and `packages[""].version`)
  - `src/constants/version.ts`
  - `index.html` (favicon query strings `?v=X.X.X`)

## Verification Checklist

- **Verification on every change**: Run `npm run format`, `npm run format:check`, `npm run lint` (`--max-warnings 0`), and `npm run build` (`tsc && vite build`).

## Git and Remote Operations

- **NEVER push without explicit user permission**: Never execute `git push` (or push changes to any remote branch/repository) unless the user explicitly requests or approves a push in the conversation.
- **Keep changes local**: After editing files, verifying builds, and running tests, leave the changes local for user review. Never auto-push.
- **Commit message formatting**: Always ensure commit messages strictly follow `commitlint.config.cjs` rules (minimum 5 characters, start with a capital letter, and end with a period `.`).
