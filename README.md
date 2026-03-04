# Procyon Command Center

A miniature management system for **Raccoon Warriors** and their **Clans**: roster dashboard, rituals (Recruit, Promote, Encourage, Combat Training), state guard (Idle / Training / Resting), and a global **Clan Hoard** energy pool with concurrency-safe updates.

## Stack

- **Backend:** NestJS (TypeScript), TypeORM, PostgreSQL
- **Frontend:** React 18, Vite, Tailwind CSS, shadcn-style UI components
- **Environment:** Docker Compose (PostgreSQL + backend + frontend)

## Quick Start

### With Docker (recommended)

```bash
# From repo root
docker compose up --build
```

- **API:** http://localhost:3000
- **UI:** http://localhost:80 (or http://localhost if port 80 is free)
- **PostgreSQL:** localhost:5432 (user `postgres`, password `postgres`, db `procyon`)

### Local development

**Backend**

```bash
cd backend
npm install
# Ensure PostgreSQL is running (e.g. docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=procyon postgres:16-alpine)
npm run start:dev
```

**Frontend**

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at http://localhost:5173 and proxies `/api` to the backend.

Use the UI to **Recruit** warriors (enter any clan name as text); filter and sort the roster, then run **Promote**, **Encourage**, and **Combat Training** as desired.

## Core Features

1. **Roster** – List warriors with filter by Clan and sort by Name, Rank, or Morale.
2. **Recruit** – Add a new warrior with a clan name (free text). Initial rank Scout, state Idle. Clans are just strings; new clans appear when you recruit with a new name.
3. **Promote** – Linear rank progression: Scout → Soldier → Commander. Allowed only when warrior is **Idle**; rank-skipping is forbidden.
4. **Encourage** – +1 Morale and a random Perk (e.g. Night Vision, Trash-Hustler).
5. **Combat Training** – Consumes **10 Energy** from the global Clan Hoard and increases a random stat (Strength or Agility) by a random amount. Allowed only when warrior is **Idle**; Hoard cannot go below zero.

## Advanced Requirements

- **State guard** – A warrior is in exactly one state: **Idle**, **Training**, or **Resting**. **Promote** and **Combat Training** may only start when the warrior is **Idle**.
- **Clan Hoard** – Single global energy pool. Every Combat Training costs 10 Energy. The system prevents the Hoard from going below zero even under concurrent requests.
- **Concurrency (Battle Frenzy)** – Combat Training and Hoard updates run inside a **single database transaction** with **pessimistic locking** (`SELECT ... FOR UPDATE`) on both the warrior row and the Hoard row. This avoids lost updates and keeps data consistent under high-velocity concurrent Combat Training.

## Architecture Choices

- **Modular backend** – Nest modules for **Warriors**, **Hoard**, and **Rituals**. Clans are a string field on warriors (no separate clan table). Rituals own the business rules (state checks, rank progression, Hoard consumption) and use the data source’s transaction API plus locked reads.
- **PostgreSQL** – Chosen for ACID transactions and robust support for pessimistic locking, which is used to protect the Hoard and warrior state under concurrency.
- **Pessimistic locking** – For Combat Training we open a transaction, lock the warrior and the Hoard row with `pessimistic_write`, then decrement energy and update the warrior. This guarantees that the Hoard never goes negative and that a warrior cannot start two trainings at once.
- **Strict rank progression** – Ranks are an ordered enum (Scout → Soldier → Commander). Promote validates that the warrior is Idle and that the current rank has a “next” rank; no skipping.
- **Frontend** – Single dashboard with roster table, filters, and action buttons. Buttons for Promote and Combat Training are disabled when the warrior is not Idle or (for Combat Training) when Hoard energy is below 10. UI is built with Tailwind and shadcn-style components (Button, Card, Table, Select, Input, Dialog) for clarity and consistency.
- **Docker Compose** – Single command to run Postgres, Nest API, and Nginx-serving React app; backend connects to Postgres via service name; frontend build uses `VITE_API_URL=/api` and Nginx proxies `/api` to the backend.

## Testing

```bash
cd backend
npm test
```

Tests cover:

- **Promote** – Rejects when warrior is not Idle; rejects when already Commander.
- **Combat Training** – Rejects when warrior is not Idle; rejects when Hoard has insufficient energy.

## Project Layout

```
backend/           # NestJS API
  src/
    warrior/       # Warrior list, filters, GET /warriors/clans (distinct clan names)
    hoard/         # Global energy pool + seed
    rituals/       # Recruit, Promote, Encourage, Combat Training
    common/        # Enums (Rank, State, Perks)
frontend/          # React + Vite
  src/
    api/           # API client
    components/ui/ # Button, Card, Table, Select, Input, Dialog
    App.tsx        # Roster dashboard + ritual actions
docker-compose.yml # postgres, backend, frontend
```

## API Summary

| Method | Path                                          | Description                                      |
| ------ | --------------------------------------------- | ------------------------------------------------ |
| GET    | /warriors/clans                               | Distinct clan names (for filter / recruit UI)    |
| GET    | /warriors?clan=&sortBy=name&sortOrder=asc     | List warriors                                    |
| GET    | /hoard                                        | Get Hoard energy                                 |
| POST   | /rituals/recruit                              | Recruit (body: `{ "clan": "string", "name": "..." }`) |
| POST   | /rituals/promote/:warriorId                   | Promote                                          |
| POST   | /rituals/encourage/:warriorId                 | Encourage                                        |
| POST   | /rituals/combat-training/:warriorId           | Combat Training                                  |

All ritual endpoints return the updated warrior (or 400 with a message when constraints are violated).
