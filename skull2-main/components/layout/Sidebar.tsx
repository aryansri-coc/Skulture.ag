import { X, User, ChevronRight, LogOut, LogIn, Search } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useCategories } from '@/hooks/useProducts';
import { useRouter } from 'next/navigation';
import { useSettings } from '@/context/SettingsContext';

type SidebarProps = {
  isOpen: boolean;
  onClose: () => void;
};

export const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
  const { user, logout, isAdmin } = useAuth();
  const { data: categories = [] } = useCategories();
  const { appearance, accent, setAppearance, setAccent } = useSettings();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      onClose();
    }
  };

  // Prevent scroll when sidebar is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs z-[100] cursor-pointer"
          />

          {/* Sidebar Drawer Container */}
          <motion.aside
            className="fixed inset-y-0 left-0 w-full max-w-[340px] bg-background text-primary-text shadow-2xl z-[100] flex flex-col"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'tween', duration: 0.3, ease: 'easeInOut' }}
          >
            {/* 1. Header Area (Amazon Style Blue/Slate Profile Banner) */}
            <div className="bg-slate-900 dark:bg-[#151922] text-white px-6 py-5 flex items-center justify-between border-b border-border/10">
              <Link
                href={user ? "/dashboard" : "/auth/login"}
                onClick={onClose}
                className="flex items-center gap-3 hover:text-primary transition-colors cursor-pointer"
              >
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center border border-white/20">
                  {user?.picture ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.picture}
                      alt={user.name}
                      className="w-full h-full rounded-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <User className="w-4.5 h-4.5 text-white" />
                  )}
                </div>
                <span className="font-bold text-base tracking-wide select-none">
                  Hello, {user?.name ? user.name : 'Sign In'}
                </span>
              </Link>
              
              <button
                onClick={onClose}
                className="p-1.5 hover:bg-white/10 rounded-full transition-colors cursor-pointer text-white/80 hover:text-white"
                aria-label="Close sidebar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 2. Scrollable Navigation Content Area */}
            <div className="flex-1 overflow-y-auto py-2 divide-y divide-border/40 text-sm">
              
              {/* MOBILE SEARCH BAR */}
              <div className="px-6 py-4">
                <form onSubmit={handleSearchSubmit} className="flex items-center bg-secondary border border-border focus-within:border-primary/50 rounded-xl overflow-hidden shadow-md">
                  <Search className="w-4.5 h-4.5 text-muted-text ml-4" />
                  <input
                    type="text"
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full py-2 px-3 bg-transparent text-primary-text placeholder-muted-text text-xs focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="mr-1.5 px-3 py-1 bg-primary hover:bg-primary/95 text-white text-[10px] font-bold rounded-lg transition-colors"
                  >
                    Go
                  </button>
                </form>
              </div>

              {/* SECTION: Trending */}
              <div className="py-4">
                <h3 className="px-6 pb-2 text-[11px] font-bold text-muted-text uppercase tracking-wider">
                  Trending
                </h3>
                <div className="flex flex-col">
                  <Link
                    href="/products?filter=bestsellers"
                    onClick={onClose}
                    className="px-6 py-2.5 hover:bg-secondary/60 text-secondary-text hover:text-primary transition-colors font-medium"
                  >
                    Bestsellers
                  </Link>
                  <Link
                    href="/#new-arrivals"
                    onClick={onClose}
                    className="px-6 py-2.5 hover:bg-secondary/60 text-secondary-text hover:text-primary transition-colors font-medium"
                  >
                    New Releases
                  </Link>
                </div>
              </div>


              {/* SECTION: Shop by Category (Dynamic from DB) */}
              <div className="py-4">
                <h3 className="px-6 pb-2 text-[11px] font-bold text-muted-text uppercase tracking-wider">
                  Shop by Category
                </h3>
                <div className="flex flex-col max-h-56 overflow-y-auto">
                  {categories.map((cat: any) => (
                    <Link
                      key={cat.id || cat.slug || cat.name}
                      href={`/products?category=${encodeURIComponent(cat.slug)}`}
                      onClick={onClose}
                      className="px-6 py-2.5 hover:bg-secondary/60 text-secondary-text hover:text-primary transition-colors font-medium flex justify-between items-center"
                    >
                      <span>{cat.name}</span>
                      <ChevronRight className="w-4 h-4 text-muted-text/60" />
                    </Link>
                  ))}
                  {categories.length === 0 && (
                    <span className="px-6 py-2 text-xs text-muted-text italic">No categories loaded.</span>
                  )}
                </div>
              </div>

              {/* SECTION: Workspace (Only when user is logged in) */}
              {user && (
                <div className="py-4">
                  <h3 className="px-6 pb-2 text-[11px] font-bold text-muted-text uppercase tracking-wider">
                    Your Workspace
                  </h3>
                  <div className="flex flex-col">
                    {isAdmin && (
                      <Link
                        href="/admin"
                        onClick={onClose}
                        className="px-6 py-2.5 hover:bg-secondary/60 text-primary hover:text-primary/80 transition-colors font-bold flex items-center gap-2"
                      >
                        <span>🛡️ Admin Panel</span>
                      </Link>
                    )}
                    <Link
                      href="/dashboard"
                      onClick={onClose}
                      className="px-6 py-2.5 hover:bg-secondary/60 text-secondary-text hover:text-primary transition-colors font-medium"
                    >
                      Dashboard
                    </Link>
                    <Link
                      href="/orders"
                      onClick={onClose}
                      className="px-6 py-2.5 hover:bg-secondary/60 text-secondary-text hover:text-primary transition-colors font-medium"
                    >
                      My Orders
                    </Link>
                    <Link
                      href="/custom-requests"
                      onClick={onClose}
                      className="px-6 py-2.5 hover:bg-secondary/60 text-secondary-text hover:text-primary transition-colors font-medium"
                    >
                      Custom Projects
                    </Link>
                    <Link
                      href="/wishlist"
                      onClick={onClose}
                      className="px-6 py-2.5 hover:bg-secondary/60 text-secondary-text hover:text-primary transition-colors font-medium"
                    >
                      Wishlist
                    </Link>
                    <div className="px-6 py-2.5 text-secondary-text font-medium flex justify-between items-center select-none">
                      <span>Loyalty Stamps</span>
                      <span className="text-xs bg-yellow-500/20 text-yellow-600 dark:text-yellow-400 px-1.5 py-0.5 rounded font-black">
                        {user.loyaltyStamps || 0}/8
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION: Programs & Features */}
              <div className="py-4">
                <h3 className="px-6 pb-2 text-[11px] font-bold text-muted-text uppercase tracking-wider">
                  Programs & Features
                </h3>
                <div className="flex flex-col">
                  <Link
                    href="/custom-request"
                    onClick={onClose}
                    className="px-6 py-2.5 hover:bg-secondary/60 text-secondary-text hover:text-primary transition-colors font-medium"
                  >
                    Custom Order
                  </Link>
                  <Link
                    href="/#creations"
                    onClick={onClose}
                    className="px-6 py-2.5 hover:bg-secondary/60 text-secondary-text hover:text-primary transition-colors font-medium"
                  >
                    Creations
                  </Link>
                  <Link
                    href="/faq"
                    onClick={onClose}
                    className="px-6 py-2.5 hover:bg-secondary/60 text-secondary-text hover:text-primary transition-colors font-medium"
                  >
                    FAQ
                  </Link>
                </div>
              </div>

              {/* SECTION: Help & Settings */}
              <div className="py-4">
                <h3 className="px-6 pb-2 text-[11px] font-bold text-muted-text uppercase tracking-wider">
                  Help & Settings
                </h3>
                <div className="flex flex-col">
                  <Link
                    href="/account"
                    onClick={onClose}
                    className="px-6 py-2.5 hover:bg-secondary/60 text-secondary-text hover:text-primary transition-colors font-medium"
                  >
                    Your Account
                  </Link>
                  <Link
                    href="/contact"
                    onClick={onClose}
                    className="px-6 py-2.5 hover:bg-secondary/60 text-secondary-text hover:text-primary transition-colors font-medium"
                  >
                    Customer Service
                  </Link>
                  
                  {user ? (
                    <button
                      onClick={() => {
                        onClose();
                        logout();
                      }}
                      className="px-6 py-2.5 w-full text-left hover:bg-secondary/60 text-red-500 transition-colors font-medium flex items-center gap-2 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  ) : (
                    <Link
                      href="/auth/login"
                      onClick={onClose}
                      className="px-6 py-2.5 hover:bg-secondary/60 text-secondary-text hover:text-primary transition-colors font-medium flex items-center gap-2"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>Sign In</span>
                    </Link>
                  )}
                </div>
              </div>

              {/* SECTION: Theme & Accent */}
              <div className="py-4 px-6 space-y-3.5 border-t border-border/40">
                <h3 className="text-[11px] font-bold text-muted-text uppercase tracking-wider pb-1">
                  Theme & Accent
                </h3>
                
                <div className="space-y-2">
                  <div className="text-[10px] font-bold text-secondary-text uppercase tracking-wider">Theme</div>
                  <div className="flex gap-1.5">
                    {(['light', 'dark', 'system'] as const).map((mode) => (
                      <button
                        key={mode}
                        onClick={() => setAppearance(mode)}
                        className={`flex-1 py-1.5 rounded text-[10px] font-black uppercase tracking-wider transition-all select-none cursor-pointer ${
                          appearance === mode
                            ? 'bg-primary text-white shadow-sm font-bold'
                            : 'bg-secondary text-secondary-text hover:bg-border/40 font-medium'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-[10px] font-bold text-secondary-text uppercase tracking-wider">Accent</div>
                  <div className="flex gap-2">
                    {(['teal', 'red', 'blue', 'purple'] as const).map((color) => {
                      const colors = {
                        teal: 'bg-[#14B8A6]',
                        red: 'bg-[#DC2626]',
                        blue: 'bg-[#3B82F6]',
                        purple: 'bg-[#8B5CF6]',
                      }
                      return (
                        <button
                          key={color}
                          onClick={() => setAccent(color)}
                          className={`w-5 h-5 rounded-full ${colors[color]} cursor-pointer flex items-center justify-center transition-all ${
                            accent === color
                              ? 'ring-2 ring-primary-text ring-offset-2 ring-offset-background scale-110'
                              : 'hover:scale-105 opacity-80 hover:opacity-100'
                          }`}
                          title={color}
                        >
                          {accent === color && (
                            <span className="block w-1.5 h-1.5 rounded-full bg-white" />
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>

            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
