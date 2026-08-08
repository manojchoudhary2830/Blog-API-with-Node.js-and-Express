const app = require('./src/app');
const env = require('./src/config/env');

const server = app.listen(env.port, () => {
  console.log(`DevBlog API running on http://localhost:${env.port}`);
  console.log(`Swagger documentation: http://localhost:${env.port}/api/docs`);
});

const shutdown = (signal) => {
  console.log(`${signal} received. Closing HTTP server...`);
  server.close(() => process.exit(0));
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

module.exports = server;
