# script-selling

To install dependencies:

```bash
bun install
```

To run:

```bash
bun run index.ts
```

To run with Docker, configure the required environment variables in `.env`, then run:

```bash
cp .env.example .env
# Edit .env and provide your credentials and database URI.
docker compose up --build
```

The API is available at `http://localhost:3001/api/v1`. The `.env` file is passed to the container at runtime and excluded from the Docker image.
