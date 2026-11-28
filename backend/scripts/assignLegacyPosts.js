require('dotenv').config();

const mongoose = require('mongoose');
const Post = require('../models/PostModel.js');

async function run() {
  const ownerId = process.env.LEGACY_POST_OWNER_ID;
  if (!ownerId || !mongoose.isValidObjectId(ownerId)) {
    throw new Error('Set LEGACY_POST_OWNER_ID to the MongoDB user id that should own older posts');
  }
  if (!process.env.DATABASE_URI) throw new Error('DATABASE_URI is required');

  await mongoose.connect(process.env.DATABASE_URI);
  const result = await Post.updateMany(
    { $or: [{ ownerId: { $exists: false } }, { ownerId: null }] },
    { $set: { ownerId } },
  );
  console.log(`Assigned ${result.modifiedCount} older posts to ${ownerId}`);
  await mongoose.disconnect();
}

run().catch(async (error) => {
  console.error('Legacy post migration failed:', error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
});
