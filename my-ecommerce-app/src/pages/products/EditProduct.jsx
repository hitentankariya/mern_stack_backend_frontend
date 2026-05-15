import { useCallback, useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { 
  PackagePlus, Image as ImageIcon, IndianRupee, 
  Layers, FileText, Hash, X, Building2, MapPin, Save, ArrowLeft, Loader2
} from 'lucide-react';

const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    sku: '',
    category: 'Electronics',
  });

  // State for Warehouse Stock
  const [warehouses, setWarehouses] = useState([]);
  const [stockLevels, setStockLevels] = useState({}); 

  // Media States
  const [existingImages, setExistingImages] = useState([]); // Images already on server
  const [files, setFiles] = useState([]); // New files to upload
  const [previews, setPreviews] = useState([]); // Previews for new files
  
  const [customFields, setCustomFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // 1. Fetch Product Data and Warehouses
  useEffect(() => {
    const loadData = async () => {
      try {
        const [whRes, prodRes] = await Promise.all([
          api.get('/warehouses'),
          api.get(`/products/${id}`)
        ]);

        const whs = whRes.data;
        const prod = prodRes.data;

        setWarehouses(whs);
        setFormData({
          name: prod.name,
          description: prod.description,
          price: prod.price,
          sku: prod.sku,
          category: prod.category
        });

        // Map existing stock to stockLevels state
        const initialStock = {};
        whs.forEach(wh => {
          const found = prod.locations.find(l => (l.warehouse?._id || l.warehouse) === wh._id);
          initialStock[wh._id] = found ? found.stock : 0;
        });
        setStockLevels(initialStock);

        setExistingImages(prod.images || []);
        setCustomFields(prod.customFields || []);
        setLoading(false);
      } catch (err) {
        console.error("Load failed", err);
        alert("Could not load product data");
        navigate('/');
      }
    };
    loadData();
  }, [id, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleStockChange = (whId, val) => {
    setStockLevels({ ...stockLevels, [whId]: parseInt(val) || 0 });
  };

  // Image Handlers
  const onDrop = useCallback((acceptedFiles) => {
    setFiles((prev) => [...prev, ...acceptedFiles]);
    const newPreviews = acceptedFiles.map(file => URL.createObjectURL(file));
    setPreviews((prev) => [...prev, ...newPreviews]);
  }, []);

  const removeNewImage = (index) => {
    setFiles(files.filter((_, i) => i !== index));
    setPreviews(previews.filter((_, i) => i !== index));
  };

  const removeExistingImage = (imgUrl) => {
    setExistingImages(existingImages.filter(img => img !== imgUrl));
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop, 
    accept: { 'image/*': [] }, 
    multiple: true 
  });

  // Custom Field Handlers
  const addCustomField = () => {
    setCustomFields([...customFields, { label: '', value: '', fieldType: 'text' }]);
  };

  const handleCustomFieldChange = (index, key, val) => {
    const updated = [...customFields];
    if (key === 'fieldType') updated[index].value = val === 'boolean' ? 'false' : '';
    updated[index][key] = val;
    setCustomFields(updated);
  };

  const removeCustomField = (index) => {
    setCustomFields(customFields.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);

    const data = new FormData();
    data.append('name', formData.name);
    data.append('description', formData.description);
    data.append('price', formData.price);
    data.append('sku', formData.sku);
    data.append('category', formData.category);
    
    // Process Stock
    const locations = Object.keys(stockLevels).map(whId => ({
      warehouse: whId,
      stock: stockLevels[whId]
    }));
    data.append('locations', JSON.stringify(locations));
    data.append('customFields', JSON.stringify(customFields));

    // Send existing images so backend knows what to keep
    data.append('existingImages', JSON.stringify(existingImages));

    // Append new files
    files.forEach((file) => {
      data.append('images', file); 
    });

    try {
      await api.put(`/products/${id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert('Product updated successfully! ✅');
      navigate('/');
    } catch (err) {
      alert(err.response?.data?.message || 'Update failed.');
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) return (
    <div className="flex h-screen w-full items-center justify-center bg-slate-50">
       <Loader2 className="animate-spin text-blue-600" size={40} />
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-10">
      <form onSubmit={handleSubmit} className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div className="flex items-center gap-4">
            <button 
              type="button" 
              onClick={() => navigate('/')}
              className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100 hover:bg-slate-100 transition-all"
            >
              <ArrowLeft size={24} className="text-slate-600" />
            </button>
            <div>
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Edit Product</h1>
              <p className="text-slate-500 font-medium">Update SKU: {formData.sku}</p>
            </div>
          </div>
          
          <button 
            type="submit" 
            disabled={isSaving}
            className="bg-blue-600 text-white font-bold px-8 py-4 rounded-2xl hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-blue-100 transition-all"
          >
            {isSaving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
            {isSaving ? 'Saving Changes...' : 'Save All Changes'}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            
            {/* Basic Info */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold mb-6 flex items-center gap-2 text-slate-800">
                <FileText size={20} className="text-blue-600" /> Basic Information
              </h2>
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Product Name</label>
                  <input type="text" name="name" value={formData.name} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none transition-all" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-1">
                    <Hash size={14} /> SKU
                  </label>
                  <input type="text" name="sku" value={formData.sku} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none transition-all font-mono" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Description</label>
                  <textarea rows="4" name="description" value={formData.description} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none transition-all resize-none"></textarea>
                </div>
              </div>
            </div>

            {/* Pricing */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold mb-6 flex items-center gap-2 text-slate-800">
                <IndianRupee size={20} className="text-blue-600" /> Pricing
              </h2>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Price (₹)</label>
                <input type="number" name="price" value={formData.price} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none transition-all" />
              </div>
            </div>

            {/* Warehouse Stock */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold mb-6 flex items-center gap-2 text-slate-800">
                <Building2 size={20} className="text-blue-600" /> Warehouse Inventory
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {warehouses.map((wh) => (
                  <div key={wh._id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 group hover:border-blue-200 transition-all">
                    <div>
                      <p className="text-sm font-bold text-slate-800">{wh.name}</p>
                      <p className="text-[10px] text-slate-400 flex items-center gap-1 uppercase tracking-wider font-semibold">
                        <MapPin size={10} /> {wh.city}
                      </p>
                    </div>
                    <input 
                      type="number" 
                      min="0"
                      value={stockLevels[wh._id] || 0}
                      onChange={(e) => handleStockChange(wh._id, e.target.value)}
                      className="w-20 px-2 py-2 rounded-xl border border-slate-200 text-center font-bold text-blue-600 focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Custom Fields */}
            <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold flex items-center gap-2 text-slate-800">
                  <Layers size={20} className="text-blue-600" /> Custom Specifications
                </h2>
                <button type="button" onClick={addCustomField} className="text-xs font-black bg-blue-50 text-blue-600 px-4 py-2 rounded-xl hover:bg-blue-600 hover:text-white transition-all">+ ADD FIELD</button>
              </div>

              <div className="space-y-4">
                {customFields.map((field, index) => (
                  <div key={index} className="flex flex-wrap md:flex-nowrap gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100 items-end animate-in fade-in zoom-in-95 duration-200">
                    <div className="flex-1 min-w-[140px]">
                      <label className="text-[10px] font-black text-slate-400 uppercase ml-1 mb-1 block">Label</label>
                      <input value={field.label} onChange={(e) => handleCustomFieldChange(index, 'label', e.target.value)} className="w-full px-4 py-2 bg-white rounded-xl text-sm border border-slate-200 focus:border-blue-500 outline-none transition-all" />
                    </div>
                    <div className="w-32">
                      <label className="text-[10px] font-black text-slate-400 uppercase ml-1 mb-1 block">Type</label>
                      <select value={field.fieldType} onChange={(e) => handleCustomFieldChange(index, 'fieldType', e.target.value)} className="w-full px-3 py-2 bg-white rounded-xl text-sm border border-slate-200 outline-none cursor-pointer">
                        <option value="text">Text</option>
                        <option value="number">Number</option>
                        <option value="date">Date</option>
                        <option value="boolean">Yes/No</option>
                      </select>
                    </div>
                    <div className="flex-[1.5] min-w-[180px]">
                      <label className="text-[10px] font-black text-slate-400 uppercase ml-1 mb-1 block">Value</label>
                      {field.fieldType === 'boolean' ? (
                        <select value={field.value} onChange={(e) => handleCustomFieldChange(index, 'value', e.target.value)} className="w-full px-4 py-2 bg-white rounded-xl text-sm border border-slate-200 outline-none">
                          <option value="true">Yes</option>
                          <option value="false">No</option>
                        </select>
                      ) : (
                        <input type={field.fieldType} value={field.value} onChange={(e) => handleCustomFieldChange(index, 'value', e.target.value)} className="w-full px-4 py-2 bg-white rounded-xl text-sm border border-slate-200 focus:border-blue-500 outline-none" />
                      )}
                    </div>
                    <button type="button" onClick={() => removeCustomField(index)} className="p-2.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all mb-0.5"><X size={18} /></button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold mb-6 flex items-center gap-2 text-slate-800">
                <ImageIcon size={20} className="text-blue-600" /> Media Gallery
              </h2>
              
              {/* Existing Images */}
              {existingImages.length > 0 && (
                <div className="mb-6">
                  <p className="text-xs font-bold text-slate-400 uppercase mb-3">Current Images</p>
                  <div className="grid grid-cols-2 gap-3">
                    {existingImages.map((src, index) => (
                      <div key={index} className="relative group rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                        <img src={`http://localhost:5000${src}`} className="h-24 w-full object-cover" />
                        <button type="button" onClick={() => removeExistingImage(src)} className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Upload New */}
              <div {...getRootProps()} className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all cursor-pointer mb-4 ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:border-blue-400'}`}>
                <input {...getInputProps()} />
                <ImageIcon className="mx-auto text-slate-400 mb-2" size={32} />
                <p className="text-sm font-semibold text-slate-600">Add more images</p>
              </div>

              {/* New Previews */}
              <div className="grid grid-cols-2 gap-3">
                {previews.map((src, index) => (
                  <div key={index} className="relative group rounded-xl overflow-hidden border border-blue-200">
                    <img src={src} className="h-24 w-full object-cover" />
                    <button type="button" onClick={() => removeNewImage(index)} className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold mb-6 flex items-center gap-2 text-slate-800">
                <Layers size={20} className="text-blue-600" /> Category
              </h2>
              <select name="category" value={formData.category} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white outline-none cursor-pointer appearance-none">
                <option value="Electronics">Electronics</option>
                <option value="Smartphones">Smartphones</option>
                <option value="Audio">Audio</option>
                <option value="Wearables">Wearables</option>
              </select>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default EditProduct;