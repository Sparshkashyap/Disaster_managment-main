import { MongoMemoryReplSet } from 'mongodb-memory-server';

const replset = await MongoMemoryReplSet.create({
  replSet: { name: 'rs0', count: 1 },
});

console.log(`MongoDB Memory replica set ready: ${replset.getUri('disastercloud')}`);
process.on('SIGTERM', async () => { await replset.stop(); process.exit(0); });
process.on('SIGINT', async () => { await replset.stop(); process.exit(0); });
