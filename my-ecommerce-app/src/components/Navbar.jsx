import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, PlusCircle, ShoppingBag, ChevronDown, 
  LogOut, LogIn, Building2, Users, ClipboardList, PackagePlus 
} from 'lucide-react';

const Navbar = () => {
  const [isInventoryHovered, setIsInventoryHovered] = useState(false);
  const [isOrdersHovered, setIsOrdersHovered] = useState(false); // New state for Orders
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsLoggedIn(!!token);
  }, [location]);

  const handleLogout = () => {
    localStorage.clear(); 
    setIsLoggedIn(false);
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-xl text-white shadow-lg shadow-blue-100">
              <ShoppingBag size={20} />
            </div>
            <span className="text-xl font-black text-slate-900 tracking-tight">Lumina</span>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center gap-2 sm:gap-6">
            
            {isLoggedIn && (
              <>
                {/* Inventory Dropdown */}
                <div 
                  className="relative py-4 group"
                  onMouseEnter={() => setIsInventoryHovered(true)}
                  onMouseLeave={() => setIsInventoryHovered(false)}
                >
                  <Link
                    to="/"
                    className={`flex items-center gap-2 font-bold transition-all px-3 py-2 rounded-xl ${
                      location.pathname === '/' || location.pathname === '/create' 
                        ? 'text-blue-600 bg-blue-50/50' 
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    <LayoutDashboard size={18} />
                    <span className="hidden md:block">Inventory</span>
                    <ChevronDown size={14} className={`transition-transform duration-200 ${isInventoryHovered ? 'rotate-180' : ''}`} />
                  </Link>

                  {isInventoryHovered && (
                    <div className="absolute top-full left-0 w-56 bg-white border border-slate-100 shadow-2xl rounded-2xl p-2 animate-in fade-in slide-in-from-top-2">
                      <Link
                        to="/create"
                        className="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-colors"
                      >
                        <PlusCircle size={16} />
                        Add Product
                      </Link>
                      <Link
                        to="/warehouses"
                        className="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-orange-50 hover:text-orange-600 rounded-xl transition-colors border-t border-slate-50 mt-1"
                      >
                        <Building2 size={16} />
                        Manage Warehouses
                      </Link>
                    </div>
                  )}
                </div>

                {/* Orders Dropdown (NEW) */}
                <div 
                  className="relative py-4 group"
                  onMouseEnter={() => setIsOrdersHovered(true)}
                  onMouseLeave={() => setIsOrdersHovered(false)}
                >
                  <div
                    className={`flex items-center gap-2 font-bold cursor-pointer transition-all px-3 py-2 rounded-xl ${
                      location.pathname.startsWith('/orders') 
                        ? 'text-blue-600 bg-blue-50/50' 
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    <ClipboardList size={18} />
                    <span className="hidden md:block">Orders</span>
                    <ChevronDown size={14} className={`transition-transform duration-200 ${isOrdersHovered ? 'rotate-180' : ''}`} />
                  </div>

                  {isOrdersHovered && (
                    <div className="absolute top-full left-0 w-56 bg-white border border-slate-100 shadow-2xl rounded-2xl p-2 animate-in fade-in slide-in-from-top-2">
                      <Link
                        to="/orders"
                        className="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-colors"
                      >
                        <ClipboardList size={16} />
                        All Orders
                      </Link>
                      <Link
                        to="/orders/create"
                        className="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-green-50 hover:text-green-600 rounded-xl transition-colors border-t border-slate-50 mt-1"
                      >
                        <PackagePlus size={16} />
                        Create New Order
                      </Link>
                    </div>
                  )}
                </div>

                {/* Customers Link */}
                <Link
                  to="/customers"
                  className={`flex items-center gap-2 font-bold transition-all px-3 py-2 rounded-xl ${
                    location.pathname.startsWith('/customers') 
                      ? 'text-blue-600 bg-blue-50/50' 
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <Users size={18} />
                  <span className="hidden md:block">Customers</span>
                </Link>
              </>
            )}

            {/* Auth Button */}
            {isLoggedIn ? (
              <button 
                onClick={handleLogout}
                className="flex items-center gap-2 ml-2 px-4 py-2 rounded-xl text-sm font-bold text-red-500 hover:bg-red-50 transition-all"
              >
                <LogOut size={18} />
                <span className="hidden sm:block">Logout</span>
              </button>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-blue-600 transition-all shadow-lg shadow-slate-200"
              >
                <LogIn size={18} />
                Login
              </Link>
            )}

          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;