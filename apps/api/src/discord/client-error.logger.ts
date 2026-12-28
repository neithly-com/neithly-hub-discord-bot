import { Injectable, Logger, type OnModuleInit } from '@nestjs/common';
import { Client } from 'discord.js';

/** Logs the errors of the Discord client, so that a failed command does not stop the bot. */
@Injectable()
export class ClientErrorLogger implements OnModuleInit {
  private readonly logger = new Logger(ClientErrorLogger.name);

  constructor(private readonly client: Client) {}

  onModuleInit(): void {
    // Necord rethrows a handler's exception, which discord.js turns into this event.
    this.client.on('error', (error) => this.logger.error(error.message, error.stack));
  }
}
