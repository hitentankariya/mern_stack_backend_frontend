import { useState, useEffect } from 'react';
import api from '../../utils/api';
import { Building2, MapPin, Plus, Loader2, Trash2, Globe } from 'lucide-react';

const WarehouseManager = () => {
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [newWH, setNewWH] = useState({ name: '', address: '', city: '' });

  const fetchWarehouses = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/warehouses');
      setWarehouses(data);
    } catch (err) {
      console.error("Fetch failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchWarehouses(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/warehouses', newWH);
      setNewWH({ name: '', address: '', city: '' });
      fetchWarehouses();
    } catch (err) {
      alert("Failed to create warehouse. Check if the name is unique.");
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen p-6 md:p-12">
      <div className="max-w-5xl mx-auto">
        <div className="mb-10">
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Warehouse Network</h1>
          <p className="text-slate-500 font-medium">Manage physical storage locations and distribution centers.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* --- CREATE FORM --- */}
          <div className="lg:col-span-1">
            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100 space-y-5 sticky top-24">
              <div className="flex items-center gap-2 text-blue-600 font-bold mb-4">
                <Plus size={20} /> Add New Location
              </div>
              
              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-2">Warehouse Name</label>
                <input 
                  required
                  value={newWH.name}
                  onChange={e => setNewWH({...newWH, name: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
                  placeholder="e.g. Central Hub"
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-2">City</label>
                <input 
                  required
                  value={newWH.city}
                  onChange={e => setNewWH({...newWH, city: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
                  placeholder="e.g. Mumbai"
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-2">Full Address</label>
                <textarea 
                  required
                  rows="3"
                  value={newWH.address}
                  onChange={e => setNewWH({...newWH, address: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm resize-none"
                  placeholder="Street name, Industrial area..."
                />
              </div>

              <button className="w-full py-4 bg-slate-900 text-white font-black rounded-2xl hover:bg-blue-600 transition-all shadow-lg active:scale-95">
                Register Warehouse
              </button>
            </form>
          </div>

          {/* --- LIST VIEW --- */}
          <div className="lg:col-span-2 space-y-4">
            {loading ? (
              <div className="flex justify-center p-20"><Loader2 className="animate-spin text-blue-600" size={40} /></div>
            ) : warehouses.map(wh => (
              <div key={wh._id} className="bg-white p-6 rounded-3xl border border-slate-100 flex items-center justify-between group hover:border-blue-200 transition-all">
                <div className="flex items-center gap-5">
                  <div className="bg-orange-50 text-orange-600 p-4 rounded-2xl group-hover:bg-orange-600 group-hover:text-white transition-colors">
                    <Building2 size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-lg">{wh.name}</h3>
                    <div className="flex items-center gap-4 mt-1">
                       <span className="flex items-center gap-1 text-xs font-bold text-slate-400 bg-slate-50 px-2 py-1 rounded-md">
                         <MapPin size={12} /> {wh.city}
                       </span>
                       <span className="text-xs text-slate-400 italic line-clamp-1 max-w-[200px]">{wh.address}</span>
                    </div>
                  </div>
                </div>
                
                <button className="p-3 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all opacity-0 group-hover:opacity-100">
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
            
            {!loading && warehouses.length === 0 && (
              <div className="text-center py-20 bg-white rounded-[3rem] border border-dashed border-slate-200">
                <Globe className="mx-auto text-slate-200 mb-4" size={48} />
                <p className="text-slate-400 font-medium">No warehouses registered yet.</p>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default WarehouseManager;