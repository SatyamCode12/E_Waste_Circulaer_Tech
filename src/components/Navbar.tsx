import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ShoppingCart,
  Heart,
  Bell,
  Menu,
  X,
  User,
  LayoutDashboard,
  Building2,
  LogOut,
  Shield,
  ChevronDown,
  Cpu,
  FlaskConical,
  Recycle,
  RefreshCw,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatDateTimeIN } from '../utils/format';

export const Navbar: React.FC = () => {
  const { state, currentUser, loginAsUser, logout, markNotificationRead, markAllNotificationsRead } = useStore();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [roleOpen, setRoleOpen] = useState(false);

  const cartCount = state.cart.reduce((sum, i) => sum + i.quantity, 0);
  const wishCount = state.wishlist.length;

  const visibleNotifs = state.notifications.filter((n) => {
    if (!currentUser) return false;
    if (currentUser.role === 'admin') return n.recipientRole === 'admin' || n.recipientRole === 'all';
    if (n.recipientUserId) return n.recipientUserId === currentUser.id;
    return n.recipientRole === currentUser.role || n.recipientRole === 'all';
  });
  const unreadCount = visibleNotifs.filter((n) => !n.read).length;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/catalog?q=${encodeURIComponent(q)}` : '/catalog');
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur no-print">
      {/* Demo Mode Top Ribbon */}
      {state.settings.showDemoBanner && (
        <div className="bg-navy-950 text-slate-200">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-[11px]">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-2 w-2 rounded-full bg-tealaccent-500" />
              <span>
                <strong className="text-white">LIVE DEMO MODE</strong> — Gujarat Circular-Economy Electronics Marketplace. All pricing, inventory &amp; payments are simulated.
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden text-slate-400 md:inline">Quick Switch Role:</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => { loginAsUser('usr-cust-1'); navigate('/account'); }}
                  className={`rounded px-2 py-0.5 font-medium transition ${
                    currentUser?.role === 'customer' ? 'bg-electric-500 text-white' : 'bg-white/10 text-slate-200 hover:bg-white/20'
                  }`}
                >
                  Student
                </button>
                <button
                  onClick={() => { loginAsUser('usr-sup-1'); navigate('/supplier'); }}
                  className={`rounded px-2 py-0.5 font-medium transition ${
                    currentUser?.role === 'supplier' ? 'bg-tealaccent-600 text-white' : 'bg-white/10 text-slate-200 hover:bg-white/20'
                  }`}
                >
                  Supplier
                </button>
                <button
                  onClick={() => { loginAsUser('usr-admin-1'); navigate('/admin'); }}
                  className={`rounded px-2 py-0.5 font-medium transition ${
                    currentUser?.role === 'admin' ? 'bg-amber-500 text-navy-950' : 'bg-white/10 text-slate-200 hover:bg-white/20'
                  }`}
                >
                  Admin
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Nav Bar */}
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
        {/* Brand */}
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-900 text-white shadow-sm">
            <RefreshCw className="h-5 w-5 text-tealaccent-500" />
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-1 text-lg font-extrabold tracking-tight text-navy-900">
              Circular<span className="text-electric-500">Tech</span>
            </div>
            <p className="text-[10px] font-medium uppercase tracking-widest text-slate-500">
              Gujarat • India
            </p>
          </div>
        </Link>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="hidden flex-1 md:flex">
          <div className="relative flex w-full max-w-xl">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search chips, lab equipment, components and more..."
              className="w-full rounded-l-md border border-slate-300 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 focus:border-electric-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-electric-500/20"
            />
            <button
              type="submit"
              className="rounded-r-md bg-navy-900 px-4 text-sm font-semibold text-white transition hover:bg-navy-800"
            >
              Search
            </button>
          </div>
        </form>

        {/* Right Controls */}
        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <Link
            to="/sell"
            className="hidden items-center gap-1.5 rounded-md border border-tealaccent-200 bg-tealaccent-50 px-3 py-2 text-xs font-semibold text-tealaccent-700 transition hover:bg-tealaccent-100 lg:inline-flex"
          >
            <Building2 className="h-3.5 w-3.5" />
            Sell to Us
          </Link>

          <Link
            to="/account?tab=wishlist"
            className="relative rounded-md p-2 text-slate-600 transition hover:bg-slate-100 hover:text-navy-900"
            title="Wishlist"
          >
            <Heart className="h-5 w-5" />
            {wishCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {wishCount}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            className="relative rounded-md p-2 text-slate-600 transition hover:bg-slate-100 hover:text-navy-900"
            title="Cart"
          >
            <ShoppingCart className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-electric-500 px-1 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Notifications */}
          {currentUser && (
            <div className="relative">
              <button
                onClick={() => { setNotifOpen((v) => !v); setRoleOpen(false); }}
                className="relative rounded-md p-2 text-slate-600 transition hover:bg-slate-100 hover:text-navy-900"
                title="Notifications"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5">
                    <span className="text-xs font-bold uppercase tracking-wide text-navy-900">Notifications</span>
                    <button onClick={markAllNotificationsRead} className="text-[11px] font-semibold text-electric-600 hover:underline">
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {visibleNotifs.length === 0 ? (
                      <p className="p-4 text-center text-xs text-slate-500">No notifications yet.</p>
                    ) : (
                      visibleNotifs.slice(0, 8).map((n) => (
                        <button
                          key={n.id}
                          onClick={() => {
                            markNotificationRead(n.id);
                            setNotifOpen(false);
                            if (n.link) navigate(n.link);
                          }}
                          className={`block w-full px-4 py-3 text-left transition hover:bg-slate-50 ${!n.read ? 'bg-blue-50/40' : ''}`}
                        >
                          <p className="text-xs font-semibold text-navy-900">{n.title}</p>
                          <p className="mt-0.5 text-xs text-slate-600">{n.message}</p>
                          <p className="mt-1 text-[10px] text-slate-400">{formatDateTimeIN(n.createdAt)}</p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Account Menu */}
          {currentUser ? (
            <div className="relative">
              <button
                onClick={() => { setRoleOpen((v) => !v); setNotifOpen(false); }}
                className="flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-left transition hover:bg-slate-100"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-white">
                  {currentUser.name.charAt(0)}
                </div>
                <div className="hidden leading-tight sm:block">
                  <p className="text-xs font-semibold text-navy-900">{currentUser.name.split(' ')[0]}</p>
                  <p className="text-[10px] font-medium uppercase text-electric-600">{currentUser.role}</p>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>
              {roleOpen && (
                <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl">
                  <div className="border-b border-slate-100 bg-slate-50 px-3.5 py-2.5">
                    <p className="text-xs font-bold text-navy-900 truncate">{currentUser.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">{currentUser.email}</p>
                  </div>
                  <div className="p-1.5">
                    {currentUser.role === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setRoleOpen(false)}
                        className="flex items-center gap-2 rounded px-3 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-100"
                      >
                        <LayoutDashboard className="h-4 w-4 text-electric-500" /> Admin Dashboard
                      </Link>
                    )}
                    {currentUser.role === 'supplier' && (
                      <Link
                        to="/supplier"
                        onClick={() => setRoleOpen(false)}
                        className="flex items-center gap-2 rounded px-3 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-100"
                      >
                        <Building2 className="h-4 w-4 text-tealaccent-600" /> Supplier Portal
                      </Link>
                    )}
                    <Link
                      to="/account"
                      onClick={() => setRoleOpen(false)}
                      className="flex items-center gap-2 rounded px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      <User className="h-4 w-4" /> My Account
                    </Link>
                    <Link
                      to="/login"
                      onClick={() => setRoleOpen(false)}
                      className="flex items-center gap-2 rounded px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      <Shield className="h-4 w-4" /> Switch Demo Account
                    </Link>
                    <button
                      onClick={() => { logout(); setRoleOpen(false); navigate('/'); }}
                      className="flex w-full items-center gap-2 rounded px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" /> Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn-primary py-2 px-3.5 text-xs">
              Demo Login
            </Link>
          )}

          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-md p-2 text-slate-600 md:hidden"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Category Sub-nav */}
      <div className="hidden border-t border-slate-100 bg-slate-50/70 md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 text-xs font-medium text-slate-600">
          <div className="flex items-center gap-5">
            <Link to="/catalog" className="hover:text-navy-900 font-semibold text-navy-800">
              All Equipment
            </Link>
            <Link
              to="/catalog?category=Semiconductor+Components"
              className="flex items-center gap-1 hover:text-electric-600"
            >
              <Cpu className="h-3.5 w-3.5 text-electric-500" /> Semiconductors
            </Link>
            <Link
              to="/catalog?category=Laboratory+%26+Scientific+Equipment"
              className="flex items-center gap-1 hover:text-electric-600"
            >
              <FlaskConical className="h-3.5 w-3.5 text-navy-700" /> Lab Equipment
            </Link>
            <Link
              to="/catalog?category=Reusable+E-waste+%26+Electronics"
              className="flex items-center gap-1 hover:text-tealaccent-700"
            >
              <Recycle className="h-3.5 w-3.5 text-tealaccent-600" /> Reusable E-Waste
            </Link>
            <Link to="/catalog?mode=rent" className="hover:text-electric-600">
              Rent Equipment
            </Link>
            <Link to="/sell" className="hover:text-tealaccent-700">
              Company Acquisition Portal
            </Link>
          </div>
          <div className="flex items-center gap-4">
            {currentUser?.role === 'admin' && (
              <Link to="/admin" className="font-semibold text-electric-600 hover:underline">
                Admin Dashboard →
              </Link>
            )}
            {currentUser?.role === 'supplier' && (
              <Link to="/supplier" className="font-semibold text-tealaccent-700 hover:underline">
                Supplier Portal →
              </Link>
            )}
            <span className="text-[11px] text-slate-400">Sanand GIDC Hub, Ahmedabad</span>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white p-4 md:hidden space-y-3">
          <form onSubmit={handleSearch} className="flex">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search equipment..."
              className="input rounded-r-none"
            />
            <button type="submit" className="btn-navy rounded-l-none">Go</button>
          </form>
          <div className="flex flex-col gap-1 text-sm">
            <Link to="/catalog" onClick={() => setMobileOpen(false)} className="rounded px-3 py-2 font-medium hover:bg-slate-50">All Equipment</Link>
            <Link to="/catalog?category=Semiconductor+Components" onClick={() => setMobileOpen(false)} className="rounded px-3 py-2 hover:bg-slate-50">Semiconductors</Link>
            <Link to="/catalog?category=Laboratory+%26+Scientific+Equipment" onClick={() => setMobileOpen(false)} className="rounded px-3 py-2 hover:bg-slate-50">Lab Equipment</Link>
            <Link to="/catalog?category=Reusable+E-waste+%26+Electronics" onClick={() => setMobileOpen(false)} className="rounded px-3 py-2 hover:bg-slate-50">Reusable E-Waste</Link>
            <Link to="/sell" onClick={() => setMobileOpen(false)} className="rounded px-3 py-2 font-semibold text-tealaccent-700 hover:bg-tealaccent-50">Sell Equipment to Us</Link>
            <Link to="/login" onClick={() => setMobileOpen(false)} className="rounded px-3 py-2 hover:bg-slate-50">Switch Role / Login</Link>
          </div>
        </div>
      )}
    </header>
  );
};
