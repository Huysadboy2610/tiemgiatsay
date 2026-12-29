import { lazy, Suspense } from 'react';
import { AlertTriangle, ArrowLeft, ShieldCheck } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PricingProvider } from './context/PricingContext';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { InteractiveHub } from './components/InteractiveHub';
import { OrderTrackerSection } from './components/OrderTrackerSection';
import { ServicesPricingSection } from './components/ServicesPricingSection';
import { BusinessPartnerSection } from './components/BusinessPartnerSection';
import { ProcessAreasSection } from './components/ProcessAreasSection';
import { ReviewsFaqSection } from './components/ReviewsFaqSection';
import { Footer } from './components/Footer';
import { FloatingContact } from './components/FloatingContact';
import { AuthModal } from './components/AuthModal';
import { CustomerOrdersModal } from './components/CustomerOrdersModal';
import { isProductionMissingSupabase } from './lib/supabaseClient';

// Code-split Admin Portal so regular customers never download Admin JS
const AdminWorkspace = lazy(() =>
  import('./components/AdminWorkspace').then((m) => ({ default: m.AdminWorkspace })),
);

function AppShell() {
  const { user, activePanel, openPanel } = useAuth();
  const { lang } = useLanguage();
  const missingProdConfig = isProductionMissingSupabase();

  if (user?.role === 'admin' && activePanel === 'admin-dashboard') {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-[#F4F8FB] text-sm font-bold text-[#0F2942]">
            {lang === 'vi' ? 'Đang tải Trang Quản Trị Admin...' : 'Loading Admin Portal...'}
          </div>
        }
      >
        <AdminWorkspace />
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0F2942]">
      {missingProdConfig && (
        <div
          role="alert"
          className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2 text-xs font-semibold flex items-center justify-center gap-2 text-center"
        >
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            {lang === 'vi'
              ? 'Cảnh báo quản trị: Thiếu cấu hình Supabase (VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY). Đăng nhập đã tạm khóa để đảm bảo an toàn.'
              : 'Admin Notice: Supabase environment variables are missing. Authentication is disabled for security.'}
          </span>
        </div>
      )}

      {user?.role === 'admin' && (
        <div className="bg-[#0F2942] text-white px-4 py-2 text-xs font-semibold flex flex-wrap items-center justify-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-sky-200">
            <ShieldCheck className="w-4 h-4 text-[#FBBF24]" />
            {lang === 'vi'
              ? 'Bạn đang xem trước giao diện khách hàng với quyền Admin'
              : 'Previewing customer storefront as Admin'}
          </span>
          <button
            type="button"
            onClick={() => openPanel('admin-dashboard')}
            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#0E86C8] hover:bg-[#0B6DA4] text-white font-bold cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{lang === 'vi' ? 'Quay lại Trang Quản Trị Admin' : 'Back to Admin Portal'}</span>
          </button>
        </div>
      )}
      <Header />
      <main className="flex-1">
        <Hero />
        <InteractiveHub />
        <OrderTrackerSection />
        <ServicesPricingSection />
        <BusinessPartnerSection />
        <ProcessAreasSection />
        <ReviewsFaqSection />
      </main>
      <Footer />
      <FloatingContact />
      <AuthModal />
      <CustomerOrdersModal />
    </div>
  );
}

export function App() {
  return (
    <LanguageProvider>
      <PricingProvider>
        <AuthProvider>
          <AppShell />
        </AuthProvider>
      </PricingProvider>
    </LanguageProvider>
  );
}

export default App;
