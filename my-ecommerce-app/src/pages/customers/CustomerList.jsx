import { useState, useEffect } from 'react';
import api from '../../utils/api';
import { Users, Mail, Phone, Building2, Plus, Search, MoreVertical } from 'lucide-react';
import { Link } from 'react-router-dom';

const CustomerList = () => {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    const { data } = await api.get('/customers');
    setCustomers(data);
  };

  const filteredCustomers = customers.filter(c => 
    `${c.firstName} ${c.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8 bg-slate-50 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 flex items-center gap-3">
            <Users size={32} className="text-blue-600" /> Customers
          </h1>
          <p className="text-slate-500 font-medium">Manage your client relationships</p>
        </div>
        <Link to="/customers/new" className="bg-blue-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-blue-700 transition-all shadow-lg shadow-blue-100">
          <Plus size={20} /> New Customer
        </Link>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl mb-6 shadow-sm border border-slate-100 flex items-center gap-3">
        <Search className="text-slate-400" size={20} />
        <input 
          type="text" 
          placeholder="Search by name or email..." 
          className="w-full outline-none text-sm"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Customer</th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Contact</th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Type</th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase">Orders</th>
              <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredCustomers.map(customer => (
              <tr key={customer._id} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                      {customer.firstName[0]}{customer.lastName[0]}
                    </div>
                    <div>
                      <p className="font-bold text-slate-800">{customer.firstName} {customer.lastName}</p>
                      <p className="text-xs text-slate-400">{customer.company || 'No Company'}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <Mail size={12} /> {customer.email}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <Phone size={12} /> {customer.phone}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${
                    customer.type === 'Business' ? 'bg-purple-50 text-purple-600' : 'bg-emerald-50 text-emerald-600'
                  }`}>
                    {customer.type}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <p className="font-bold text-slate-800">{customer.totalOrders}</p>
                  <p className="text-[10px] text-slate-400">Total Spent: ₹{customer.totalSpent}</p>
                </td>
                <td className="px-6 py-4 text-right">
                  <button className="p-2 hover:bg-white rounded-xl transition-all border border-transparent hover:border-slate-200">
                    <MoreVertical size={16} className="text-slate-400" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CustomerList;