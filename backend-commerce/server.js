import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import Product from './models/Product.js';
import jwt from 'jsonwebtoken';
import verifyToken from './middleware/auth.js';
import Warehouse from './models/Warehouse.js';

dotenv.config();
const app = express();

import productRoutes from './routes/products.js';
import warehouseRoutes from './routes/warehouses.js';
import customerRoutes from './routes/customers.js';
import ordersRoutes from './routes/orders.js';

const verifyJWT = (req, res, next) => {
  // Format: "Bearer <token>"
  const token = req.headers['authorization']?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: "No token, authorization denied" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Adds user info to the request object
    next();
  } catch (err) {
    res.status(403).json({ message: "Token is not valid" });
  }
};

// --- MULTER CONFIGURATION ---

// --- MIDDLEWARE ---
app.use(cors());
app.use(express.json());
// 3. Serve the 'uploads' folder statically so React can access images via URL
app.use('/uploads', express.static('uploads'));

app.use('/api/products', productRoutes);
app.use('/api/warehouses', warehouseRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/orders', ordersRoutes);

// --- DATABASE CONNECTION ---
const MONGO_URI = process.env.MONGO_DB_URI; 
mongoose.connect(MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log("❌ DB Error:", err));

// --- ROUTES ---

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;

  // HARDCODED FOR EXAMPLE: Use process.env for these in production
  if (username === 'admin' && password === 'password123') {
    const token = jwt.sign(
      { username: 'admin' }, 
      process.env.JWT_SECRET, 
      { expiresIn: '12h' } // Token expires in 12 hours
    );
    return res.json({ token });
  }

  res.status(401).json({ message: "Invalid credentials" });
});

const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));