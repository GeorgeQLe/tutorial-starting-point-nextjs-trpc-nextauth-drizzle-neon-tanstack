# Next.js + tRPC + NextAuth + Drizzle + Neon + TanStack Query Starter

A modern, type-safe full-stack starter template with authentication, database, and API layer - built as an educational tutorial.

## Learning Through Git History

**This repository is designed to teach.** Each commit represents a logical step in building the application, with extensive comments explaining:

- **WHY** - The reasoning behind each decision
- **WHAT** - What the code does
- **FUTURE** - Potential improvements and extensions

### How to Learn From This Repo

```bash
# See all steps in order
git log --oneline --reverse

# View a specific step with full explanation
git show <commit-hash>

# Example: See Step 6 (tRPC setup)
git show 223e464
```

## Tech Stack

| Technology | Purpose |
|------------|---------|
| [Next.js 15](https://nextjs.org/) | React framework with App Router |
| [tRPC](https://trpc.io/) | End-to-end type-safe APIs |
| [NextAuth v5](https://authjs.dev/) | Authentication (OAuth) |
| [Drizzle ORM](https://orm.drizzle.team/) | Type-safe database access |
| [Neon](https://neon.tech/) | Serverless Postgres |
| [TanStack Query](https://tanstack.com/query) | Data fetching and caching |
| [Tailwind CSS](https://tailwindcss.com/) | Utility-first styling |
| [shadcn/ui](https://ui.shadcn.com/) | UI components |

## Getting Started

### Prerequisites

- Node.js 18+
- A [Neon](https://neon.tech/) database (free tier available)
- OAuth credentials from [GitHub](https://github.com/settings/developers) and/or [Google](https://console.cloud.google.com/apis/credentials)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/GeorgeQLe/tutorial-starting-point-nextjs-trpc-nextauth-drizzle-neon-tanstack.git
   cd tutorial-starting-point-nextjs-trpc-nextauth-drizzle-neon-tanstack
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```

   Then edit `.env.local` with your actual values:
   ```env
   DATABASE_URL="postgres://..."
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"
   GITHUB_CLIENT_ID="your-github-client-id"
   GITHUB_CLIENT_SECRET="your-github-client-secret"
   GOOGLE_CLIENT_ID="your-google-client-id"
   GOOGLE_CLIENT_SECRET="your-google-client-secret"
   ```

4. **Push database schema**
   ```bash
   npm run db:push
   ```

5. **Start development server**
   ```bash
   npm run dev
   ```

6. **Open [http://localhost:3000](http://localhost:3000)**

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── api/
│   │   ├── auth/[...nextauth]/  # NextAuth API routes
│   │   └── trpc/[trpc]/         # tRPC API handler
│   ├── login/              # Login page
│   ├── layout.tsx          # Root layout with providers
│   ├── page.tsx            # Home page
│   └── home-content.tsx    # Client-side home content
├── components/
│   ├── ui/                 # shadcn/ui components
│   ├── header.tsx          # Navigation header
│   └── providers.tsx       # Context providers
├── lib/
│   ├── auth.ts             # NextAuth configuration
│   ├── db/
│   │   ├── index.ts        # Database connection
│   │   └── schema.ts       # Drizzle schema
│   └── utils.ts            # Utility functions
└── trpc/
    ├── init.ts             # tRPC initialization
    ├── client.ts           # Client-side hooks
    ├── server.ts           # Server-side caller
    ├── query-client.ts     # TanStack Query config
    └── routers/
        ├── _app.ts         # Root router
        └── user.ts         # User procedures
```

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run db:push` | Push schema changes to database |
| `npm run db:studio` | Open Drizzle Studio GUI |
| `npm run db:generate` | Generate migration files |
| `npm run db:migrate` | Run migrations |

## Authentication

This starter uses NextAuth v5 with OAuth providers:

- **GitHub** - Sign in with GitHub account
- **Google** - Sign in with Google account

Sessions are stored in the database using the Drizzle adapter.

### Adding More Providers

Edit `src/lib/auth.ts` to add providers:

```typescript
import Discord from "next-auth/providers/discord";

providers: [
  GitHub({ ... }),
  Google({ ... }),
  Discord({
    clientId: process.env.DISCORD_CLIENT_ID!,
    clientSecret: process.env.DISCORD_CLIENT_SECRET!,
  }),
],
```

## tRPC Usage

### Server Components

```typescript
import { api } from "@/trpc/server";

export default async function Page() {
  const caller = await api();
  const data = await caller.user.getMe();
  return <div>{data?.name}</div>;
}
```

### Client Components

```typescript
"use client";
import { api } from "@/trpc/client";

export function UserProfile() {
  const { data, isLoading } = api.user.getMe.useQuery();

  if (isLoading) return <div>Loading...</div>;
  return <div>{data?.name}</div>;
}
```

### Adding New Procedures

1. Create a new router in `src/trpc/routers/`:
   ```typescript
   // src/trpc/routers/posts.ts
   export const postsRouter = createTRPCRouter({
     getAll: publicProcedure.query(async ({ ctx }) => {
       return ctx.db.query.posts.findMany();
     }),
   });
   ```

2. Add to the app router in `src/trpc/routers/_app.ts`:
   ```typescript
   import { postsRouter } from "./posts";

   export const appRouter = createTRPCRouter({
     posts: postsRouter,
     // ...
   });
   ```

## Database

### Schema

The database schema is defined in `src/lib/db/schema.ts` and includes:

- `users` - User accounts
- `accounts` - OAuth provider connections
- `sessions` - Active sessions
- `verificationTokens` - Email verification tokens

### Adding Tables

```typescript
// src/lib/db/schema.ts
export const posts = pgTable("post", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  title: text("title").notNull(),
  content: text("content"),
  authorId: text("authorId").references(() => users.id),
  createdAt: timestamp("createdAt").defaultNow(),
});
```

Then run:
```bash
npm run db:push
```

## Tutorial Steps

| Step | Description |
|------|-------------|
| 1 | Environment variables template |
| 2 | Next.js + Tailwind + shadcn/ui scaffold |
| 3 | Install core dependencies |
| 4 | Drizzle schema and database config |
| 5 | NextAuth v5 configuration |
| 6 | tRPC setup with TanStack Query |
| 7 | User router with procedure examples |
| 8 | Context providers in layout |
| 9 | Login page with OAuth buttons |
| 10 | Home page with auth and tRPC demos |

## Related Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [tRPC Documentation](https://trpc.io/docs)
- [NextAuth.js Documentation](https://authjs.dev/)
- [Drizzle ORM Documentation](https://orm.drizzle.team/docs/overview)
- [Neon Documentation](https://neon.tech/docs)
- [TanStack Query Documentation](https://tanstack.com/query/latest/docs)

## License

MIT

---

Built for educational purposes.
