import express from 'express';
import Customer from '../models/Customer.js'; // Ensure path is correct
import verifyToken from '../middleware/auth.js';

const router = express.Router();

// POST: Create Customer
router.post('/', async (req, res) => {
  try {
    const customer = new Customer(req.body);
    await customer.save();
    res.status(201).json(customer);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// GET: List Customers
router.get('/', async (req, res) => {
  try {
    // We use aggregate to join the Orders collection and count them
    const customersWithStats = await Customer.aggregate([
      {
        $lookup: {
          from: 'orders', // The collection name in MongoDB (usually plural)
          localField: '_id',
          foreignField: 'customer',
          as: 'orderHistory'
        }
      },
      {
        $addFields: {
          totalOrders: { $size: '$orderHistory' },
          totalSpent: { $sum: '$orderHistory.totalAmount' }
        }
      },
      { $project: { orderHistory: 0 } } // Remove the raw array to keep response light
    ]);

    res.json(customersWithStats);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;