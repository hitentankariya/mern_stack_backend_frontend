import express from 'express';
import Product from '../models/Product.js'; // Ensure path is correct
import verifyToken from '../middleware/auth.js';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
// Note: You need to move the 'upload' logic or export it from your main file
// For now, I'll assume you import it or define it here.

const router = express.Router();

// 1. Ensure 'uploads' folder exists
const uploadDir = './uploads';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

// Helper function to delete physical files
const deletePhysicalFile = (imagePath) => {
  // imagePath comes from DB as "/uploads/123.jpg"
  // We need to point to the actual disk location
  const relativePath = imagePath.startsWith('/') ? imagePath.substring(1) : imagePath;
  const fullPath = path.join(process.cwd(), relativePath);
  
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
};

// 2. Define Storage Logic
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); // Files will be saved in the 'uploads' directory
  },
  filename: (req, file, cb) => {
    // Generate unique filename: timestamp + original extension
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

router.post('/', verifyToken, upload.array('images', 5), async (req, res) => {
  try {
    const { name, description, price, sku, category, locations, customFields } = req.body;
    
    // Parse locations JSON string back to Array
    const parsedLocations = locations ? JSON.parse(locations) : [];
    const productCustomFields = customFields ? JSON.parse(customFields) : [];

    const newProduct = new Product({
      name,
      description,
      price,
      sku,
      category,
      images: req.files ? req.files.map(file => `/uploads/${file.filename}`) : [],
      locations: parsedLocations,
      customFields: productCustomFields
    });

    const savedProduct = await newProduct.save();
    res.status(201).json(savedProduct);
  } catch (error) {
    res.status(400).json({ message: "Error creating product", error: error.message });
  }
});

router.get('/', verifyToken, async (req, res) => {
  try {
    const { page = 1, limit = 6, category, search, sort } = req.query;

    // 1. Build Query Object
    const query = {};
    if (category && category !== 'All') query.category = category;
    if (search) query.name = { $regex: search, $options: 'i' };

    // 2. Execute with Pagination
    const products = await Product.find(query)
      .populate('locations.warehouse', 'name')
      .sort(sort === 'price_low' ? { price: 1 } : sort === 'price_high' ? { price: -1 } : { createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // 3. Get total count for pagination UI
    const total = await Product.countDocuments(query);

    res.json({
      products,
      totalPages: Math.ceil(total / limit),
      currentPage: Number(page),
      totalProducts: total
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching products" });
  }
});

router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (product) {
      // Delete all associated images from disk
      product.images.forEach(img => deletePhysicalFile(img));
      await Product.findByIdAndDelete(req.params.id);
    }
    res.json({ message: "Product and files deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2. DELETE SPECIFIC IMAGE (Image Management)
router.patch('/:id/remove-image', verifyToken, async (req, res) => {
  try {
    const { imageUrl } = req.body;
    // Remove from disk
    deletePhysicalFile(imageUrl);
    // Remove from MongoDB array
    await Product.findByIdAndUpdate(req.params.id, {
      $pull: { images: imageUrl }
    });
    res.json({ message: "Image removed" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', verifyToken, async (req, res) => {
  try {
    // 1. Find the product document instance
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    res.json(product);
  } catch (error) {
    console.error("Update Error:", error);
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', verifyToken, upload.array('images', 5), async (req, res) => {
  try {
    const { name, description, price, category, sku, locations } = req.body;
    
    // 1. Find the product document instance
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    // 2. Update basic fields
    product.name = name || product.name;
    product.description = description || product.description;
    product.price = price || product.price;
    product.category = category || product.category;
    product.sku = sku || product.sku;

    // 3. Update Locations (This will trigger the totalStock calculation)
    if (locations) {
      // Parse the JSON string from the frontend
      product.locations = JSON.parse(locations);
    }

    // 4. Handle Images
    if (req.files && req.files.length > 0) {
      const newImagePaths = req.files.map(file => `/uploads/${file.filename}`);
      product.images = [...product.images, ...newImagePaths];
    }

    // 5. Save the document
    // This triggers your pre('save') or pre('validate') middleware!
    const updatedProduct = await product.save();
    
    res.json(updatedProduct);
  } catch (error) {
    console.error("Update Error:", error);
    res.status(500).json({ error: error.message });
  }
});

export default router;