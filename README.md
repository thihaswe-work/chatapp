# FireChat — Real-time Chat Application

A real-time chat app built with **React 19**, **Firebase**, **TypeScript**, and **Tailwind CSS**.

## Features

- **Public chat room** — everyone can see messages
- **Private direct messages** — 1-on-1 conversations between users
- **Email/Password authentication** — login, register, password reset
- **Real-time updates** — new messages appear instantly via Firestore listeners
- **Pagination** — latest 25 messages on load, "Load Earlier" button for history
- **Scroll management** — stays stable when reading history, auto-scrolls on send
- **Unread badges** — per-user and public chat unread counts in the sidebar
- **Desktop notifications** — browser notifications for new messages
- **Responsive layout** — sidebar collapses into a drawer on mobile

## Tech Stack

| Layer | Tech |
|-------|------|
| UI | React 19, TypeScript, Tailwind CSS 4 |
| Build | Vite 7 + SWC |
| Backend | Firebase Auth, Firestore |
| Real-time | Firestore `onSnapshot` listeners |

## Project Structure

```
src/
├── components/
│   ├── Chat.tsx                  # Coordinator — manages users, message data, unreads
│   ├── ChatHeader.tsx            # Reusable header bar with hamburger toggle
│   ├── ChatInput.tsx             # Shared message input form
│   ├── Login.tsx                 # Login form with forgot-password flow
│   ├── MessageItem.tsx           # Single message bubble component
│   ├── MessageList.tsx           # Scrollable message list + Load Earlier button
│   ├── NewMessagesIndicator.tsx  # "N new messages ↓" floating pill
│   ├── PrivateChat.tsx           # Thin wrapper wiring private chat data
│   ├── PublicChat.tsx            # Thin wrapper wiring public chat data
│   ├── Register.tsx              # Registration form
│   └── SideBar.tsx               # User list sidebar with unread badges
├── hooks/
│   └── useScrollManager.ts       # Shared scroll behavior hook
├── utils/
│   └── notify.ts                 # Browser notification helpers
├── seed.ts                       # Test data seeder (sidebar button)
├── firebase.ts                   # Firebase config and initialization
├── App.tsx                       # Auth gate and root layout
├── index.css                     # Tailwind import and global styles
└── main.tsx                      # ReactDOM entry point
```

## Chat Architecture

### Component roles

| Component | Responsibility |
|-----------|---------------|
| `Chat` | Listens to Firestore for public messages, private messages, users, and unread counts. Passes data down to `PublicChat` or `PrivateChat`. |
| `PublicChat` / `PrivateChat` | Thin wrappers. Map data to shared components, define send functions. |
| `MessageList` | Scrollable container with "Load Earlier" button and message rendering. |
| `MessageItem` | Renders a single bubble with sender name and timestamp. |
| `ChatInput` | Text input + send button. Calls `onSend` with trimmed text. |
| `ChatHeader` | Header with hamburger (mobile), title, subtitle, optional avatar. |
| `NewMessagesIndicator` | Floating pill showing count of unseen messages. |

### Scroll behavior (`useScrollManager`)

The `useScrollManager` hook manages all scroll mechanics:

- **Near-bottom detection** — tracks `isNearBottomRef` on every scroll event (within 100px)
- **Force scroll on send** — `forceScrollRef` triggers unconditional scroll to bottom after the user sends a message
- **Scroll preservation on pagination** — saves `scrollHeight` + `scrollTop` before loading older messages; `useLayoutEffect` restores position before the browser paints using `scrollTop = prevScrollTop + (newScrollHeight - prevScrollHeight)`
- **New message indicator** — when messages arrive while the user is reading history, `newMsgCount` increments and the pill appears
- **Auto-scroll for received messages** — only fires if the user is near the bottom

### Pagination

- Initial load: latest **25** messages (`PAGE_SIZE` in `Chat.tsx`)
- "Load Earlier" button at the top fetches the previous 25 messages
- Older messages are prepended; scroll position is preserved via `useScrollManager`
- Real-time listener subscribes only to messages after the latest loaded timestamp (`startAfter`)

## Getting Started

### Prerequisites

- Node.js 18+
- A Firebase project with **Authentication** (Email/Password) and **Firestore** enabled

### Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Open `http://localhost:5173` in your browser.

### Firebase Configuration

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project (or create one)
3. Enable **Authentication → Sign-in method → Email/Password**
4. Create a **Firestore** database
5. Copy your web app's Firebase config into `src/firebase.ts`

```ts
const firebaseConfig = {
  apiKey: "...",
  authDomain: "...",
  projectId: "...",
  storageBucket: "...",
  messagingSenderId: "...",
  appId: "...",
};
```

### Seed Test Data

After logging in, click **"Seed Test Data"** at the bottom of the sidebar. This creates 4 test users (`alice@test.com`, `bob@test.com`, etc. — password: `test123`) and populates public + private messages with varied timestamps for testing pagination.

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Type-check + production build |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
