require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Hub = require('../models/Hub');

const hubs = [
  { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
  { name: 'Mumbai Gateway Hub', city: 'Mumbai', pincode: '400001', isOperational: true },
  { name: 'Delhi North Hub', city: 'Delhi', pincode: '110001', isOperational: false },
];

(async () => {
  await connectDB();
  await Hub.deleteMany({});
  await Hub.insertMany(hubs);
  console.log('Hubs seeded:', hubs.length);
  await mongoose.disconnect();
})();
