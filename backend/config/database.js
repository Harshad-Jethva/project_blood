require('dotenv').config();
const { MongoClient } = require('mongodb');

let mongoClient = null;
let mongoDb = null;

function getMongoUri() {
  return (
    process.env.MONGODB_URI ||
    process.env.MONGO_URI ||
    'mongodb://localhost:27017'
  );
}

function getDatabaseName() {
  return process.env.MONGODB_DB || process.env.DB_NAME || 'blood_donation_system';
}

async function connectToDatabase() {
  if (mongoDb && mongoClient) {
    return mongoDb;
  }

  const uri = getMongoUri();
  const dbName = getDatabaseName();

  mongoClient = new MongoClient(uri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });

  await mongoClient.connect();
  mongoDb = mongoClient.db(dbName);
  console.log(`Connected to MongoDB at ${uri}, database: ${dbName}`);
  return mongoDb;
}

function getDb() {
  if (!mongoDb) {
    throw new Error('Database not initialized. Call connectToDatabase() first.');
  }
  return mongoDb;
}

function getClient() {
  if (!mongoClient) {
    throw new Error('MongoClient not initialized. Call connectToDatabase() first.');
  }
  return mongoClient;
}

module.exports = {
  connectToDatabase,
  getDb,
  getClient,
};
