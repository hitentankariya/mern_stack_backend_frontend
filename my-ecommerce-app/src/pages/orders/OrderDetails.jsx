import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Printer, Truck, Package, User, 
  MapPin, Calendar, IndianRupee, Clock, CheckCircle2,
  ChevronRight, Building2, Mail, Phone
} from 'lucide-react';
import api from '../../utils/api';

const OrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [showRestoreModal, setShowRestoreModal] = useState(false);

  const [warehouseSelections, setWarehouseSelections] = useState([]);

  const [itemsNeedingWarehouse, setItemsNeedingWarehouse] = useState([]);

  useEffect(() => {

    const loadData = async () => {

      try {

        const [orderRes, productRes] =
        await Promise.all([
          api.get(`/orders/${id}`),
          api.get('/products')
        ]);

        setOrder(orderRes.data);

        setProducts(
          productRes.data.products
        );

      }
      catch(err){

        console.log(err);

      }
      finally{

        setLoading(false);

      }

    };

    loadData();

  }, [id]);

  const handleStatusUpdate = async (newStatus) => {
    try {
      const { data } = await api.patch(`/orders/${id}/status`, { status: newStatus });
      setOrder(data);
    } catch (err) {
      alert("Failed to update status");
    }
  };

  const openRestoreModal = () => {

    const unavailableItems = [];

    order.items.forEach(item => {

      const product =
      products.find(
        p =>
        p._id === item.product._id
      );

      const warehouse =
      product?.locations?.find(
        loc =>
        (
          loc.warehouse._id ||
          loc.warehouse
        ) ===
        item.warehouse._id
      );

      if (
        !warehouse ||
        warehouse.stock <
        item.quantity
      ) {

        unavailableItems.push(item);

      }

    });

    setItemsNeedingWarehouse(
      unavailableItems
    );

    setShowRestoreModal(true);

  };

  const handleRestore = async () => {

    try{

        const {data} =
        await api.patch(
            `/orders/${id}/restore`,
            {
              warehouseSelections
            }
        );

        setOrder(data.order);

        setShowRestoreModal(
          false
        );

    }
    catch(err){

        alert(
          err.response?.data?.message ||
          'Restore failed'
        );

    }

  };

  const updateWarehouseSelection = (
    productId,
    warehouseId
    ) => {

    setWarehouseSelections(prev=>{

      const filtered=
        prev.filter(
        x=>x.product!==productId
      );

      return [

        ...filtered,

        {
          product:productId,
          warehouse:warehouseId
        }

      ];

    });

  };

  if (loading) return <div className="p-10 text-center font-bold">Loading order details...</div>;
  if (!order) return <div className="p-10 text-center">Order not found.</div>;

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-10">
      <div className="max-w-5xl mx-auto">
        
        {/* Navigation & Actions */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate(-1)}
              className="p-3 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 transition-all"
            >
              <ArrowLeft size={20} className="text-slate-600" />
            </button>
            <div>
              <h1 className="text-2xl font-black text-slate-900">{order.orderNumber}</h1>
              <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase tracking-wider mt-1">
                <Calendar size={12} /> {new Date(order.createdAt).toLocaleString()}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button 
              onClick={() => window.print()}
              className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-all text-sm"
            >
              <Printer size={18} /> Print Invoice
            </button>
            <select 
              className="px-5 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-sm outline-none cursor-pointer"
              value={order.status}
              onChange={(e) => handleStatusUpdate(e.target.value)}
            >
              {['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map(s => (
                <option key={s} value={s} className="bg-white text-slate-900">{s}</option>
              ))}
            </select>
            {order.status === 'Cancelled' && (
              <button
                onClick={openRestoreModal}
                className="
                  rounded-xl
                  bg-emerald-600
                  px-5
                  py-2.5
                  text-sm
                  font-bold
                  text-white
                  hover:bg-emerald-500
                  transition-all
                "
              >
                Restore Order
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Order Items */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
              <div className="p-6 border-b border-slate-50 flex items-center justify-between">
                <h2 className="font-black text-slate-800 flex items-center gap-2">
                  <Package className="text-blue-600" size={20} /> Order Items
                </h2>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  {order.items.length} Products
                </span>
              </div>
              
              <div className="divide-y divide-slate-50">
                {order.items.map((item, idx) => (
                  <div key={idx} className="p-6 flex items-center gap-4 hover:bg-slate-50/30 transition-all">
                    <div className="h-16 w-16 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 overflow-hidden">
                      {item.product?.images?.[0] ? (
                        <img src={`${api.defaults.baseURL.replace('/api', '')}${item.product.images[0]}`} alt="" className="object-cover h-full w-full" />
                      ) : (
                        <Package size={24} />
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-slate-900">{item.product?.name || "Product Deleted"}</h3>
                      <p className="text-xs font-bold text-slate-400 flex items-center gap-1 uppercase mt-1">
                        <Building2 size={12} /> {item.warehouse?.name || "Standard Warehouse"}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-black text-slate-900">
                        <IndianRupee size={12} className="inline" /> {item.priceAtPurchase.toLocaleString()}
                      </p>
                      <p className="text-xs font-bold text-slate-400 mt-1">x {item.quantity}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Total Calculation */}
              <div className="bg-slate-50/50 p-8 space-y-3">
                <div className="flex justify-between text-slate-500 text-sm font-medium">
                  <span>Subtotal</span>
                  <span className="font-bold text-slate-700">₹ {order.totalAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-500 text-sm font-medium">
                  <span>Shipping</span>
                  <span className="font-bold text-emerald-600 tracking-wider">FREE</span>
                </div>
                <div className="pt-4 border-t border-slate-200 flex justify-between items-center">
                  <span className="font-black text-slate-900">Total Amount</span>
                  <span className="text-3xl font-black text-blue-600">₹ {order.totalAmount.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Customer & Shipping */}
          <div className="space-y-6">
            {/* Customer Info Card */}
            <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
              <h2 className="font-black text-slate-800 flex items-center gap-2 mb-6">
                <User className="text-blue-600" size={20} /> Customer
              </h2>
              <div className="flex items-center gap-4 mb-6">
                <div className="h-12 w-12 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 font-black">
                  {order.customer?.firstName?.[0]}{order.customer?.lastName?.[0]}
                </div>
                <div>
                  <p className="font-bold text-slate-900">{order.customer?.firstName} {order.customer?.lastName}</p>
                  <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Verified Buyer</p>
                </div>
              </div>
              <div className="space-y-4 pt-4 border-t border-slate-50">
                <div className="flex items-center gap-3 text-slate-600">
                  <Mail size={16} className="text-slate-300" />
                  <span className="text-sm font-medium">{order.customer?.email}</span>
                </div>
                <div className="flex items-center gap-3 text-slate-600">
                  <Phone size={16} className="text-slate-300" />
                  <span className="text-sm font-medium">{order.customer?.phoneNumber || "N/A"}</span>
                </div>
                <div className="flex items-start gap-3 text-slate-600 pt-2">
                  <MapPin size={16} className="text-slate-300 mt-1" />
                  <span className="text-sm font-medium leading-relaxed">
                    <p>{order.customer.address.street}</p>
                    <p>
                      {order.customer.address.city}, {order.customer.address.state} {order.customer.address.zip}
                    </p>
                  </span>
                </div>
              </div>
            </div>

            {/* Restore Order Modal */}
            {showRestoreModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                
                <div className="w-full max-w-2xl rounded-[2rem] bg-white p-8 shadow-2xl">

                  {/* Header */}
                  <div className="mb-6 flex items-center justify-between">
                    <div>
                      <h2 className="text-2xl font-black text-slate-900">
                        Restore Order
                      </h2>

                      <p className="mt-1 text-sm text-slate-400">
                        Restore cancelled order and reassign unavailable inventory
                      </p>
                    </div>

                    <button
                      onClick={() => setShowRestoreModal(false)}
                      className="rounded-xl bg-slate-100 px-3 py-2 text-sm font-bold text-slate-500 hover:bg-slate-200"
                    >
                      Close
                    </button>
                  </div>


                  {/* No warehouse issue */}
                  {itemsNeedingWarehouse.length === 0 ? (

                    <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-6">

                      <h3 className="mb-2 font-bold text-emerald-700">
                        Stock Available
                      </h3>

                      <p className="text-sm text-slate-600">
                        Original warehouse stock is available for all products.
                        You can restore this order directly.
                      </p>

                    </div>

                  ) : (

                    <div>

                      <div className="mb-6 rounded-2xl border border-red-100 bg-red-50 p-5">

                        <h3 className="font-bold text-red-600">
                          Warehouse Selection Required
                        </h3>

                        <p className="mt-1 text-sm text-slate-600">
                          Some products no longer have sufficient stock in the
                          original warehouse. Please choose an alternative.
                        </p>

                      </div>


                      <div className="space-y-5">

                        {itemsNeedingWarehouse.map((item) => {

                          const product = products.find(
                            p => p._id === item.product._id
                          );

                          const warehouses =
                            product?.locations?.filter(
                              loc => loc.stock >= item.quantity
                            ) || [];

                          return (
                            <div
                              key={item.product._id}
                              className="rounded-2xl border border-slate-100 bg-slate-50 p-5"
                            >

                              <div className="mb-3">
                                <h4 className="font-bold text-slate-800">
                                  {item.product.name}
                                </h4>

                                <p className="mt-1 text-xs text-slate-400">
                                  Required quantity: {item.quantity}
                                </p>
                              </div>


                              <select
                                className="
                                  w-full
                                  rounded-xl
                                  border
                                  border-slate-200
                                  bg-white
                                  p-3
                                  text-sm
                                  outline-none
                                  focus:ring-2
                                  focus:ring-blue-500
                                "
                                onChange={(e) =>
                                  updateWarehouseSelection(
                                    item.product._id,
                                    e.target.value
                                  )
                                }
                              >
                                <option value="">
                                  Select warehouse
                                </option>

                                {warehouses.map((loc) => {

                                  const warehouseId =
                                    loc.warehouse._id ||
                                    loc.warehouse;

                                  const warehouseName =
                                    loc.warehouse.name ||
                                    "Warehouse";

                                  return (
                                    <option
                                      key={warehouseId}
                                      value={warehouseId}
                                    >
                                      {warehouseName} ({loc.stock} available)
                                    </option>
                                  );
                                })}

                              </select>

                            </div>
                          );
                        })}

                      </div>

                    </div>

                  )}


                  {/* Footer */}
                  <div className="mt-8 flex justify-end gap-3 border-t border-slate-100 pt-6">

                    <button
                      onClick={() => setShowRestoreModal(false)}
                      className="
                        rounded-xl
                        border
                        border-slate-200
                        px-5
                        py-3
                        font-bold
                        text-slate-600
                        hover:bg-slate-50
                      "
                    >
                      Cancel
                    </button>

                    <button
                      onClick={handleRestore}
                      className="
                        rounded-xl
                        bg-emerald-600
                        px-6
                        py-3
                        font-bold
                        text-white
                        hover:bg-emerald-500
                      "
                    >
                      Restore Order
                    </button>

                  </div>

                </div>

              </div>
            )}
            {/* Payment Status */}
            <div className={`p-6 rounded-[2rem] border flex items-center justify-between ${
              order.paymentStatus === 'Paid' ? 'bg-emerald-50 border-emerald-100' : 'bg-amber-50 border-amber-100'
            }`}>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Payment Status</p>
                <p className={`font-black ${order.paymentStatus === 'Paid' ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {order.paymentStatus}
                </p>
              </div>
              {order.paymentStatus === 'Paid' ? <CheckCircle2 className="text-emerald-500" size={32} /> : <Clock className="text-amber-500" size={32} />}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default OrderDetail;