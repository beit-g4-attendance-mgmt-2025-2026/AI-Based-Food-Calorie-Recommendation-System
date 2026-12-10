# Copilot instructions

## Project

- Next.js 16 App Router application using React 19 and TypeScript (strict mode).
- Package manager: pnpm. Use `pnpm-lock.yaml` as the lockfile.
- UI uses Tailwind CSS 4, shadcn/Radix primitives, and Lucide icons.
- PostgreSQL access uses Prisma 7 with `@prisma/adapter-neon`.
- Authentication uses Auth.js/NextAuth beta with GitHub and Google OAuth providers.

## Setup and commands

```bash
pnpm install
pnpm dev
pnpm build
pnpm start
pnpm lint
```

- The development server is available at `http://localhost:3000`.
- Swagger UI is at `/api-docs`; the generated JSON endpoint is `/api/docs`.
- There is currently no test runner or test script in `package.json`, and no test/spec files in the repository.
- To lint one file, use ESLint directly:

```bash
pnpm eslint app/(root)/page.tsx
```

- Format with Prettier using the repository config:

```bash
pnpm prettier --write <file>
```

- Prisma commands:

```bash
pnpm prisma generate
pnpm prisma migrate dev
pnpm prisma migrate deploy
pnpm prisma studio
```

## Environment

The application expects PostgreSQL and authentication environment variables. The currently used/configured names are:

- `DATABASE_URL`
- `AUTH_GITHUB_ID`
- `AUTH_GITHUB_SECRET`
- `AUTH_GOOGLE_ID`
- `AUTH_GOOGLE_SECRET`
- `AUTH_SECRET`

`DATABASE_URL` is consumed in both Prisma configuration and `lib/prisma.ts`. Keep `.env` and other secret-bearing environment files out of source control.

## Architecture

### Next.js and routing

- Server and client pages live under `app/`.
- `(root)/layout.tsx` and `(root)/page.tsx` define the route-grouped home UI.
- API routes live under `app/api/`. The catch-all Auth.js route is `app/api/auth/[...nextauth]/route.ts`.
- `app/api/docs/route.ts` serves the Swagger JSON; `app/api-docs/page.tsx` renders Swagger UI.
- This repository uses Next.js 16 conventions. In particular, the request interception entry point is `proxy.ts`, not `middleware.ts`.
- The root `proxy.ts` re-exports the Auth.js `auth` function. Consult `node_modules/next/dist/docs/` for Next.js 16-specific behavior before changing framework APIs.

### Authentication

- `auth.ts` is the central Auth.js configuration: it installs the Prisma adapter, uses JWT sessions, and registers GitHub and Google providers.
- Import `{ auth }` for server-side session checks and `{ signIn, signOut }` for actions.
- OAuth route handlers must continue to be exported through `app/api/auth/[...nextauth]/route.ts`.

### Database

- The canonical Prisma data model is `prisma/schema.prisma`.
- Generated Prisma sources are written to `app/generated/prisma/` and are intentionally gitignored.
- Import the shared client from `@/lib/prisma`, not a newly constructed Prisma client.
- `prisma.config.ts` supplies migration and datasource configuration to Prisma 7.
- The schema defines `User`, `Account`, `FoodLog`, `Food`, and `WaterLog`, plus gender, activity, and meal enums.
- The existing initial migration appears to describe an older, minimal `User` table and does not match the current schema. Inspect and reconcile migration history against `prisma/schema.prisma` before applying migrations or relying on existing database state.

### Shared helpers

- Use `@/*` aliases for workspace imports; `tsconfig.json` maps `@/*` to the repository root.
- `lib/response.ts` provides the shared `{ data, success }` success and `{ message, success, details, status }` error response shapes.
- Zod body validation belongs behind `lib/validateBody.ts`; route errors should flow through `handleErrorResponse`.
- `lib/fetchHandler.ts` is the shared browser/server fetch wrapper. It adds JSON headers and a 5-second default timeout, aborting with `Request Timeout`.
- `lib/swagger.ts` is the source for API documentation. Update it when adding or changing public API endpoints.

## Repository conventions

- Keep route-handler exports as framework-style named methods such as `GET`, `POST`, and `PATCH`.
- Use the Prisma-enum values exactly as declared in lowercase/underscore form (`sedentary`, `lightly_active`, `breakfast`, and so on).
- Preserve database column mappings in `prisma/schema.prisma`: they intentionally differ from Prisma field names where a snake-case SQL name is used.
- UI components live in `components/`; reusable primitive components belong in `components/ui/`.
- Remote Next.js images are allowlisted in `next.config.ts` for GitHub and Google avatars.
- ESLint uses Next.js core-web-vitals and TypeScript rules. Prettier uses 2-space indentation, semicolons, single quotes, ES5 trailing commas, and LF line endings.
