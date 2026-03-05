import type { FastifyInstance } from 'fastify';
import {
  generateTickerEvent,
  generateNotificationEvent,
  generateHeartbeatEvent,
  formatSseMessage,
} from '../lib/eventGenerator.js';

export async function eventsRoute(app: FastifyInstance): Promise<void> {
  app.get('/api/events', async (request, reply) => {
    const raw = reply.raw;

    raw.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
      'Access-Control-Allow-Origin': '*',
    });

    // Announce connection
    raw.write(
      formatSseMessage({
        type: 'connected',
        data: { timestamp: new Date().toISOString(), message: 'Stream connected' },
      }),
    );

    const intervals: ReturnType<typeof setInterval>[] = [];

    // Ticker: every 800ms
    intervals.push(
      setInterval(() => {
        if (raw.destroyed) return;
        raw.write(formatSseMessage(generateTickerEvent()));
      }, 800),
    );

    // Notifications: every 4s
    intervals.push(
      setInterval(() => {
        if (raw.destroyed) return;
        raw.write(formatSseMessage(generateNotificationEvent()));
      }, 4000),
    );

    // Heartbeat: every 15s
    intervals.push(
      setInterval(() => {
        if (raw.destroyed) return;
        raw.write(formatSseMessage(generateHeartbeatEvent()));
      }, 15000),
    );

    const cleanup = () => {
      intervals.forEach(clearInterval);
    };

    request.raw.on('close', cleanup);
    request.raw.on('error', cleanup);

    // Prevent Fastify from auto-closing the response
    await new Promise<void>((resolve) => {
      request.raw.on('close', resolve);
    });
  });

  app.get('/api/health', async (_request, reply) => {
    return reply.send({ status: 'ok', timestamp: new Date().toISOString() });
  });
}
