import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  UserPlus, Mail, Phone, Building2, MapPin, 
  ArrowLeft, Save, Loader2, Globe, Briefcase 
} from 'lucide-react';
import api from '../../utils/api';

const CreateCustomer = () => {
  const navigate = useNavigate();
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    type: 'Individual',
    address: {
      street: '',
      city: '',
      state: '',
      zip: ''
    }
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: { ...prev[parent], [child]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.firstName || !formData.email) {
      alert("First Name and Email are required!");
      return;
    }

    setIsSaving(true);
    try {
      await api.post('/customers', formData);
      alert('Customer created successfully! 👤');
      navigate('/customers');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create customer');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-10">
      <form onSubmit={handleSubmit} className="max-w-5xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div className="flex items-center gap-4">
            <button 
              type="button" 
              onClick={() => navigate('/customers')}
              className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100 hover:bg-slate-100 transition-all"
            >
              <ArrowLeft size={24} className="text-slate-600" />
            </button>
            <div>
              <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">New Customer</h1>
              <p className="text-slate-500 font-medium">Add a new client to your database</p>
            </div>
          </div>
          
          <button 
            type="submit" 
            disabled={isSaving}
            className="bg-blue-600 text-white font-bold px-8 py-4 rounded-2xl hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-blue-100 transition-all"
          >
            {isSaving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
            {isSaving ? 'Creating...' : 'Create Customer'}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Primary Details */}
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold mb-6 flex items-center gap-2 text-slate-800">
                <Mail size={20} className="text-blue-600" /> Primary Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">First Name</label>
                  <input name="firstName" value={formData.firstName} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-blue-50 outline-none transition-all" placeholder="John" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Last Name</label>
                  <input name="lastName" value={formData.lastName} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-blue-50 outline-none transition-all" placeholder="Doe" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Email Address</label>
                  <input type="email" name="email" value={formData.email} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-blue-50 outline-none transition-all" placeholder="john.doe@example.com" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Phone Number</label>
                  <input name="phone" value={formData.phone} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-blue-50 outline-none transition-all" placeholder="+1 (555) 000-0000" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Company (Optional)</label>
                  <input name="company" value={formData.company} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-blue-50 outline-none transition-all" placeholder="Company Name" />
                </div>
              </div>
            </div>

            {/* Address Info */}
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold mb-6 flex items-center gap-2 text-slate-800">
                <MapPin size={20} className="text-blue-600" /> Shipping Address
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Street Address</label>
                  <input name="address.street" value={formData.address.street} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-blue-50 outline-none transition-all" placeholder="123 Business Way" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">City</label>
                  <input name="address.city" value={formData.address.city} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-blue-50 outline-none transition-all" placeholder="New York" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">State / Province</label>
                  <input name="address.state" value={formData.address.state} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-blue-50 outline-none transition-all" placeholder="NY" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">ZIP / Postal Code</label>
                  <input name="address.zip" value={formData.address.zip} onChange={handleChange} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-blue-50 outline-none transition-all" placeholder="10001" />
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold mb-6 flex items-center gap-2 text-slate-800">
                <Briefcase size={20} className="text-blue-600" /> Customer Type
              </h2>
              <div className="space-y-3">
                {['Individual', 'Business'].map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setFormData({ ...formData, type })}
                    className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${
                      formData.type === type 
                      ? 'border-blue-600 bg-blue-50 text-blue-700' 
                      : 'border-slate-100 bg-slate-50 text-slate-500 hover:border-slate-200'
                    }`}
                  >
                    <div className="font-bold">{type}</div>
                    <div className="text-xs opacity-70">
                      {type === 'Individual' ? 'Standard retail customer' : 'Corporate or wholesale client'}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-blue-600 p-8 rounded-3xl text-white shadow-xl shadow-blue-100">
              <h3 className="font-bold mb-2">Relationship Tip</h3>
              <p className="text-sm text-blue-100 leading-relaxed">
                Collecting the correct email address allows you to send automated invoices and shipment tracking updates later.
              </p>
            </div>
          </div>

        </div>
      </form>
    </div>
  );
};

export default CreateCustomer;