# NagarSeva Docker Setup

This project can run fully in Docker with:

- MongoDB
- Express backend (npm dev mode)
- React frontend (Vite dev server)

## Prerequisites

- Docker Engine running
- Docker Compose available

## Start everything

From the project root (same folder as docker-compose.yml):

```bash
docker compose up --build -d
```

## Open apps

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000
- MongoDB: mongodb://localhost:27017

## Stop everything

```bash
docker compose down
```

## Stop and remove DB volume

```bash
docker compose down -v
```

## Logs

```bash
docker compose logs -f
```

## Notes

- This compose is for development only and runs npm scripts directly in containers.
- Backend uses Docker network Mongo URI: mongodb://mongo:27017/nagarseva.
- Frontend hot-reloads through Vite, backend hot-reloads through nodemon.
- Keep JWT secret in docker-compose.yml for now; replace it before production.
