# 0001. Monorepo and bot foundation

- Status: accepted (approved by the owner on 2026-12-28)
- Date: 2026-12-28

## Context

The Discord bot of the Neithly Hub server is the first part of a larger system: later an API, a worker and a website. The first step is small: the bot runs on a Windows PC, answers `/ping` in one server, and a CI checks each pull request into `dev`.

## Decision

**Structure.** A pnpm workspace. `apps/api` is one NestJS application that holds the bot (Necord, on top of discord.js) and, later, the HTTP API. `apps/worker`, `apps/web` and `packages/*` are created when they have code. Turborepo comes with the second app, the database with step 2.

```mermaid
flowchart LR
  discord[Discord] <--> api
  subgraph workspace[pnpm workspace]
    subgraph apps_api[apps/api: one NestJS application]
      api[Bot, with Necord]
      http[HTTP API, later]
    end
    worker[apps/worker, later]
    web[apps/web, later]
  end
```

**No HTTP server yet.** The bot starts with `NestFactory.createApplicationContext`. The switch to an HTTP application comes with the first endpoint.

**Runtime and build.** Node.js 26 and ES modules (NestJS 12 and Necord 7 are published as ES modules). TypeScript 7 compiles with plain `tsc`, and Node runs the output. `experimentalDecorators` and `emitDecoratorMetadata` are on, because NestJS injection reads that metadata.

**`skipLibCheck` is on.** The declaration files of two indirect dependencies (`@sapphire/shapeshift`, `discord-api-types` 0.37) do not compile with the current Node.js types and TypeScript 7. Our own code stays fully checked.

**`discord-api-types` is not declared or overridden.** Necord 7.1 asks for 0.37, discord.js 14.29 uses 0.38. pnpm installs both. Necord only uses it in type declarations, so nothing differs at run time.

**Command registration.** Commands are registered on one server through Necord's `development` option, filled from the environment: they appear at once, and nowhere else. Despite its name, it is the normal mode of this bot.

**Discord access.** Scopes `bot` and `applications.commands`; permissions View Channels and Send Messages; only the `Guilds` intent, which is not privileged.

**Configuration.** The token and the server id come from `apps/api/.env`, read by Node's `--env-file` and never committed. `.env.example` lists the names. They are validated at startup, and an error names the variable without printing its value.

**Latency.** `/ping` measures the time Discord takes to acknowledge the reply, on the local clock. `client.ws.ping` was rejected: it is -1 until the first heartbeat. The interaction's timestamp was rejected: it depends on the PC clock being exact.

**Checks.** oxfmt, oxlint (type-aware), Vitest and Zod. `pnpm check` runs format, lint, types and tests; the CI runs that same command.

## Options considered

| Option                          | For                                                                    | Against                                                        |
| ------------------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------- |
| **`tsc`, then Node (chosen)**   | No extra tool; types checked and metadata emitted by the same compiler | A build before each start                                      |
| Nest CLI                        | Generators, watch mode                                                 | Brings its own TypeScript 6 and many packages, for one command |
| Node's type stripping, or `tsx` | No build                                                               | Neither emits the decorator metadata that injection needs      |

A plain discord.js bot would be smaller today, but the API would then need a second structure to share its code with.

## Consequences

- A start is a build, then a run. There is no watch mode in this step.
- The bot is online only while the PC runs it. Hosting is a later decision.
- The CI needs no secret and never connects to Discord: the real `/ping` is checked by hand.
- Remove `skipLibCheck` when those two dependencies compile.
