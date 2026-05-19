FROM node:22-bookworm-slim

WORKDIR /workspace/.obsidian/plugins/personal-file-icons

RUN corepack enable && corepack prepare pnpm@11.1.2 --activate
