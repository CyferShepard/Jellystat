# Stage 1: install dependencies and build the web UI
FROM node:26-bookworm-slim AS builder

WORKDIR /app

COPY package*.json ./
COPY web/package*.json ./web/
RUN npm ci --ignore-scripts && npm --prefix web ci

COPY ./ ./

# Build the web UI into /app/dist, then drop dev-only backend dependencies
RUN npm run build && npm prune --omit=dev --ignore-scripts

# Stage 2: production image (backend + built UI only)
FROM node:26-bookworm-slim

RUN apt-get update && \
    apt-get upgrade -yqq --no-install-recommends && \
    apt-get install -yqq --no-install-recommends wget && \
    apt-get autoremove -y && \
    apt-get clean && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/backend ./backend
COPY --from=builder /app/dist ./dist
COPY --chmod=755 entry.sh /entry.sh

HEALTHCHECK --interval=30s \
            --timeout=5s \
            --start-period=10s \
            --retries=3 \
            CMD [ "/usr/bin/wget", "--no-verbose", "--tries=1", "--spider", "http://localhost:3000/auth/isconfigured" ]

EXPOSE 3000

CMD ["/entry.sh"]
