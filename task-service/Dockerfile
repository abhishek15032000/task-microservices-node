# syntax=docker/dockerfile:1

ARG NODE_VERSION=24.14.1
FROM node:${NODE_VERSION}-alpine

ENV NODE_ENV=production

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm config set progress false && \
    npm install --no-audit --no-fund

COPY . .

EXPOSE 3001

CMD ["node", "index.js"]