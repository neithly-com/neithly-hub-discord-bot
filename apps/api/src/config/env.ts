import { z } from 'zod';

const ENV_SCHEMA = z.object({
  DISCORD_TOKEN: z.string().min(1),
  // A Discord id (snowflake).
  DISCORD_GUILD_ID: z.string().regex(/^\d{17,20}$/),
});

/** The configuration of the application, read from the environment. */
export type Env = z.infer<typeof ENV_SCHEMA>;

/** A variable is missing or malformed. The message names it and never holds its value. */
export class InvalidEnv extends Error {
  override name = 'InvalidEnv';
}

/** Validates the environment and returns the variables the application reads. */
export function parseEnv(source: Record<string, string | undefined>): Env {
  const result = ENV_SCHEMA.safeParse(source);
  if (!result.success) {
    const names = [...new Set(result.error.issues.map((issue) => issue.path.join('.')))];
    throw new InvalidEnv(
      `Missing or invalid environment variables: ${names.join(', ')}. See apps/api/.env.example.`,
    );
  }
  return result.data;
}
