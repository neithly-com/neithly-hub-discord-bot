import { MessageFlags } from 'discord.js';
import type { SlashCommandContext } from 'necord';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { PingCommand } from '#src/ping/ping.command';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('PingCommand', () => {
  it('answers privately with the time Discord took to acknowledge', async () => {
    const now = vi.spyOn(performance, 'now').mockReturnValue(1000);
    const interaction = {
      deferReply: vi.fn<() => Promise<void>>(async () => {
        now.mockReturnValue(1042.6);
      }),
      editReply: vi.fn<() => Promise<void>>(async () => {}),
    };

    // The command only uses these two methods, and a real interaction needs a connected client.
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    await new PingCommand().ping([interaction] as unknown as SlashCommandContext);

    expect(interaction.deferReply).toHaveBeenCalledExactlyOnceWith({
      flags: MessageFlags.Ephemeral,
    });
    expect(interaction.editReply).toHaveBeenCalledExactlyOnceWith('Pong! 43 ms');
  });
});
