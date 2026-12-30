# ---- Build stage: install everything, generate Prisma client, compile TypeScript ----
FROM node:20-slim AS build
WORKDIR /app

# Prisma needs OpenSSL
RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
COPY prisma ./prisma
RUN npm ci
RUN npx prisma generate

COPY . .
RUN npm run build

# ---- Run stage: only what the server needs ----
FROM node:20-slim AS run
WORKDIR /app
ENV NODE_ENV=production

RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
COPY prisma ./prisma
RUN npm ci --omit=dev && npx prisma generate

COPY --from=build /app/dist ./dist

# Run as a non-root user
USER node

EXPOSE 5000
CMD ["node", "dist/index.js"]