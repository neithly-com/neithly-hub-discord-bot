import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';

import { AppModule } from '#src/app.module';

// No HTTP server yet: see ADR 0001.
const app = await NestFactory.createApplicationContext(AppModule);
// Disconnects the bot cleanly on Ctrl+C.
app.enableShutdownHooks();
