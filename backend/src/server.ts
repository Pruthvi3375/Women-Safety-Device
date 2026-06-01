import http from 'http';
import { createApp } from './app';
import { env } from './config/env';
import { prisma } from './config/database';
import { createSocketServer } from './infrastructure/websocket/SocketServer';

async function bootstrap() {
  const app = createApp();
  const httpServer = http.createServer(app);
  createSocketServer(httpServer);

  httpServer.listen(env.PORT, env.HOST, () => {
    console.log(`Server running on http://localhost:${env.PORT} (bound to ${env.HOST})`);
    console.log(`API: http://localhost:${env.PORT}${env.API_PREFIX}`);
    console.log(`Health: http://localhost:${env.PORT}${env.API_PREFIX}/health`);
    console.log(`Swagger: http://localhost:${env.PORT}/api-docs`);
    console.log(`Socket.IO path: ${env.SOCKET_PATH}`);
    console.log('For Expo Go on phone: use your PC LAN IP instead of localhost in mobile/.env');
  });

  const shutdown = async (signal: string) => {
    console.log(`${signal} received, shutting down...`);
    httpServer.close();
    await prisma.$disconnect();
    process.exit(0);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
