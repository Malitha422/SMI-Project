// utils/cleanupOrphanedPayments.js
import Payment from "../models/Payment.js";
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const cleanupOrphanedPayments = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    // Find all payments and populate student references
    const allPayments = await Payment.find({}).populate('student');
    
    // Identify orphaned payments (where student is null after populate)
    const orphanedPayments = allPayments.filter(payment => !payment.student);
    
    console.log(`\nFound ${orphanedPayments.length} orphaned payments out of ${allPayments.length} total payments:`);
    
    if (orphanedPayments.length > 0) {
      orphanedPayments.forEach(payment => {
        console.log(`- Payment ID: ${payment._id}, Status: ${payment.status}, Amount: ${payment.amount}`);
      });
      
      console.log("\nTo remove these orphaned payments, uncomment the deletion code below and run again.");
      
      // Uncomment the following lines to actually delete orphaned payments:
      // const orphanIds = orphanedPayments.map(p => p._id);
      // const deleteResult = await Payment.deleteMany({ _id: { $in: orphanIds } });
      // console.log(`Deleted ${deleteResult.deletedCount} orphaned payments`);
    } else {
      console.log("No orphaned payments found!");
    }
    
  } catch (error) {
    console.error("Error during cleanup:", error);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
  }
};

// Run the script if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  cleanupOrphanedPayments();
}

export default cleanupOrphanedPayments;