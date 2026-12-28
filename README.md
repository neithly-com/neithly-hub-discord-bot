# neithly-hub-discord-bot

The Discord bot of the Neithly Hub mutual-help server. For now it has one command, `/ping`, which answers privately with `Pong! <latency> ms`.

The bot runs on your own computer: it is online only while it is started. The steps below are written for Windows (PowerShell).

## 1. Install the tools

1. Install [Git](https://git-scm.com/download/win) and [Node.js 26](https://nodejs.org/en/download).
2. Install pnpm, then get the code and its dependencies:

```powershell
npm install -g --allow-scripts=pnpm pnpm@12.31.0
git clone https://github.com/neithly-com/neithly-hub-discord-bot.git
cd neithly-hub-discord-bot
pnpm install
```

## 2. Create the bot and invite it

1. In the [Discord Developer Portal](https://discord.com/developers/applications), choose **New Application** and name it.
2. In **Bot**, choose **Reset Token** and copy the token. It is a password: never share or commit it. No privileged intent is needed.
3. In **General Information**, copy the **Application ID**.
4. Open this address with your Application ID in place of `APPLICATION_ID`, then pick your server (you need the **Manage Server** permission there):

```
https://discord.com/oauth2/authorize?client_id=APPLICATION_ID&scope=bot+applications.commands&permissions=3072
```

It grants the `bot` and `applications.commands` scopes, with the View Channels and Send Messages permissions.

## 3. Configure

```powershell
Copy-Item apps/api/.env.example apps/api/.env
notepad apps/api/.env
```

Fill in the two values:

- `DISCORD_TOKEN`: the token from step 2.
- `DISCORD_GUILD_ID`: the id of your server. In Discord, turn on **User Settings > Advanced > Developer Mode**, then right-click the server icon and choose **Copy Server ID**.

## 4. Start

```powershell
pnpm start
```

This builds the code, then runs it. The bot is ready when the log says `Successfully reloaded application commands.` Type `/ping` in your server. Press `Ctrl+C` to stop it.

After pulling new code, run `pnpm install`, then `pnpm start` again.

## If it does not start

| The log says                               | What to do                                                       |
| ------------------------------------------ | ---------------------------------------------------------------- |
| `.env: not found`                          | Create `apps/api/.env` (step 3).                                 |
| `Missing or invalid environment variables` | Fix the variables it names in `apps/api/.env`.                   |
| `An invalid token was provided`            | Reset the token and paste the new one.                           |
| `Failed to register application commands`  | Check the server id, and that the bot was invited with step 2.4. |

## Development

`pnpm check` checks the format, the lint rules, the types and the tests; the CI runs it on each pull request into `dev`, then builds. `pnpm format` fixes the format.

The technical choices are recorded in [docs/decisions](docs/decisions).
