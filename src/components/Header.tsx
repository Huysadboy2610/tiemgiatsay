import { useState } from 'react';
import {
  LogIn,
  LogOut,
  Menu,
  Package,
  Phone,
  ShieldCheck,
  ShoppingBasket,
  UserPlus,
  X,
} from 'lucide-react';
import { SHOP_CONFIG } from '../config/shop';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import { BrandLogo } from './BrandLogo';
import { LanguageToggle } from './LanguageToggle';

export function Header() {
  const { lang, t } = useLanguage();
  const { user, openAuthModal, openPanel, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isVi = lang === 'vi';

  const navItems = [
    { href: '#top', label: t.nav.home },
    { href: '#bang-gia', label: t.nav.pricing },
    { href: '#uoc-tinh-gia', label: t.nav.estimator },
    { href: '#quy-trinh', label: t.nav.process },
    { href: '#hoi-dap', label: t.nav.faq },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-3">
        <BrandLogo />

        {/* Desktop navigation */}
        <nav className="hidden xl:flex items-center gap-5 text-sm font-semibold text-[#0F2942]">
          {navItems.map((item, idx) => (
            <a
              key={item.href}
              href={item.href}
              className={
                idx === 0
                  ? 'text-[#0E86C8] hover:text-[#0B6DA4] transition-colors'
                  : 'text-[#0F2942]/80 hover:text-[#0E86C8] transition-colors'
              }
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <LanguageToggle />

          {/* Auth / Admin Buttons (Desktop) */}
          {!user ? (
            <div className="hidden md:flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-[#0F2942] hover:border-[#0E86C8] hover:text-[#0E86C8] transition-colors cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5 text-[#0E86C8]" />
                <span>{isVi ? 'Đăng nhập' : 'Sign In'}</span>
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('register')}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#EBF6FC] hover:bg-sky-100 text-xs font-bold text-[#0E86C8] transition-colors cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>{isVi ? 'Đăng ký' : 'Sign Up'}</span>
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('admin')}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 bg-[#F8FAFC] hover:bg-[#0F2942] hover:text-white text-xs font-bold text-[#0F2942] transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Admin</span>
              </button>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  openPanel(user.role === 'admin' ? 'admin-dashboard' : 'customer-orders')
                }
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  user.role === 'admin'
                    ? 'bg-[#0F2942] text-white hover:bg-slate-800'
                    : 'bg-[#EBF6FC] text-[#0E86C8] hover:bg-sky-100'
                }`}
              >
                {user.role === 'admin' ? (
                  <ShieldCheck className="w-3.5 h-3.5 text-[#FBBF24]" />
                ) : (
                  <Package className="w-3.5 h-3.5" />
                )}
                <span>
                  {user.role === 'admin'
                    ? isVi
                      ? 'Quản trị Admin'
                      : 'Admin Panel'
                    : user.name}
                </span>
              </button>
              <button
                type="button"
                onClick={logout}
                aria-label={isVi ? 'Đăng xuất' : 'Sign Out'}
                className="p-2 rounded-xl border border-slate-200 text-[#475569] hover:text-rose-600 hover:border-rose-200 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Primary CTA */}
          <a
            href="#dat-lich"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0E86C8] hover:bg-[#0B6DA4] text-white text-xs font-bold shadow-sm transition-colors"
          >
            <span>{t.nav.bookNow}</span>
            <ShoppingBasket className="w-4 h-4" />
          </a>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="xl:hidden p-2 rounded-lg border border-slate-200 text-[#0F2942] hover:bg-slate-50 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-3 shadow-lg">
          <div className="grid grid-cols-2 gap-2">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-lg text-sm font-semibold text-[#0F2942] hover:bg-[#EBF6FC] hover:text-[#0E86C8]"
              >
                {item.label}
              </a>
            ))}
          </div>

          {/* Mobile Auth & Admin actions */}
          <div className="pt-2 border-t border-slate-100 space-y-2">
            {!user ? (
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openAuthModal('login');
                  }}
                  className="py-2 rounded-xl border border-slate-200 text-xs font-bold text-[#0F2942]"
                >
                  {isVi ? 'Đăng nhập' : 'Sign In'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openAuthModal('register');
                  }}
                  className="py-2 rounded-xl bg-[#EBF6FC] text-xs font-bold text-[#0E86C8]"
                >
                  {isVi ? 'Đăng ký' : 'Sign Up'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openAuthModal('admin');
                  }}
                  className="py-2 rounded-xl bg-[#0F2942] text-xs font-bold text-white"
                >
                  Admin
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openPanel(user.role === 'admin' ? 'admin-dashboard' : 'customer-orders');
                  }}
                  className="flex-1 py-2 rounded-xl bg-[#0F2942] text-white text-xs font-bold"
                >
                  {user.role === 'admin'
                    ? isVi
                      ? 'Mở Quản Trị Admin'
                      : 'Open Admin Panel'
                    : isVi
                      ? `Đơn của ${user.name}`
                      : `${user.name}'s Orders`}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    logout();
                  }}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-rose-600"
                >
                  {isVi ? 'Đăng xuất' : 'Sign Out'}
                </button>
              </div>
            )}

            <div className="flex flex-wrap gap-2 pt-1">
              {SHOP_CONFIG.hotlines.map((phone) => (
                <a
                  key={phone}
                  href={`tel:${phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-[#0F2942]"
                >
                  <Phone className="w-3.5 h-3.5 text-[#0E86C8]" />
                  {phone}
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
