import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

async function fixGeneratedIdIndex() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;
    const usersCollection = db.collection('users');

    // Check existing indexes
    const indexes = await usersCollection.indexes();
    console.log('Existing indexes:', indexes.map(idx => ({ name: idx.name, key: idx.key })));

    // Drop the problematic generatedId index if it exists
    try {
      await usersCollection.dropIndex('generatedId_1');
      console.log('Dropped generatedId_1 index successfully');
    } catch (err) {
      if (err.code === 27) {
        console.log('Index generatedId_1 does not exist, skipping drop');
      } else {
        console.log('Error dropping index:', err.message);
      }
    }

    // Create a new sparse index for generatedId (allows multiple nulls)
    try {
      await usersCollection.createIndex(
        { generatedId: 1 }, 
        { 
          unique: true, 
          sparse: true, 
          name: 'generatedId_sparse_unique' 
        }
      );
      console.log('Created sparse unique index for generatedId');
    } catch (err) {
      console.log('Error creating index:', err.message);
    }

    // Verify indexes
    const newIndexes = await usersCollection.indexes();
    console.log('Updated indexes:', newIndexes.map(idx => ({ name: idx.name, key: idx.key, sparse: idx.sparse, unique: idx.unique })));

    console.log('Index fix completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error fixing index:', error);
    process.exit(1);
  }
}

fixGeneratedIdIndex();