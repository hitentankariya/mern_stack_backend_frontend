import express from 'express';
import Warehouse from '../models/Warehouse.js'; // Ensure path is correct
import verifyToken from '../middleware/auth.js';

const router = express.Router();

// CREATE WAREHOUSE
router.post('/', verifyToken, async (req, res) => {
  try {
    const warehouse = new Warehouse(req.body);
    await warehouse.save();
    res.status(201).json(warehouse);
  } catch (err) {
    res.status(400).json({ message: "Failed to create warehouse" });
  }
});

// GET ALL WAREHOUSES
router.get('/', verifyToken, async (req, res) => {
  const warehouses = await Warehouse.find();
  res.json(warehouses);
});

export default router;