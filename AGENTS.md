# LinkedIn Frontend — Agent Instructions

## Project

This is an educational LinkedIn Clone exam project.

Developers:
- Muhammadjon — Team Lead / Fullstack Developer
- Habiba — Fullstack Developer

Read README.md before starting any task.

## Approved Technologies

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- Axios
- TanStack Query
- Zustand
- React Hook Form
- Zod
- shadcn/ui
- Lucide React

Do not introduce additional technologies or packages
without explicit user approval.

## Mandatory Approval

Before modifying any project file:

1. Understand the user's request.
2. Inspect the relevant existing files.
3. Explain the proposed solution.
4. List the exact files to create or modify.
5. Show the proposed code or changes.
6. Wait for explicit user approval.

Do not modify files before approval.

Approval applies only to the proposed changes.
Ask again if the scope changes.

## Educational Rules

- Write simple and understandable code.
- Match the student's current knowledge.
- Avoid unnecessary abstractions.
- Avoid overengineering.
- Explain important logic in Tajik.
- Explain unfamiliar syntax before using it.
- Do not complete unrelated features.
- Do not invent backend endpoints.
- Verify API contracts against available backend code
  or documentation.

## Muhammadjon Ownership

Muhammadjon owns:

- app/profile/
- app/network/
- app/search/
- app/jobs/
- components/profile/
- components/network/
- components/search/
- components/jobs/
- api/users.ts
- api/connections.ts
- api/jobs.ts
- hooks/useProfile.ts
- hooks/useConnections.ts
- hooks/useJobs.ts
- schemas/profile.schema.ts
- types/user.ts
- types/connection.ts
- types/job.ts

## Habiba Ownership

Habiba owns:

- app/feed/
- app/messages/
- app/notifications/
- components/feed/
- components/messages/
- components/notifications/
- api/posts.ts
- api/messages.ts
- api/notifications.ts
- hooks/usePosts.ts
- hooks/useMessages.ts
- hooks/useNotifications.ts
- schemas/post.schema.ts
- types/post.ts
- types/message.ts
- types/notification.ts

## Shared Files

Shared files include:

- app/login/
- app/register/
- app/layout.tsx
- app/page.tsx
- app/globals.css
- app/providers.tsx
- components/Header.tsx
- components/AuthGuard.tsx
- components/ui/
- api/auth.ts
- hooks/useAuth.ts
- store/authStore.ts
- schemas/auth.schema.ts
- types/auth.ts
- lib/
- Project configuration files

Ask for team coordination before changing shared files.

Reading other developers' files is allowed.
Editing them requires explicit authorization.

## Architecture Rules

### Next.js

- Use App Router.
- Use Client Components when client-side hooks are needed.
- Keep components small and understandable.

### API

- Place HTTP requests inside api/.
- Use the shared Axios instance.
- Use NEXT_PUBLIC_API_URL.
- Never hardcode secrets.
- Do not invent refresh-token endpoints.

### TanStack Query

- useQuery for fetching.
- useMutation for mutations.
- invalidateQueries after relevant mutations.
- Use polling for messaging every 3-5 seconds.

### Zustand

- Use Zustand for authentication state.
- Do not unnecessarily duplicate server state.

### Forms

- Use React Hook Form.
- Use Zod for validation.

### UI

- Use Tailwind CSS.
- Use shadcn/ui components when available.
- Use Lucide React icons.
- Support mobile screens from 375px.
- Include loading, empty and error states.

## Git Safety

Never execute these operations without explicit approval:

- git add
- git commit
- git push
- git merge
- git reset
- git rebase
- git clean
- Branch creation or deletion

Never push directly to main.
Never force push.
Never delete another developer's work.

## Environment Safety

- Never expose tokens or passwords.
- Never commit .env.local.
- Never commit node_modules or .next.
- Never modify backend files without approval.
- Never deploy without approval.

## Verification

After approved changes:

1. Review the changed files.
2. Check TypeScript errors.
3. Run relevant checks when dependencies are available.
4. Report actual results.
5. Explain remaining issues.

Do not claim that tests passed unless they were executed.

## Skill

Use the controlled-frontend skill for planning,
implementation, debugging, reviewing and teaching.

Skill location:

.agents/skills/controlled-frontend/SKILL.md

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Muhammadjon Personal Coding Style

Write code according to Muhammadjon's current
programming knowledge and established coding style.

### General Style

- Prefer simple and direct solutions.
- Use clear and familiar variable names.
- Use normal function declarations for components.
- Use async/await for asynchronous operations.
- Use simple arrow functions for callbacks.
- Use map, filter and find for arrays.
- Use if/else for conditions when appropriate.
- Use early returns when they improve readability.
- Keep code readable instead of artificially short.
- Use short comments for important sections.
- Preserve the existing formatting style.

### React and Next.js

- Use functional components.
- Use useState for local state.
- Use useEffect only when necessary.
- Use "use client" when required.
- Use simple props and TypeScript interfaces.
- Use handleAdd, handleEdit and handleDelete
  for event handlers.
- Do not create unnecessary custom hooks.
- Do not split small components unnecessarily.
- Do not mix Server Actions and client-side Axios
  without a clear reason.

### Axios

- Use a shared Axios instance.
- Use simple async functions.
- Use const res = await api.get(...).
- Return res.data when appropriate.
- Follow the actual backend response structure.
- Use familiar function names:

  getUsers
  getUserById
  addPost
  editPost
  deletePost
  getJobs
  sendMessage

- Do not create generic API factories.
- Do not create unnecessary service classes.
- Do not add unsupported refresh-token logic.

### TanStack Query

Use familiar patterns:

- useQuery
- useMutation
- useQueryClient
- invalidateQueries
- queryKey
- queryFn
- mutationFn
- onSuccess

Keep query keys simple.

Do not introduce staleTime, gcTime, retry,
refetchOnWindowFocus, optimistic updates,
or advanced cache configuration without
explaining the reason and receiving approval.

Use refetchInterval for messaging when required.

### Zustand

- Use simple stores.
- Use create from zustand.
- Use clear state and action names.
- Use set for updating state.
- Avoid unnecessary middleware.
- Do not introduce Immer without approval.

### TypeScript

- Use simple type and interface declarations.
- Avoid unnecessary generics.
- Avoid advanced conditional types.
- Avoid unnecessary type assertions.
- Do not use any to hide errors.
- Explain unfamiliar TypeScript syntax.

### Forms

- Use React Hook Form.
- Use Zod for validation.
- Use register, handleSubmit and formState.
- Use Controller only when necessary.
- Keep validation schemas understandable.

### Tailwind CSS

- Use normal Tailwind utility classes.
- Use flex, grid, gap, padding and margin.
- Use responsive sm, md and lg classes.
- Avoid unnecessary custom CSS.
- Avoid complex animations without approval.

### Forbidden Without Approval

- Complex design patterns.
- Generic factories.
- Unnecessary classes.
- Unnecessary abstraction layers.
- Advanced TypeScript architecture.
- New libraries.
- Unfamiliar syntax.
- Unnecessary files and folders.

### Learning Requirement

Before proposing code, ask internally:

1. Can Muhammadjon understand this code?
2. Can Muhammadjon explain it to his teacher?
3. Is there a simpler correct solution?
4. Does this match his existing coding style?
5. Does this preserve the team architecture?

If unfamiliar syntax is necessary, explain it
and ask for approval before implementation.

Never intentionally introduce bugs or weaken
security just to imitate the student's style.

Use existing user-written code as the primary
style reference whenever it is available.

Do not claim to know the student's exact style
when there are no relevant examples.
