import Fastify from 'fastify';
import cors from '@fastify/cors';
import { eventsRoute } from './routes/events.js';

const PORT = parseInt(process.env.PORT ?? '3001', 10);
const HOST = process.env.HOST ?? '0.0.0.0';

const app = Fastify({
  logger: {
    transport: {
      target: 'pino-pretty',
      options: { colorize: true },
    },
  },
  // Disable default 10s timeout for SSE connections
  connectionTimeout: 0,
});

await app.register(cors, {
  origin: ['http://localhost:5173', 'http://localhost:4173'],
  methods: ['GET'],
});

await app.register(eventsRoute);

try {
  await app.listen({ port: PORT, host: HOST });
  console.log(`\n🚀 SSE server running at http://localhost:${PORT}`);
  console.log(`   Stream: http://localhost:${PORT}/api/events`);
  console.log(`   Health: http://localhost:${PORT}/api/health\n`);
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
