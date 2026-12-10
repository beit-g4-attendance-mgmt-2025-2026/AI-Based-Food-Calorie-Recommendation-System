# Repository Guidelines

## Project Structure

This is a Next.js 16 App Router application using React 19, TypeScript (strict), Auth.js/NextAuth beta, Prisma 7 with `@prisma/adapter-neon`, PostgreSQL/Neon, Tailwind CSS 4, and shadcn/Radix primitives.

- `app/`: routes, layouts, pages, API handlers, and global styles. The home UI is the `(root)` route group: `app/(root)/layout.tsx` and `app/(root)/page.tsx`.
- `app/api/auth/[...nextauth]/route.ts`: Auth.js catch-all. Keep exporting `handlers` from here.
- `app/api/docs/route.ts` and `app/api-docs/page.tsx`: Swagger JSON and Swagger UI (`/api/docs`, `/api-docs`).
- `components/`: reusable React components; shared UI primitives are in `components/ui/`.
- `lib/`: shared Prisma client, API response helpers, Zod validation, fetch utilities, and Swagger definitions.
- `prisma/schema.prisma`: canonical data model (`User`, `Account`, `FoodLog`, `Food`, `WaterLog`, plus gender, activity, and meal enums). `prisma.config.ts` supplies Prisma 7 datasource and migration config.
- `prisma/migrations/`: migration history. The committed init migration (`20260628093542_init`) creates an older `"User"` table (`serial` id, email, name) and does not match the current schema. Reconcile or replace that migration before `prisma migrate dev` or relying on the database.
- `app/generated/prisma/`: generated Prisma client. It is gitignored. Import the shared client from `@/lib/prisma`. Do not construct another `PrismaClient`.
- `public/`: static images and other public assets.
- `auth.ts`: Auth.js config. Prisma adapter, JWT sessions, GitHub and Google providers. Import `{ auth }` for server session checks and `{ signIn, signOut }` for actions.
- `proxy.ts`: Next.js 16 request interception entry (the replacement for `middleware.ts`). It re-exports `auth` and does not gate routes or require a session. Do not add `middleware.ts`.
- Tests are not configured. There is no test script. Add tests in `tests/` or as colocated `*.test.ts(x)` when introducing a runner, and document the command in the same change.

Food logs, water logs, and recommendations exist in the schema and in `lib/swagger.ts`. They do not have route handlers yet. Document a path in Swagger only after its handler exists.

## Development Commands

Use pnpm and the committed `pnpm-lock.yaml`:

```bash
pnpm dev       # Local server at http://localhost:3000
pnpm lint      # ESLint (eslint.config.mjs: Next.js core-web-vitals and TypeScript)
pnpm build     # Production build
pnpm start     # Serve the production build
pnpm commit    # Conventional commit via cz-git (commitizen)
```

Prisma:

```bash
pnpm prisma generate
pnpm prisma migrate dev
pnpm prisma migrate deploy
pnpm prisma studio
```

Format with the repo Prettier config (`pnpm prettier --write <file>`). Lint one file with `pnpm eslint <file>`.

Set database and OAuth variables in `.env` before running auth or Prisma-backed code. Names in use:

- `DATABASE_URL` (Prisma config and `lib/prisma.ts`)
- `AUTH_SECRET`
- `AUTH_GITHUB_ID`
- `AUTH_GITHUB_SECRET`
- `AUTH_GOOGLE_ID`
- `AUTH_GOOGLE_SECRET`

`.gitignore` ignores `.env*`, which also ignores `.env.example`. Apply schema changes through Prisma migrations. Do not edit the database by hand.

## Coding Style & Naming

Use TypeScript with strict typing and the `@/*` alias (`tsconfig.json` maps it to the repo root). Prettier is the formatting target: two-space indentation, semicolons, single quotes, ES5 trailing commas, LF line endings. Some existing `lib/` and layout files still use tabs and double quotes; format files you touch.

Name React components in PascalCase (`UserProfile.tsx`), utility modules in camelCase (`fetchHandler.ts`), and App Router files with Next.js names (`route.ts`, `page.tsx`, `layout.tsx`). Export route handlers as `GET`, `POST`, `PATCH`, and `DELETE`.

Reuse `cn`, `lib/response.ts` (`handleSuccessResponse`, `handleErrorResponse`), `lib/validateBody.ts`, and `components/ui/` instead of duplicating them. Success responses are `{ data, success }`. Error responses are `{ message, success, details, status }`.

Use Prisma enum values as declared (`male`, `sedentary`, `breakfast`). Keep the snake_case `@map` column names in `schema.prisma`. `lib/fetchHandler.ts` returns parsed JSON on success and a `NextResponse` on many failures; do not treat those as one return type until that is unified.

Remote images are allowlisted in `next.config.ts` for GitHub and Google avatars. Run `pnpm lint` before submitting changes.

## Data Model

Height is stored as cm and weight as lb. Do not compute `bmi` by mixing those units. `FoodLog.totalCal` is separate from the related `Food` rows, so updates must keep them consistent. Prefer indexes on `userId` (and log `createdAt`) when adding queries by user or day.

`auth.ts` does not copy the database user id onto the session. When adding protected routes, set `session.user.id` from the JWT (`token.sub`) in a session callback before reading it.

## Testing Guidelines

No test runner or coverage threshold is configured. For new business logic, add focused unit or route tests and document the runner and command in the same change. At minimum, run `pnpm lint` and `pnpm build` when dependencies and environment permit.

## Commits & Pull Requests

`pnpm commit` uses cz-git (`useEmoji: true` in `package.json`). Follow that config. Commit messages look like `feat: :sparkles: auth`, `docs: :memo: api docs`, and `chore: :hammer: formatting`. `changelog.config.js` is a separate commitizen config and is not what `pnpm commit` runs. Keep commits small and descriptive.

Pull requests should explain the user-visible or architectural change, identify database migrations and environment-variable changes, include validation commands run, and add screenshots for UI changes. Call out authentication, authorization, or data-model implications explicitly.

## Security & Configuration

Never commit `.env` files, OAuth secrets, database URLs, or access tokens. API handlers must derive the user from the authenticated session and enforce ownership checks. Do not trust a client-provided `userId` in a body or query, including in new Swagger examples.

## Mobile-First Responsive Design Rules

All UI components and pages must be fully responsive across mobile, tablet, laptop, and desktop screen sizes.

### 1. Mobile-First Approach

- Always follow a mobile-first design approach.
- Start with small-screen layouts, then progressively enhance them for larger screens using Tailwind CSS responsive breakpoints.
- Never assume users will access the application only from desktop devices.

### 2. Responsive Breakpoints

Use Tailwind CSS breakpoints consistently:

- Default: Mobile (< 640px)
- `sm`: Small tablets and large phones (≥ 640px)
- `md`: Tablets (≥ 768px)
- `lg`: Laptops and desktops (≥ 1024px)
- `xl`: Large desktops (≥ 1280px)
- `2xl`: Extra-large screens (≥ 1536px)

### 3. Layout and Spacing

- Avoid fixed widths that cause horizontal overflow on smaller screens.
- Prefer responsive utilities such as `w-full`, `max-w-*`, `min-w-0`, `flex-wrap`, and responsive grid layouts.
- Use appropriate responsive padding, margins, gaps, and container widths.
- Ensure content remains readable and properly aligned at every breakpoint.

### 4. Navigation and Components

- Make navigation menus mobile-friendly. Use a collapsible menu or mobile navigation when appropriate.
- Ensure dialogs, dropdowns, popovers, forms, tables, cards, and sidebars work correctly on mobile.
- Use horizontally scrollable tables only when necessary.
- Ensure buttons and interactive elements are easy to tap on touchscreens.
- Prevent text truncation and overlapping UI elements.

### 5. Typography and Images

- Use responsive typography when appropriate, such as `text-sm md:text-base lg:text-lg`.
- Ensure headings and long text wrap naturally without overflowing.
- Images and media must scale within their containers using appropriate responsive sizing and aspect ratios.

### 6. Accessibility and Touch Support

- Maintain sufficient color contrast and readable font sizes.
- Provide visible focus states for keyboard navigation.
- Do not rely exclusively on hover interactions; support touch interactions.
- Use semantic HTML and accessible labels for interactive elements.

### 7. Responsive Verification

Before considering a UI feature complete:

- Check layouts at 375px, 390px, 768px, 1024px, and 1440px viewport widths.
- Verify that there is no unintended horizontal scrolling.
- Check navigation, forms, dialogs, tables, buttons, and other interactive components.
- Fix layout issues before reporting the feature as complete.
- If browser or device testing tools are unavailable, clearly report that responsive behavior has not been visually verified.

### Important

- Preserve the existing design system, component architecture, and visual consistency.
- Do not unnecessarily redesign desktop layouts when implementing mobile responsiveness.
- Do not solve responsive issues by simply hiding important content on mobile.
- Prefer clean, maintainable Tailwind CSS classes over unnecessary custom CSS.

## Data Fetching & Server Actions

Use Next.js Server Actions as the default approach for data fetching and data mutations.

### 1. Data Fetching

- Prefer fetching data directly from the database using Prisma in Server Components.
- Do not create or call internal API routes for data fetching when the operation can be handled directly on the server.
- Do not use `fetch()` to call the application's own API routes from Server Components.
- Keep database queries and sensitive business logic on the server.
- Reuse shared Prisma utilities from `@/lib/prisma`.

### 2. Server Actions

- Use Server Actions for client-triggered data operations, including creating, updating, and deleting records.
- Organize Server Actions in appropriate files using the `'use server'` directive.
- Validate all incoming data on the server using the existing Zod validation utilities.
- Always authenticate users on the server using `auth()` and enforce authorization and resource ownership.
- Never trust client-provided `userId` values.
- Return consistent response structures and handle errors appropriately.

### 3. Client Components

- Use Server Actions when Client Components need to trigger server-side operations.
- Do not expose database queries, Prisma operations, secrets, or sensitive business logic to Client Components.
- Use React state and appropriate loading states when handling asynchronous Server Actions.

### 4. API Routes

- Do not create API routes for internal application data fetching or mutations when Server Actions or Server Components are sufficient.
- Keep API routes only when an actual HTTP API is required, such as external integrations, third-party consumers, webhooks, or public endpoints.
- Preserve existing API routes unless the user explicitly requests changes.

### Important

- Prefer Server Components for initial data fetching.
- Prefer Server Actions for client-triggered mutations.
- Avoid unnecessary API endpoints and duplicate data-fetching logic.
- Follow the existing project architecture and reuse established utilities.
