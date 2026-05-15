import { useEffect, useState, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Building2 } from 'lucide-react'; // Add these icons
import api from '../../utils/api';
import { 
  IndianRupee, Search, Trash2, PlusCircle, 
  Loader2, Edit3, AlertCircle, X, Filter 
} from 'lucide-react';

const ProductList = () => {
  // --- STATE ---
  const [products, setProducts] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ page: 1, category: 'All', search: '', sort: 'latest' });

  // UI States
  const [deleteId, setDeleteId] = useState(null);
  const [editProduct, setEditProduct] = useState(null);
  const [warehouses, setWarehouses] = useState([]);

  // --- INFINITE SCROLL LOGIC ---
  const observer = useRef();
  const lastElementRef = useCallback(node => {
    if (loading) return;
    if (observer.current) observer.current.disconnect();

    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && filters.page < totalPages) {
        setFilters(prev => ({ ...prev, page: prev.page + 1 }));
      }
    });

    if (node) observer.current.observe(node);
  }, [loading, totalPages, filters.page]);

  // --- API CALLS ---
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/products', { params: filters });
        setProducts(prev => filters.page === 1 ? data.products : [...prev, ...data.products]);
        setTotalPages(data.totalPages);
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [filters]);

  useEffect(() => {
    if (editProduct) {
      const fetchWarehouses = async () => {
        try {
          const { data } = await api.get('/warehouses');
          setWarehouses(data);
        } catch (err) {
          console.error("Failed to fetch warehouses");
        }
      };
      fetchWarehouses();
    }
  }, [editProduct]);

  // --- UPDATED STOCK HANDLER ---
  const handleLocationStockChange = (warehouseId, value) => {
    const updatedLocations = [...(editProduct.locations || [])];
    const index = updatedLocations.findIndex(loc => 
      (loc.warehouse?._id || loc.warehouse) === warehouseId
    );

    if (index > -1) {
      updatedLocations[index].stock = Number(value);
    } else {
      updatedLocations.push({ warehouse: warehouseId, stock: Number(value) });
    }

    setEditProduct({ ...editProduct, locations: updatedLocations });
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value, page: 1 });
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/products/${deleteId}`);
      setProducts(products.filter(p => p._id !== deleteId));
      setDeleteId(null);
    } catch (err) {
      alert("Delete failed. Please try again.");
    }
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append('name', editProduct.name);
    data.append('price', editProduct.price);
    data.append('category', editProduct.category);
    
    // Convert locations array to string for FormData
    data.append('locations', JSON.stringify(editProduct.locations));

    if (editProduct.newFiles) {
      editProduct.newFiles.forEach(file => data.append('images', file));
    }

    try {
      const res = await api.put(`/products/${editProduct._id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setProducts(products.map(p => p._id === res.data._id ? res.data : p));
      setEditProduct(null);
    } catch (err) {
      alert("Update failed");
    }
  };

    const removeSpecificImage = async (imgUrl) => {
        if (window.confirm("Delete this image permanently?")) {
            await api.patch(`/products/${editProduct._id}/remove-image`, { imageUrl: imgUrl });
            // Update local UI state
            setEditProduct({
            ...editProduct,
            images: editProduct.images.filter(img => img !== imgUrl)
            });
        }
    };

  return (
    <div className="bg-slate-50 min-h-screen pb-20 relative">
      
      {/* --- HEADER & FILTERS --- */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Inventory</h1>
            <Link 
              to="/create" 
              className="hidden sm:flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 active:scale-95"
            >
              <PlusCircle size={14} /> Quick Add
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" name="search" placeholder="Search..." 
                className="w-full pl-10 pr-4 py-2 bg-slate-100 rounded-xl focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                onChange={handleFilterChange}
              />
            </div>

            <select name="category" onChange={handleFilterChange} className="bg-slate-100 rounded-xl px-4 py-2 text-sm font-medium outline-none cursor-pointer">
              <option value="All">All Categories</option>
              <option value="Electronics">Electronics</option>
              <option value="Audio">Audio</option>
              <option value="Wearables">Wearables</option>
            </select>

            <select name="sort" onChange={handleFilterChange} className="bg-slate-100 rounded-xl px-4 py-2 text-sm font-medium outline-none cursor-pointer">
              <option value="latest">Newest</option>
              <option value="price_low">Price: Low-High</option>
              <option value="price_high">Price: High-Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* --- PRODUCT GRID --- */}
      <div className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {products.map((product, index) => {
            const isLast = products.length === index + 1;
            return (
              <div 
                key={product._id} 
                ref={isLast ? lastElementRef : null}
                className="group bg-white rounded-3xl border border-slate-100 overflow-hidden hover:shadow-2xl hover:shadow-slate-200 transition-all duration-300"
              >
                <div className="aspect-[4/3] overflow-hidden bg-slate-100 relative">
                  <img 
                    src={`http://localhost:5000${product.images[0]}`} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                    alt={product.name}
                  />
                  <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest text-slate-700">
                    {product.category}
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="font-bold text-slate-800 text-lg line-clamp-1">{product.name}</h3>
                    <span className="text-blue-600 font-bold flex items-center"><IndianRupee size={14}/>{product.price}</span>
                  </div>
                  <p className="text-slate-400 text-xs font-mono mb-4">{product.sku}</p>
                  
                  <div className="flex items-center justify-between mt-6">
                    <div className={`text-xs font-bold px-2 py-1 rounded-md ${product.totalStock > 10 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                      {product.totalStock} in stock
                    </div>
                    
                    <div className="flex gap-1">
                      <Link 
                        to={`/edit/${product._id}`}
                        className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                      >
                        <Edit3 size={18} />
                      </Link>
                      <button 
                        onClick={() => setDeleteId(product._id)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* --- BOTTOM LOADING STATE --- */}
        <div className="mt-12 flex justify-center min-h-[50px]">
          {loading && (
            <div className="flex items-center gap-2 text-blue-600 font-bold">
              <Loader2 className="animate-spin" size={24} />
              <span>Fetching products...</span>
            </div>
          )}
          {!loading && filters.page >= totalPages && products.length > 0 && (
            <p className="text-slate-400 font-medium text-sm">✨ End of inventory reached</p>
          )}
        </div>
      </div>

      {/* --- DELETE CONFIRMATION MODAL --- */}
      {deleteId && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-all">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl animate-in zoom-in duration-200">
            <div className="bg-red-50 w-16 h-16 rounded-2xl flex items-center justify-center text-red-500 mb-6">
              <AlertCircle size={32} />
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-2">Delete Product?</h2>
            <p className="text-slate-500 mb-8 font-medium">This is permanent. You will not be able to recover this product listing.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 py-3 font-bold text-slate-500 hover:bg-slate-100 rounded-xl transition-all">Cancel</button>
              <button onClick={handleDelete} className="flex-1 py-3 font-bold bg-red-500 text-white hover:bg-red-600 rounded-xl shadow-lg shadow-red-100 transition-all">Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* --- EDIT SLIDE-OVER --- */}
      {editProduct && (
        <div className="fixed inset-0 z-[100] flex justify-end bg-slate-900/40 backdrop-blur-sm transition-all">
          <div className="w-full max-w-md bg-white h-full shadow-2xl p-8 overflow-y-auto animate-in slide-in-from-right duration-300">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">Edit Details</h2>
              <button onClick={() => setEditProduct(null)} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><X /></button>
            </div>
            
            <form onSubmit={handleUpdateSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Product Name</label>
                <input 
                  type="text" 
                  value={editProduct.name} 
                  onChange={(e) => setEditProduct({...editProduct, name: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none transition-all"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Price (₹)</label>
                  <input 
                    type="number" 
                    value={editProduct.price} 
                    onChange={(e) => setEditProduct({...editProduct, price: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Stock</label>
                  <input 
                    type="number" 
                    value={editProduct.totalStock || 0} 
                    readOnly // Good practice if you calculate total on the server
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none transition-all"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Category</label>
                <select 
                  value={editProduct.category}
                  onChange={(e) => setEditProduct({...editProduct, category: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white focus:ring-4 focus:ring-blue-50 outline-none transition-all"
                >
                  <option value="Electronics">Electronics</option>
                  <option value="Audio">Audio</option>
                  <option value="Wearables">Wearables</option>
                </select>
              </div>
              {/* --- NEW: MULTI-LOCATION STOCK SECTION --- */}
              <div className="pt-6 border-t border-slate-100">
                <div className="flex items-center gap-2 mb-4">
                  <Building2 size={18} className="text-blue-600" />
                  <h3 className="font-bold text-slate-900">Warehouse Inventory</h3>
                </div>
                
                <div className="space-y-3">
                  {warehouses.map((wh) => {
                    const loc = editProduct.locations?.find(l => 
                      (l.warehouse?._id || l.warehouse) === wh._id
                    );
                    return (
                      <div key={wh._id} className="flex items-center justify-between bg-slate-50 p-4 rounded-2xl border border-slate-100">
                        <div>
                          <p className="text-sm font-bold text-slate-800">{wh.name}</p>
                          <p className="text-[10px] text-slate-400 flex items-center gap-1">
                            <MapPin size={10} /> {wh.city}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <input 
                            type="number"
                            value={loc?.stock || 0}
                            min="0"
                            onChange={(e) => handleLocationStockChange(wh._id, e.target.value)}
                            className="w-20 px-3 py-2 rounded-xl border border-slate-200 text-center font-bold text-blue-600 focus:ring-2 focus:ring-blue-500 outline-none"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              {(editProduct.customFields || []).map((field, index) => (
                <div key={index}>
                  <input 
                    value={field.label} 
                    onChange={(e) => {
                      const updated = [...editProduct.customFields];
                      updated[index].label = e.target.value;
                      setEditProduct({...editProduct, customFields: updated});
                    }}
                  />
                </div>
              ))}
              <div className="mt-4">
                <label className="block text-sm font-bold text-slate-700 mb-2">Current Images</label>
                <div className="flex gap-2 overflow-x-auto pb-2">
                    {editProduct.images.map((img, i) => (
                        <div key={i} className="relative group min-w-[64px]">
                        <img src={`http://localhost:5000${img}`} className="h-16 w-16 object-cover rounded-lg border" />
                        <button 
                            type="button"
                            onClick={() => removeSpecificImage(img)}
                            className="absolute top-0 -right-1 bg-red-500 text-white rounded-full p-1 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                            <X size={10} />
                        </button>
                        </div>
                    ))}
                </div>
                </div>

                <div className="mt-4">
                <label className="block text-sm font-bold text-slate-700 mb-2">Add More Images</label>
                <input 
                    type="file" 
                    multiple 
                    onChange={(e) => setEditProduct({...editProduct, newFiles: Array.from(e.target.files)})}
                    className="text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
                </div>
              <button type="submit" className="w-full py-4 bg-blue-600 text-white font-black rounded-2xl hover:bg-blue-700 transform transition-all active:scale-95 shadow-xl shadow-blue-100">
                Update Product
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default ProductList;