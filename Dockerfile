FROM oven/bun:1.3.12

WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production

COPY index.ts tsconfig.json ./
COPY src ./src

EXPOSE 3001

CMD ["bun", "run", "index.ts"]
