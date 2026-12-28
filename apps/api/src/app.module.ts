import { Module } from '@nestjs/common';
import { GatewayIntentBits } from 'discord.js';
import { NecordModule } from 'necord';

import { parseEnv } from '#src/config/env';
import { ClientErrorLogger } from '#src/discord/client-error.logger';
import { PingCommand } from '#src/ping/ping.command';

/** The root module: the Discord connection and its commands. */
@Module({
  imports: [
    NecordModule.forRootAsync({
      useFactory: () => {
        const env = parseEnv(process.env);
        return {
          token: env.DISCORD_TOKEN,
          intents: [GatewayIntentBits.Guilds],
          // Registers the commands on this server only, where they appear at once.
          development: [env.DISCORD_GUILD_ID],
        };
      },
    }),
  ],
  providers: [ClientErrorLogger, PingCommand],
})
export class AppModule {}
