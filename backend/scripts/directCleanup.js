// scripts/directCleanup.js
import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';

dotenv.config();

const cleanupOrphans = async () => {
  const client = new MongoClient(process.env.MONGO_URI);
  
  try {
    await client.connect();
    console.log('Connected to MongoDB');
    
    const db = client.db(); // Uses default database from connection string
    const paymentsCollection = db.collection('payments');
    const usersCollection = db.collection('users');
    
    // Get all payments
    const payments = await paymentsCollection.find({}).toArray();
    console.log(`Found ${payments.length} total payments`);
    
    const orphanedIds = [];
    
    // Check each payment's student reference
    for (const payment of payments) {
      if (payment.student) {
        const studentExists = await usersCollection.findOne({ _id: payment.student });
        if (!studentExists) {
          orphanedIds.push(payment._id);
          console.log(`Orphaned payment: ${payment._id} (student: ${payment.student})`);
        }
      } else {
        orphanedIds.push(payment._id);
        console.log(`Payment with null student: ${payment._id}`);
      }
    }
    
    console.log(`\nFound ${orphanedIds.length} orphaned payments`);
    
    if (orphanedIds.length > 0) {
      console.log('Deleting orphaned payments...');
      const result = await paymentsCollection.deleteMany({ 
        _id: { $in: orphanedIds } 
      });
      console.log(`✅ Deleted ${result.deletedCount} orphaned payments`);
    } else {
      console.log('✅ No orphaned payments to clean up');
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await client.close();
    console.log('Disconnected from MongoDB');
  }
};

cleanupOrphans();