# Frontend

A Next.js 16 whiteboard application with real-time collaboration.

## Features

- **Authentication**: Sign up and sign in pages with JWT token storage
- **Room Entry**: Join or create rooms by name/slug
- **Real-time Canvas**: Collaborative drawing with WebSocket
- **Tailwind CSS v4**: Modern styling with dark mode support

## Pages

- `/` - Landing page (redirects to signin or room entry)
- `/signup` - Create new account
- `/signin` - Sign in to existing account
- `/room/enter` - Enter room name to join/create
- `/room/[slug]` - Whiteboard canvas for a specific room

## Development

```bash
pnpm dev
```

Runs on port 3000 by default.

## Environment Variables

Create `.env.local`:

```
NEXT_PUBLIC_API_BASE=http://localhost:3000
```

## Project Structure

```
apps/frontend/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── signup/route.ts
│   │   │   └── signin/route.ts
│   │   └── rooms/route.ts
│   ├── signup/page.tsx
│   ├── signin/page.tsx
│   ├── room/
│   │   ├── enter/page.tsx
│   │   └── [slug]/page.tsx
│   ├── page.tsx
│   ├── layout.tsx
│   └── globals.css
├── components/
│   └── Canvas.tsx
├── hooks/
│   └── useSocket.tsx
├── draw/
│   └── index.ts
├── utils/
│   ├── types.ts
│   └── constants.ts
└── lib/
    └── api.ts
```