import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, User, Package, Trash2, Plus, Save, IndianRupee } from 'lucide-react';
import api from '../../utils/api';

const CreateOrder = () => {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [paymentType, setPaymentType] = useState('Cash');
  const [paymentAmount, setPaymentAmount] = useState(0);
  
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [orderItems, setOrderItems] = useState([]); // [{ product, warehouse, quantity, price }]
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      const [cRes, pRes] = await Promise.all([
        api.get('/customers'),
        api.get('/products')
      ]);
      setCustomers(cRes.data);
      setProducts(pRes.data.products);
    };
    loadData();
  }, []);

  const addItem = () => {
    setOrderItems([...orderItems, { productId: '', warehouseId: '', quantity: 1, price: 0 }]);
  };

  const updateItem = (index, field, value) => {
    const updated = [...orderItems];
    updated[index][field] = value;
    
    // Auto-fill price if product changes
    if (field === 'productId') {
      const prod = products.find(p => p._id === value);
      updated[index].price = prod ? prod.price : 0;
    }
    setOrderItems(updated);
  };

  const total = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedCustomer || orderItems.length === 0) return alert("Fill all fields");

    setIsSaving(true);
    try {
      const payload = {
        customer: selectedCustomer,

        items: orderItems.map(item => ({
          product: item.productId,
          warehouse: item.warehouseId,
          quantity: Number(item.quantity),
          priceAtPurchase: item.price
        })),

        totalAmount: total,

        paidAmount: Number(paymentAmount),

        paymentType
      };

      if (paymentAmount > total) {
        return alert("Payment cannot exceed total amount");
      }
      await api.post('/orders', payload);
      navigate('/orders');
    } catch (err) {
      alert("Order failed");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-black mb-8 flex items-center gap-3">
          <ShoppingCart className="text-blue-600" /> Create New Order
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Customer Selection */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <label className="block text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
              <User size={16} /> Select Customer
            </label>
            <select 
              className="w-full p-3 rounded-xl bg-slate-50 border-none outline-none focus:ring-2 focus:ring-blue-500"
              value={selectedCustomer}
              onChange={(e) => setSelectedCustomer(e.target.value)}
            >
              <option value="">Choose a customer...</option>
              {customers.map(c => (
                <option key={c._id} value={c._id}>{c.firstName} {c.lastName} ({c.email})</option>
              ))}
            </select>
          </div>

          {/* Items Section */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-6">
              <h2 className="font-bold flex items-center gap-2"><Package size={18} /> Order Items</h2>
              <button type="button" onClick={addItem} className="text-sm font-bold text-blue-600 bg-blue-50 px-4 py-2 rounded-lg hover:bg-blue-600 hover:text-white transition-all">
                + Add Product
              </button>
            </div>

            <div className="space-y-4">
              {orderItems.map((item, index) => (
                <div key={index} className="flex gap-3 items-end bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <div className="flex-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Product</label>
                    <select 
                      className="w-full p-2 bg-white rounded-lg border-none text-sm"
                      value={item.productId}
                      onChange={(e) => updateItem(index, 'productId', e.target.value)}
                    >
                      <option value="">Select Product</option>
                      {products.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                    </select>
                  </div>

                  <div className="w-40">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Warehouse</label>
                    <select 
                      className="w-full p-2 bg-white rounded-lg border-none text-sm"
                      value={item.warehouseId}
                      onChange={(e) => updateItem(index, 'warehouseId', e.target.value)}
                    >
                      <option value="">Source</option>
                      {/* 1. Find the selected product */}
                      {products.find(p => p._id === item.productId)?.locations?.map(loc => {
                        // 2. Safely handle if warehouse is populated or just an ID
                        const warehouseName = loc.warehouse?.name || "Unknown Warehouse";
                        const warehouseId = loc.warehouse?._id || loc.warehouse;

                        return (
                          <option key={warehouseId} value={warehouseId}>
                            {warehouseName} ({loc.stock} left)
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div className="w-20">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Qty</label>
                    <input 
                      type="number" 
                      className="w-full p-2 bg-white rounded-lg border-none text-sm font-bold text-center"
                      value={item.quantity}
                      onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                    />
                  </div>

                  <button 
                    type="button" 
                    onClick={() => setOrderItems(orderItems.filter((_, i) => i !== index))}
                    className="p-2.5 text-slate-300 hover:text-red-500 transition-all"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">

            <h2 className="font-bold mb-6 flex items-center gap-2">
                Payment Information
            </h2>

            <div className="grid md:grid-cols-2 gap-4">

                <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase">
                        Payment Type
                    </label>

                    <select
                        className="w-full p-3 rounded-xl bg-slate-50"
                        value={paymentType}
                        onChange={(e)=>
                            setPaymentType(e.target.value)
                        }
                    >

                        <option value="Cash">
                            Cash
                        </option>

                        <option value="UPI">
                            UPI
                        </option>

                        <option value="Card">
                            Card
                        </option>

                        <option value="Bank Transfer">
                            Bank Transfer
                        </option>

                    </select>
                </div>


                <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase">
                        Paid Amount
                    </label>

                    <input
                        type="number"
                        min="0"
                        max={total}
                        value={paymentAmount}
                        onChange={(e)=>
                            setPaymentAmount(
                              e.target.value
                            )
                        }
                        className="w-full p-3 rounded-xl bg-slate-50"
                        placeholder="Enter amount"
                    />
                </div>

            </div>

            <div className="mt-4 text-sm">

                {paymentAmount == 0 && (
                    <span className="text-red-500">
                      Payment Status: Pending
                    </span>
                )}

                {paymentAmount > 0 &&
                paymentAmount < total && (

                    <span className="text-orange-500">
                        Payment Status: Partial
                    </span>

                )}

                {paymentAmount !== 0 &&paymentAmount >= total && (

                    <span className="text-green-600">
                        Payment Status: Paid
                    </span>

                )}

            </div>

          </div>

          {/* Footer Summary */}
          <div className="flex items-center justify-between bg-slate-900 p-8 rounded-3xl text-white shadow-2xl">
            <div>
              <p className="text-slate-400 text-sm font-bold uppercase tracking-wider">Total Amount</p>
              <h2 className="text-4xl font-black flex items-center">
                <IndianRupee size={28} /> {total.toLocaleString()}
              </h2>
            </div>
            <button 
              disabled={isSaving}
              className="bg-blue-600 hover:bg-blue-500 px-10 py-4 rounded-2xl font-bold transition-all shadow-lg flex items-center gap-2"
            >
              {isSaving ? "Processing..." : "Place Order"} <Save size={20}/>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateOrder;