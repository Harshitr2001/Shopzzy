import { createApp } from './src/app.js';
import { config } from './src/config.js';
import { connectDatabase, disconnectDatabase } from './src/database.js';
import { cancelExpiredOrders } from './src/services/orders.js';

const EXPIRY_CHECK_INTERVAL = 60 * 1000;

await connectDatabase();

const expiryTimer = setInterval(
  () =>
    cancelExpiredOrders().catch(error =>
      console.error('Unpaid orders could not be checked', error)
    ),
  EXPIRY_CHECK_INTERVAL
);

const server = createApp().listen(config.port, error => {
  if (error) throw error;
  console.log(`Shopzzy API listening on port ${config.port} (${config.env})`);
  console.log(
    `Payments: ${config.payments.mode}, uploads: ${config.storage.mode}, email: ${config.mail.mode}`
  );
});

const shutdown = async () => {
  clearInterval(expiryTimer);
  await new Promise(resolve => {
    server.close(resolve);
    server.closeIdleConnections();
  });
  await disconnectDatabase();
};

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
