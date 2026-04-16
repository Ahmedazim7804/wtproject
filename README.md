# NagarSeva Docker Dev Setup

This repo includes a single `docker-compose.yml` for local development with:
- `mongo` (MongoDB)
- `backend` (Express API on port `5000`)
- `frontend` (Vite dev server on port `5173`)

## Start the full stack

```bash
docker compose up --build
```

Run detached:

```bash
docker compose up --build -d
```

## Stop the stack

```bash
docker compose down
```

## View logs

All services:

```bash
docker compose logs -f
```

Single service:

```bash
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f mongo
```

## Seed database from backend container

```bash
docker compose exec backend pnpm seed
docker compose exec backend pnpm seed:fresh
```

## Rebuild after dependency/config changes

```bash
docker compose down
docker compose up --build
```
