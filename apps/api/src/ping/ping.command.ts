import { Injectable } from '@nestjs/common';
import { MessageFlags } from 'discord.js';
import { Context, SlashCommand, type SlashCommandContext } from 'necord';

/** The `/ping` slash command: tells the caller how fast the bot answers. */
@Injectable()
export class PingCommand {
  @SlashCommand({ name: 'ping', description: 'Check that the bot answers' })
  async ping(@Context() [interaction]: SlashCommandContext): Promise<void> {
    // Time the acknowledgement on the local clock: see ADR 0001, "Latency".
    const start = performance.now();
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    const latency = Math.round(performance.now() - start);

    await interaction.editReply(`Pong! ${latency} ms`);
  }
}
