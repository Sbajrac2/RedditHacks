# Bagh-Chal 3D Game

A 3D web-based implementation of the traditional Nepali board game Bagh-Chal (Tigers and Goats).

## Prerequisites

- Node.js v20.19.0 or higher (currently using v18.20.8 - upgrade recommended)
- PostgreSQL database
- npm

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Database Setup

Create a PostgreSQL database and set the connection string:

```bash
# Copy the example env file
cp .env.example .env

# Edit .env and set your DATABASE_URL
# Example: DATABASE_URL=postgresql://user:password@localhost:5432/baghchal
```

### 3. Push Database Schema

```bash
npm run db:push
```

## Running the Project

### Development Mode

```bash
npm run dev
```

The app will start on `http://localhost:5000` (or the port specified in the server config).

### Production Mode

```bash
# Build the project
npm run build

# Start the production server
npm start
```

## Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Run production server
- `npm run check` - Run TypeScript type checking
- `npm run db:push` - Push database schema to PostgreSQL

## Game Features

- 3D rendered game board using React Three Fiber
- Player vs Player (PVP) mode
- Player vs Computer (PVE) mode with basic AI
- Game history persistence in PostgreSQL
- Traditional Bagh-Chal rules:
  - 4 Tigers vs 20 Goats
  - Tigers win by capturing 5 goats
  - Goats win by blocking all tiger movements

## Tech Stack

- **Frontend**: React, TypeScript, React Three Fiber, Tailwind CSS
- **Backend**: Express, Node.js
- **Database**: PostgreSQL with Drizzle ORM
- **Build**: Vite

## Issues Fixed

✅ Missing `INITIAL_TIGERS` constant
✅ Missing `areConnected` function
✅ Duplicate `GameStore` interface declaration
✅ All TypeScript type errors resolved

## Notes

- Node.js v18 is below the recommended version for Vite 7. Consider upgrading to v20.19.0 or v22.12.0+
- The app requires a PostgreSQL database to store game history
# RedditHacks
