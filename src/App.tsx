import { ArrowLeft, ShieldCheck } from 'lucide-react';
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
import { AdminWorkspace } from './components/AdminWorkspace';
import { CustomerOrdersModal } from './components/CustomerOrdersModal';

function AppShell() {
  const { user, activePanel, openPanel } = useAuth();
  const { lang } = useLanguage();

  // Dedicated full-screen Admin Portal when Admin is signed in & inside dashboard
  if (user?.role === 'admin' && activePanel === 'admin-dashboard') {
    return <AdminWorkspace />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0F2942]">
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
