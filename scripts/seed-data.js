#!/usr/bin/env node

/**
 * Data seeding script for Bangkok F&B dataset
 */

const { runSeeder } = require('../src/lib/data/seeder');

// Run the seeder
runSeeder().catch(error => {
  console.error('Seeding failed:', error);
  process.exit(1);
});