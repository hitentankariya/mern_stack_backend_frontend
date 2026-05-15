import express from 'express';
const router = express.Router();
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Payment from '../models/Payment.js';

router.post('/', async (req, res) => {
  try {

    const {
      customer,
      items,
      totalAmount,
      paidAmount = 0
    } = req.body;


    // Check stock for all items
    for (const item of items) {

      const product = await Product.findOne({
        _id: item.product,
        "locations.warehouse": item.warehouse
      });

      const location = product?.locations.find(
        loc =>
        loc.warehouse.toString() === item.warehouse
      );

      if (
        !location ||
        location.stock < item.quantity
      ) {

        return res.status(400).json({
          message:
          `Insufficient stock for ${
            product?.name || 'item'
          } in selected warehouse`
        });

      }
    }


    // Deduct stock
    const stockUpdates = items.map(item =>
      Product.updateOne(
        {
          _id: item.product,
          "locations.warehouse":
          item.warehouse
        },
        {
          $inc: {
            "locations.$.stock":
            -item.quantity
          }
        }
      )
    );

    await Promise.all(stockUpdates);


    // calculate payment status
    let paymentStatus = 'Pending';

    if (
      paidAmount > 0 &&
      paidAmount < totalAmount
    ) {

      paymentStatus='Partial';

    }

    if (
      paidAmount >= totalAmount
    ) {

      paymentStatus='Paid';

    }


    // Create order
    const newOrder = new Order({

      customer,

      items,

      totalAmount,

      paidAmount,

      paymentStatus

    });

    await newOrder.save();

    res.status(201).json(
      newOrder
    );

  }
  catch(err){

    res.status(500).json({
      error:err.message
    });

  }

});

// GET all orders with populated data
router.get('/', async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('customer', 'firstName lastName email')
      .populate('items.product', 'name')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET all orders with populated data
router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer')
      .populate('items.product')
      .populate('items.warehouse'); // This ensures warehouse name shows up!

    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id/status', async (req, res) => {
  try {

    const { status } = req.body;

    const allowedStatuses = [
      'Pending',
      'Processing',
      'Shipped',
      'Delivered',
      'Cancelled'
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: 'Invalid status value'
      });
    }


    // Fetch existing order first
    const existingOrder =
      await Order.findById(req.params.id);

    if (!existingOrder) {
      return res.status(404).json({
        message:'Order not found'
      });
    }


    // Prevent duplicate restock
    const wasAlreadyCancelled =
      existingOrder.status === 'Cancelled';


    // Update only status field
    const updatedOrder =
      await Order.findByIdAndUpdate(
        req.params.id,
        {
          $set: {
            status
          }
        },
        {
          returnDocument:'after'
        }
      )
      .populate('customer')
      .populate('items.product')
      .populate('items.warehouse');


    // Restock only first time cancel
    if (
      status === 'Cancelled' &&
      !wasAlreadyCancelled
    ) {

      const restockUpdates =
      updatedOrder.items.map(item =>

        Product.updateOne(
          {
            _id:item.product._id,
            "locations.warehouse":
            item.warehouse._id
          },
          {
            $inc:{
              "locations.$.stock":
              item.quantity
            }
          }
        )
      );

      await Promise.all(
        restockUpdates
      );

    }


    res.json(updatedOrder);

  }
  catch(err){

    console.error(
      "Status update error:",
      err
    );

    res.status(500).json({
      error:err.message
    });

  }
});

router.patch('/:id/restore', async (req, res) => {
  try {
    const { warehouseSelections = [] } = req.body;

    /*
      warehouseSelections example:

      [
        {
          product: "productId1",
          warehouse: "newWarehouseId"
        }
      ]
    */

    const order = await Order.findById(req.params.id)
      .populate('items.product')
      .populate('items.warehouse');

    if (!order) {
      return res.status(404).json({
        message: 'Order not found'
      });
    }

    if (order.status !== 'Cancelled') {
      return res.status(400).json({
        message: 'Only cancelled orders can be restored'
      });
    }

    // -------------------------
    // Step 1: Validate stock
    // -------------------------

    for (const item of order.items) {
      const selectedWarehouse = warehouseSelections.find(
        w => w.product === item.product._id.toString()
      );

      const warehouseId =
        selectedWarehouse?.warehouse ||
        item.warehouse._id;

      const product = await Product.findById(
        item.product._id
      );

      if (!product) {
        return res.status(404).json({
          message: `${item.product.name} not found`
        });
      }

      const location = product.locations.find(
        loc =>
          loc.warehouse.toString() ===
          warehouseId.toString()
      );

      if (!location) {
        return res.status(400).json({
          message:
            `Warehouse not found for ${item.product.name}`
        });
      }

      if (location.stock < item.quantity) {
        return res.status(400).json({
          message:
            `Insufficient stock for ${item.product.name}`
        });
      }
    }

    // -------------------------
    // Step 2: Deduct stock
    // -------------------------

    for (const item of order.items) {
      const selectedWarehouse = warehouseSelections.find(
        w => w.product === item.product._id.toString()
      );

      const warehouseId =
        selectedWarehouse?.warehouse ||
        item.warehouse._id;

      await Product.updateOne(
        {
          _id: item.product._id,
          "locations.warehouse": warehouseId
        },
        {
          $inc: {
            "locations.$.stock": -item.quantity
          }
        }
      );

      // Update warehouse on order item
      item.warehouse = warehouseId;
    }

    // -------------------------
    // Step 3: Restore order
    // -------------------------

    order.status = 'Pending';

    await order.save();

    const updatedOrder = await Order.findById(order._id)
      .populate('customer')
      .populate('items.product')
      .populate('items.warehouse');

    return res.json({
      message: 'Order restored successfully',
      order: updatedOrder
    });

  } catch (err) {
    console.error('Restore error:', err);

    return res.status(500).json({
      error: err.message
    });
  }
});

export default router;