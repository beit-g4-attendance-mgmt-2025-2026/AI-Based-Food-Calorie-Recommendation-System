---

# Feature Completion Checklist

When a feature is completed, perform the following checks before committing.

1. **Run Lint and Tests**

   - Run `pnpm lint` and verify that there are no linting errors.
   - Run `pnpm test` only if a `test` script exists in `package.json`.
   - Do not use `npm test`.

2. **Run Production Build**

   - Run `pnpm build`.
   - Verify that the production build completes successfully without errors.

3. **Verify AGENTS.md and Prettier Compliance**

   - Review all modified files against the project's `AGENTS.md` instructions and Prettier formatting rules.
   - Enforce the following conventions:
     - Use two-space indentation.
     - Use the `@/*` import alias.
     - Retrieve the authenticated user from the session.
     - Never trust a client-provided `userId`.
     - Do not add routes to Swagger documentation unless their corresponding handlers have been implemented.

4. **Suggest a Commit Message**

   - If all checks pass, suggest a short commit message following the cz-git convention.
   - Example: `feat: :sparkles: add food log`
   - Do not create a commit automatically.
   - Only commit when the user explicitly asks you to do so.

**Important:** Report the results of each check clearly. If any check fails, explain the issue and recommend or apply the necessary fix before suggesting a commit message.
