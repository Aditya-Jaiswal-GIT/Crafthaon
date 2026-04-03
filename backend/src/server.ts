import app from './app';
import { env } from './config/env';

const PORT = env.PORT || 3001;

const server = app.listen(PORT, () => {
  console.log(`🚀 Crafthaon Backend running on port ${PORT} in ${env.NODE_ENV} mode`);
});

process.on('unhandledRejection', (err: Error) => {
  console.error('Unhandled Rejection! Shutting down...', err);
  server.close(() => process.exit(1));
});
