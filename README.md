# Lumina | Full-Stack Inventory & CRM System

Lumina is a modern, modular commerce management platform. It features a robust Node.js backend and a sleek React frontend designed to manage multi-warehouse inventory, customer relationships, and transactional order processing.

## 📁 Project Structure

### Backend (`/backend-commerce`)
- **server.js**: Entry point using ES Modules.
- **routes/**: RESTful API endpoints for Customers, Orders, Products, and Warehouses.
- **models/**: Mongoose schemas defining the data architecture.
- **uploads/**: Storage for product images.

### Frontend (`/my-ecommerce-app`)
- **src/pages/**: Organized modules for Products, Customers, Orders, and Warehouses.
- **src/utils/api.js**: Centralized Axios configuration.
- **Tailwind CSS**: Utility-first styling for a clean, premium UI.

---

## 🚀 Key Features

- **📦 Smart Inventory**: Track products across multiple warehouses with real-time stock deduction upon order placement.
- **👥 Advanced CRM**: Customer profiles with aggregated "Total Spent" and "Order Count" metrics.
- **🛒 Order Management**: Full lifecycle tracking from "Pending" to "Delivered" with automatic stock updates.
- **📊 Dynamic Product Specs**: Support for custom product fields (Text, Number, Date) and multiple image uploads.
- **🔐 Secure Auth**: Built-in login functionality and protected API routes.

---

## 🛠️ Installation & Setup

### 1. Backend Setup
1. Open your terminal in the `backend-commerce` folder.
2. Install dependencies:
   ```bash
   npm install