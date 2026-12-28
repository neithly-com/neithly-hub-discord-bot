import { describe, expect, it } from 'vitest';

import { InvalidEnv, parseEnv } from '#src/config/env';

const VALID = { DISCORD_TOKEN: 'fake-token', DISCORD_GUILD_ID: '123456789012345678' };

function messageFor(source: Record<string, string | undefined>): string {
  try {
    parseEnv(source);
  } catch (error) {
    if (error instanceof InvalidEnv) return error.message;
    throw error;
  }
  throw new Error('parseEnv accepted the source');
}

describe('parseEnv', () => {
  it('returns only the variables the application reads', () => {
    expect(parseEnv({ ...VALID, OTHER: 'x' })).toEqual(VALID);
  });

  it('names every missing variable', () => {
    expect(messageFor({})).toContain('DISCORD_TOKEN, DISCORD_GUILD_ID');
  });

  it('refuses an empty token', () => {
    expect(messageFor({ ...VALID, DISCORD_TOKEN: '' })).toContain('DISCORD_TOKEN');
  });

  it.each(['1'.repeat(17), '1'.repeat(20)])('accepts a server id of %j', (id) => {
    expect(parseEnv({ ...VALID, DISCORD_GUILD_ID: id }).DISCORD_GUILD_ID).toBe(id);
  });

  it.each(['1'.repeat(16), '1'.repeat(21)])('refuses a server id of %j', (id) => {
    expect(messageFor({ ...VALID, DISCORD_GUILD_ID: id })).toContain('DISCORD_GUILD_ID');
  });

  it.each(['my-server', '1234', '123456789012345678 '])(
    'refuses %j as a server id without printing it or the token',
    (id) => {
      const message = messageFor({ ...VALID, DISCORD_GUILD_ID: id });

      expect(message).toContain('DISCORD_GUILD_ID');
      expect(message).not.toContain(id);
      expect(message).not.toContain(VALID.DISCORD_TOKEN);
    },
  );
});
