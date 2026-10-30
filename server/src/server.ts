import http from 'http';
import { createApp } from './app.js';
import { config } from './config/index.js';
import { JobRunner } from './jobs/runner.js';
import { initSocketIO } from './lib/socket.js';

const app = createApp();
const server = http.createServer(app);

export const io = initSocketIO(server, config.CORS_ORIGIN);

// Start background job worker
JobRunner.start();

server.listen(config.PORT, () => {
  console.log(`[CaseLink Server] Running on http://localhost:${config.PORT}`);
  console.log(`[CaseLink Server] Health check available at http://localhost:${config.PORT}/api/health`);
  console.log(`[CaseLink Server] CORS origin: ${config.CORS_ORIGIN}`);
});

process.on('SIGTERM', () => {
  console.log('[CaseLink Server] SIGTERM received. Shutting down gracefully...');
  JobRunner.stop();
  server.close(() => {
    process.exit(0);
  });
});
