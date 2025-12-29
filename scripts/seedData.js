/**
 * Seed Database Script
 * Run this script to populate your database with sample data
 * 
 * Usage: node scripts/seedData.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const Shipment = require('../models/Shipment');
const sampleShipments = require('../data/sampleData');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/supply-chain-risk';

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');

    // Clear existing shipments (optional - comment out if you want to keep existing data)
    await Shipment.deleteMany({});
    console.log('🗑️  Cleared existing shipments');

    // Insert sample shipments
    const insertedShipments = await Shipment.insertMany(sampleShipments);
    console.log(`✅ Inserted ${insertedShipments.length} sample shipments`);

    // Display inserted shipments
    console.log('\n📦 Sample Shipments:');
    insertedShipments.forEach((shipment, index) => {
      console.log(`${index + 1}. ${shipment.supplierName} - ${shipment.origin.name} → ${shipment.destination.name}`);
    });

    console.log('\n✨ Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

// Run the seed function
seedDatabase();

