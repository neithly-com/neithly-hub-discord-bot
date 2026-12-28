import { type INestApplicationContext, Logger } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Client, GatewayIntentBits } from 'discord.js';
import { SlashCommandsService } from 'necord';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { AppModule } from '#src/app.module';

const GUILD_ID = '123456789012345678';

let app: INestApplicationContext | undefined;

afterEach(async () => {
  await app?.close();
  app = undefined;
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

async function start(): Promise<INestApplicationContext> {
  const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
  return module.init();
}

describe('AppModule', () => {
  it('logs in with the token and registers /ping on the configured server only', async () => {
    vi.stubEnv('DISCORD_TOKEN', 'fake-token');
    vi.stubEnv('DISCORD_GUILD_ID', GUILD_ID);
    // Discord is the only thing replaced: nothing leaves the machine.
    const login = vi.spyOn(Client.prototype, 'login').mockResolvedValue('fake-token');

    app = await start();

    expect(login).toHaveBeenCalledExactlyOnceWith('fake-token');
    expect(app.get(Client).options.intents.bitfield).toBe(GatewayIntentBits.Guilds);
    const ping = app.get(SlashCommandsService).get('ping');
    expect(ping?.getGuilds()).toEqual([GUILD_ID]);
  });

  it('logs a Discord client error instead of stopping', async () => {
    vi.stubEnv('DISCORD_TOKEN', 'fake-token');
    vi.stubEnv('DISCORD_GUILD_ID', GUILD_ID);
    vi.spyOn(Client.prototype, 'login').mockResolvedValue('fake-token');
    const log = vi.spyOn(Logger.prototype, 'error').mockImplementation(() => {});
    app = await start();

    // Without a listener, `emit('error')` throws and Node stops the process.
    app.get(Client).emit('error', new Error('Unknown interaction'));

    expect(log).toHaveBeenCalledExactlyOnceWith('Unknown interaction', expect.any(String));
  });

  it('does not log in when the configuration is incomplete', async () => {
    vi.stubEnv('DISCORD_TOKEN', '');
    vi.stubEnv('DISCORD_GUILD_ID', GUILD_ID);
    const login = vi.spyOn(Client.prototype, 'login');

    await expect(start()).rejects.toThrow('DISCORD_TOKEN');
    expect(login).not.toHaveBeenCalled();
  });
});
