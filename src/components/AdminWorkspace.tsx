import { useState } from 'react';
import {
  BarChart3,
  ClipboardList,
  ExternalLink,
  KeyRound,
  LayoutDashboard,
  LogOut,
  PlusCircle,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import { LanguageToggle } from './LanguageToggle';
import { AdminOrdersSection } from './admin/AdminOrdersSection';
import { AdminOverviewSection } from './admin/AdminOverviewSection';
import { AdminPricingSection } from './admin/AdminPricingSection';
import { AdminReportsSection } from './admin/AdminReportsSection';
import { AdminSecuritySection } from './admin/AdminSecuritySection';
import { AdminWalkInSection } from './admin/AdminWalkInSection';

type AdminSection = 'overview' | 'orders' | 'walkin' | 'pricing' | 'reports' | 'security';

export function AdminWorkspace() {
  const { user, orders, closePanel, logout } = useAuth();
  const { lang } = useLanguage();
  const [section, setSection] = useState<AdminSection>('overview');

  if (user?.role !== 'admin') return null;

  const isVi = lang === 'vi';
  const activeCount = orders.filter((o) => o.status !== 'completed').length;

  const menuItems: {
    id: AdminSection;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }[] = [
    { id: 'overview', label: isVi ? 'Tổng quan' : 'Overview', icon: LayoutDashboard },
    { id: 'orders', label: isVi ? 'Quản lý đơn hàng' : 'Orders', icon: ClipboardList, badge: activeCount },
    { id: 'walkin', label: isVi ? 'Tạo đơn tại tiệm' : 'Walk-in POS', icon: PlusCircle },
    { id: 'pricing', label: isVi ? 'Chỉnh bảng giá' : 'Live Pricing', icon: Settings },
    { id: 'reports', label: isVi ? 'Báo cáo doanh thu' : 'Revenue Report', icon: BarChart3 },
    { id: 'security', label: isVi ? 'Đổi mật khẩu' : 'Security', icon: KeyRound },
  ];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F4F8FB] text-[#0F2942]">
      {/* Left Sidebar */}
      <aside className="lg:w-64 bg-[#0F2942] text-white flex flex-col shrink-0">
        <div className="px-5 py-5 border-b border-slate-700/70 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#0E86C8] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-[#FBBF24]" />
            </div>
            <div>
              <div className="text-sm font-extrabold tracking-tight">GIẶT SẤY TẤN NHI</div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-[#38BDF8]">
                ADMIN PORTAL
              </div>
            </div>
          </div>
          <div className="lg:hidden flex items-center gap-1.5">
            <button
              type="button"
              onClick={closePanel}
              className="px-2.5 py-1.5 rounded-lg bg-white/10 text-[11px] font-bold"
            >
              {isVi ? 'Trang khách' : 'Storefront'}
            </button>
            <button
              type="button"
              onClick={logout}
              aria-label="Logout"
              className="p-1.5 rounded-lg bg-rose-500/20 text-rose-300"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible flex-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0E86C8] text-white shadow-sm'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-[#F59E0B] text-[#0F2942] text-[10px] font-extrabold">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:block p-4 border-t border-slate-700/70 space-y-2">
          <button
            type="button"
            onClick={closePanel}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-sky-200 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>{isVi ? 'Xem trang khách hàng' : 'View Customer Site'}</span>
          </button>
          <button
            type="button"
            onClick={logout}
            className="w-full px-3.5 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-xs font-bold text-rose-200 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{isVi ? 'Đăng xuất Admin' : 'Sign Out'}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-5 sm:px-8 py-4 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-[#0F2942]">
              {isVi ? 'Quản Trị Đơn Hàng — Giặt Sấy Tấn Nhi' : 'Admin Dashboard — Tan Nhi Laundry'}
            </h1>
            <p className="text-xs text-[#475569]">
              {isVi
                ? `Xin chào Chủ tiệm (${user.phone}) • Bảng điều khiển riêng biệt`
                : `Welcome Shop Owner (${user.phone}) • Dedicated Admin Workspace`}
            </p>
          </div>
          <LanguageToggle />
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-6xl w-full mx-auto space-y-6">
          {section === 'overview' && (
            <AdminOverviewSection onViewAllOrders={() => setSection('orders')} />
          )}
          {section === 'orders' && (
            <AdminOrdersSection onNewWalkIn={() => setSection('walkin')} />
          )}
          {section === 'walkin' && <AdminWalkInSection />}
          {section === 'pricing' && <AdminPricingSection />}
          {section === 'reports' && <AdminReportsSection />}
          {section === 'security' && <AdminSecuritySection />}
        </main>
      </div>
    </div>
  );
}
