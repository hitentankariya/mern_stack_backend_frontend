import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShoppingBag, Search, Filter, Eye, 
  Truck, CheckCircle2, Clock, XCircle, 
  IndianRupee, Calendar
} from 'lucide-react';
import api from '../../utils/api';

const OrderList = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await api.get('/orders');
        setOrders(data);
      } catch (err) {
        console.error("Failed to load orders");
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Delivered': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'Shipped': return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'Processing': return 'bg-amber-50 text-amber-600 border-amber-100';
      case 'Cancelled': return 'bg-red-50 text-red-600 border-red-100';
      default: return 'bg-slate-50 text-slate-600 border-slate-100';
    }
  };

  const [statusFilter, setStatusFilter] = useState('All');

  // 2. Update your filteredOrders logic
  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      `${order.customer?.firstName} ${order.customer?.lastName}`.toLowerCase().includes(search.toLowerCase());
    
    const matchesStatus = statusFilter === 'All' || order.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-10">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-black text-slate-900 flex items-center gap-3">
              <ShoppingBag size={32} className="text-blue-600" /> Order History
            </h1>
            <p className="text-slate-500 font-medium mt-1">Track sales, shipments, and fulfillment status.</p>
          </div>
          <Link 
            to="/orders/create" 
            className="bg-blue-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
          >
            + Create New Order
          </Link>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Total Revenue</p>
            <h2 className="text-3xl font-black text-slate-900 flex items-center">
              <IndianRupee size={24} /> {orders.reduce((acc, curr) => acc + curr.totalAmount, 0).toLocaleString()}
            </h2>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Active Orders</p>
            <h2 className="text-3xl font-black text-slate-900">
              {orders.filter(o => o.status !== 'Delivered' && o.status !== 'Cancelled').length}
            </h2>
          </div>
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Completed</p>
            <h2 className="text-3xl font-black text-emerald-600">
              {orders.filter(o => o.status === 'Delivered').length}
            </h2>
          </div>
        </div>

        {/* Filters & Search */}
        <div className="bg-white p-4 rounded-2xl mb-6 shadow-sm border border-slate-100 flex flex-wrap items-center gap-4">
          {/* Search Input */}
          <div className="flex-1 min-w-[200px] flex items-center gap-3 px-4 py-2 bg-slate-50 rounded-xl">
            <Search className="text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by Order # or Customer..." 
              className="bg-transparent w-full outline-none text-sm font-medium"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Status Filter Dropdown */}
          <div className="flex items-center gap-2">
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-white border border-slate-200 text-slate-600 font-bold text-sm rounded-xl px-4 py-2 outline-none hover:bg-slate-50 transition-all cursor-pointer"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Processing">Processing</option>
              <option value="Shipped">Shipped</option>
              <option value="Delivered">Delivered</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {/* Orders Table */}
        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50/50 border-b border-slate-100">
              <tr>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Order Info</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Customer</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Amount</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredOrders.map((order) => (
                <tr key={order._id} className="group hover:bg-slate-50/50 transition-all">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-3">
                      <div className="bg-blue-50 p-2.5 rounded-xl text-blue-600">
                        <ShoppingBag size={20} />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">{order.orderNumber}</p>
                        <p className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase">
                          <Calendar size={10} /> {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <p className="font-bold text-slate-700">
                      {order.customer ? `${order.customer.firstName} ${order.customer.lastName}` : 'Guest Customer'}
                    </p>
                    <p className="text-xs text-slate-400">{order.customer?.email || 'No email provided'}</p>
                  </td>
                  <td className="px-8 py-6">
                    <p className="font-black text-slate-900 flex items-center">
                      <IndianRupee size={14} /> {order.totalAmount.toLocaleString()}
                    </p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase">{order.items?.length || 0} Items</p>
                  </td>
                  <td className="px-8 py-6">
                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black border uppercase tracking-wider ${getStatusStyle(order.status)}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <Link 
                      to={`/orders/${order._id}`}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-slate-600 bg-white border border-slate-200 hover:border-blue-500 hover:text-blue-600 transition-all shadow-sm"
                    >
                      <Eye size={14} /> View Details
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredOrders.length === 0 && (
            <div className="p-20 text-center">
              <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300">
                <ShoppingBag size={32} />
              </div>
              <p className="text-slate-500 font-bold">No orders found.</p>
              <p className="text-slate-400 text-sm">Try adjusting your search or create a new order.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderList;