# Bagh-Chal (Tigers and Goats) - Replit Agent Guide

## Overview

This is a web-based implementation of **Bagh-Chal**, a traditional Nepali turn-based strategy board game. The game features 4 Tigers vs 20 Goats on a 5×5 grid with diagonal lines. It includes a 3D rendered game board using React Three Fiber, with support for Player vs Player (pass-and-play) and Player vs Computer (basic AI) modes. Game results are persisted to a PostgreSQL database.

**Core gameplay:**
- Tigers start at the 4 corners; Goats start off-board
- Phase 1 (Placement): Goat player places one goat per turn, then Tiger moves
- Phase 2 (Movement): After all 20 goats placed, goats move one step to adjacent intersections
- Tigers can capture goats by jumping over them into empty spaces
- Tigers win by capturing 5 goats; Goats win by blocking all tiger movement

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework:** React with TypeScript, bundled by Vite
- **Routing:** Wouter (lightweight client-side router)
- **3D Rendering:** React Three Fiber (`@react-three/fiber`) with Three.js and Drei helpers for the game board and pieces
- **State Management:** Zustand (`create` from `zustand`) for game logic store in `client/src/lib/baghchal.ts`
- **UI Components:** shadcn/ui (new-york style) with Radix UI primitives, styled with Tailwind CSS
- **Animations:** Framer Motion for UI overlays and transitions
- **Data Fetching:** TanStack React Query for server state management
- **CSS:** Tailwind CSS with CSS variables for theming (earthy, Nepali-inspired color palette using Cinzel display font and Quicksand body font)

**Key frontend files:**
- `client/src/lib/baghchal.ts` — Zustand game store with all game logic (piece placement, movement, captures, AI, win conditions)
- `client/src/components/game/Scene.tsx` — 3D canvas with camera, lighting, and game objects
- `client/src/components/game/Board.tsx` — 3D board grid with lines and click targets
- `client/src/components/game/Piece.tsx` — 3D piece rendering (Tiger/Goat) with animations
- `client/src/components/game/GameUI.tsx` — HUD overlay showing stats, turn info, game mode toggles
- `client/src/pages/Home.tsx` — Main page with lobby/game history and game launch
- `client/src/hooks/use-games.ts` — React Query hooks for API calls (create, save, list games)

### Backend Architecture
- **Runtime:** Node.js with Express
- **Language:** TypeScript, run with `tsx` in dev
- **API Pattern:** RESTful JSON API under `/api/` prefix
- **Route Definitions:** Shared route contracts in `shared/routes.ts` using Zod schemas for input validation
- **Build:** Custom build script using Vite (client) + esbuild (server) → outputs to `dist/`

**API Endpoints:**
- `POST /api/games` — Create a new game record
- `PATCH /api/games/:id/finish` — Save completed game with winner, moves, history
- `GET /api/games` — List all games

### Data Storage
- **Database:** PostgreSQL via `DATABASE_URL` environment variable
- **ORM:** Drizzle ORM with `drizzle-zod` for schema-to-validation integration
- **Schema Location:** `shared/schema.ts` — single `games` table
- **Migrations:** Drizzle Kit with `drizzle-kit push` (no migration files needed for dev)
- **Session Store:** `connect-pg-simple` available (not currently used for auth)

**Database Schema:**
- `games` table: `id` (serial PK), `status` (text: active/completed), `winner` (text: tiger/goat/null), `moves` (integer), `createdAt` (timestamp), `history` (jsonb array of moves)

### Shared Code (`shared/` directory)
- `shared/schema.ts` — Database table definitions AND shared TypeScript types for game state (Position, Piece, Move, GameState, PlayerRole, GamePhase)
- `shared/routes.ts` — API route contracts with Zod schemas, plus `buildUrl` helper for parameterized paths

### Path Aliases
- `@/*` → `client/src/*`
- `@shared/*` → `shared/*`
- `@assets` → `attached_assets/`

### Dev vs Production
- **Dev:** `tsx server/index.ts` with Vite middleware for HMR (`server/vite.ts`)
- **Production:** `node dist/index.cjs` serving static files from `dist/public/`

## External Dependencies

- **PostgreSQL** — Primary database, required via `DATABASE_URL` environment variable. Must be provisioned before the app starts.
- **Google Fonts** — Cinzel and Quicksand fonts loaded via CSS import; Architects Daughter, DM Sans, Fira Code, Geist Mono loaded via HTML link tags
- **Transparent Textures** — Wood pattern background texture loaded from `transparenttextures.com` (decorative only)
- **Replit Plugins** — `@replit/vite-plugin-runtime-error-modal`, `@replit/vite-plugin-cartographer`, `@replit/vite-plugin-dev-banner` (dev-only Replit integrations)
- **No authentication** — The app currently has no user auth system; games are anonymous