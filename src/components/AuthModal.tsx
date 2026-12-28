import { useState, type FormEvent } from 'react';
import { Lock, LogIn, ShieldCheck, UserPlus, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../i18n/LanguageContext';
import type { AuthErrorCode } from '../lib/authStore';

export function AuthModal() {
  const {
    hasAdmin,
    usesSupabaseAuth,
    authModalMode,
    openAuthModal,
    closeAuthModal,
    login,
    register,
    setupAdmin,
    loginAsAdmin,
  } = useAuth();
  const { lang } = useLanguage();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  if (!authModalMode) return null;

  const isVi = lang === 'vi';
  const isAdminSetup = !usesSupabaseAuth && authModalMode === 'admin' && !hasAdmin;

  const mapError = (code?: AuthErrorCode) => {
    switch (code) {
      case 'missing_fields':
        return isVi ? 'Vui lòng điền đầy đủ thông tin.' : 'Please fill in all fields.';
      case 'phone_exists':
        return isVi
          ? 'Email hoặc số điện thoại này đã được đăng ký. Vui lòng đăng nhập.'
          : 'This email or phone is already registered. Please sign in.';
      case 'weak_password':
        return isVi
          ? 'Mật khẩu phải có ít nhất 6 ký tự.'
          : 'Password must be at least 6 characters.';
      case 'password_mismatch':
        return isVi
          ? 'Mật khẩu xác nhận không khớp.'
          : 'Confirmation password does not match.';
      case 'admin_exists':
        return isVi
          ? 'Tài khoản Admin được quản lý bảo mật trên Supabase.'
          : 'Admin accounts are managed securely on Supabase.';
      case 'admin_not_setup':
        return isVi
          ? 'Chưa có tài khoản Admin. Vui lòng thiết lập lần đầu.'
          : 'Admin account not set up yet.';
      default:
        return isVi
          ? 'Thông tin đăng nhập chưa đúng hoặc không có quyền Admin.'
          : 'Invalid credentials or missing Admin privileges.';
    }
  };

  const resetErrorAndSwitch = (nextMode: 'login' | 'register' | 'admin') => {
    setError('');
    setName('');
    setPhone('');
    setEmail('');
    setUsername('');
    setPassword('');
    setConfirmPassword('');
    openAuthModal(nextMode);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (authModalMode === 'register') {
        const res = await register({ name, phone, email, password });
        if (!res.ok) setError(mapError(res.error));
        return;
      }

      if (authModalMode === 'login') {
        const res = await login({ phone, email: usesSupabaseAuth ? email : undefined, password });
        if (!res.ok) setError(mapError(res.error));
        return;
      }

      if (isAdminSetup) {
        const res = await setupAdmin({ username, password, confirmPassword });
        if (!res.ok) setError(mapError(res.error));
        return;
      }

      const res = await loginAsAdmin({ username, password });
      if (!res.ok) setError(mapError(res.error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F2942]/45 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Authentication modal"
    >
      <div className="w-full max-w-md rounded-2xl bg-white border border-sky-100 soft-card-shadow overflow-hidden">
        {/* Top bar */}
        <div className="bg-[#EBF6FC] px-5 py-4 flex items-center justify-between border-b border-sky-100">
          <div>
            <h2 className="text-base font-extrabold text-[#0F2942]">
              {authModalMode === 'register'
                ? isVi
                  ? 'Đăng ký tài khoản khách hàng'
                  : 'Create Customer Account'
                : isAdminSetup
                  ? isVi
                    ? 'Thiết lập tài khoản Admin (Lần đầu)'
                    : 'First-Time Admin Setup'
                  : authModalMode === 'admin'
                    ? isVi
                      ? 'Admin Tấn Nhi — Đăng nhập'
                      : 'Tan Nhi Admin Sign In'
                    : isVi
                      ? 'Đăng nhập khách hàng'
                      : 'Customer Sign In'}
            </h2>
            <p className="text-xs text-[#475569]">
              {isVi ? 'Giặt Sấy Tấn Nhi — Đà Nẵng' : 'Tan Nhi Laundry & Dry — Da Nang'}
            </p>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-[#475569] hover:bg-white/80 hover:text-[#0F2942] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 3 Mode Tabs */}
        <div className="px-5 pt-4">
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#F5FAFD] border border-sky-100 text-xs font-bold">
            <button
              type="button"
              onClick={() => resetErrorAndSwitch('login')}
              className={`py-2 rounded-lg inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                authModalMode === 'login'
                  ? 'bg-[#0E86C8] text-white shadow-xs'
                  : 'text-[#475569] hover:text-[#0F2942]'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{isVi ? 'Đăng nhập' : 'Sign In'}</span>
            </button>
            <button
              type="button"
              onClick={() => resetErrorAndSwitch('register')}
              className={`py-2 rounded-lg inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                authModalMode === 'register'
                  ? 'bg-[#0E86C8] text-white shadow-xs'
                  : 'text-[#475569] hover:text-[#0F2942]'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{isVi ? 'Đăng ký' : 'Sign Up'}</span>
            </button>
            <button
              type="button"
              onClick={() => resetErrorAndSwitch('admin')}
              className={`py-2 rounded-lg inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                authModalMode === 'admin'
                  ? 'bg-[#0F2942] text-white shadow-xs'
                  : 'text-[#475569] hover:text-[#0F2942]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin</span>
            </button>
          </div>
        </div>

        {/* Form body */}
        <form
          key={authModalMode}
          onSubmit={handleSubmit}
          autoComplete="off"
          className="p-5 space-y-3.5"
        >
          {isAdminSetup && (
            <div className="rounded-xl bg-[#EBF6FC] border border-sky-200 p-3 text-xs text-[#0F2942] leading-relaxed">
              {isVi
                ? 'Chưa có tài khoản Admin. Hãy tự đặt tên đăng nhập (hoặc SĐT) và mật khẩu bí mật của riêng bạn.'
                : 'No Admin account exists yet. Create your own private username and password.'}
            </div>
          )}

          {authModalMode === 'register' && (
            <div className="space-y-1">
              <label htmlFor="customer-name" className="text-xs font-bold text-[#0F2942]">
                {isVi ? 'Họ và tên' : 'Full Name'}
              </label>
              <input
                id="customer-name"
                name="customer_name"
                type="text"
                autoComplete="off"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isVi ? 'Ví dụ: Nguyễn Minh' : 'e.g. Alex Morgan'}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0F2942] focus:outline-none focus:border-[#0E86C8] focus:ring-2 focus:ring-sky-100"
              />
            </div>
          )}

          {authModalMode !== 'admin' ? (
            <>
              {usesSupabaseAuth && (
                <div className="space-y-1">
                  <label htmlFor="customer-email" className="text-xs font-bold text-[#0F2942]">
                    Email
                  </label>
                  <input
                    id="customer-email"
                    name="customer_email"
                    type="email"
                    autoComplete="off"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ban@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0F2942] focus:outline-none focus:border-[#0E86C8] focus:ring-2 focus:ring-sky-100"
                  />
                </div>
              )}

              {(!usesSupabaseAuth || authModalMode === 'register') && (
                <div className="space-y-1">
                  <label htmlFor="customer-phone" className="text-xs font-bold text-[#0F2942]">
                    {isVi ? 'Số điện thoại' : 'Phone Number'}
                  </label>
                  <input
                    id="customer-phone"
                    name="customer_phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="off"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0905 123 456"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0F2942] focus:outline-none focus:border-[#0E86C8] focus:ring-2 focus:ring-sky-100"
                  />
                </div>
              )}
            </>
          ) : (
            <div className="space-y-1">
              <label htmlFor="admin-username" className="text-xs font-bold text-[#0F2942]">
                {usesSupabaseAuth
                  ? isVi
                    ? 'Email tài khoản Admin'
                    : 'Admin Email'
                  : isVi
                    ? 'Tên đăng nhập Admin / SĐT chủ tiệm'
                    : 'Admin Username / Shop Phone'}
              </label>
              <input
                id="admin-username"
                name="admin_username"
                type={usesSupabaseAuth ? 'email' : 'text'}
                autoComplete="off"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={
                  usesSupabaseAuth
                    ? 'admin@giatsaytannhi.vn'
                    : isVi
                      ? 'Nhập tên đăng nhập hoặc SĐT'
                      : 'Enter username or phone'
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0F2942] focus:outline-none focus:border-[#0E86C8] focus:ring-2 focus:ring-sky-100"
              />
            </div>
          )}

          <div className="space-y-1">
            <label htmlFor={`${authModalMode}-password`} className="text-xs font-bold text-[#0F2942]">
              {isVi ? 'Mật khẩu' : 'Password'}
            </label>
            <input
              id={`${authModalMode}-password`}
              name={`${authModalMode}_password`}
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={
                isAdminSetup || authModalMode === 'register'
                  ? isVi
                    ? 'Tối thiểu 6 ký tự'
                    : 'At least 6 characters'
                  : '••••••••'
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0F2942] focus:outline-none focus:border-[#0E86C8] focus:ring-2 focus:ring-sky-100"
            />
          </div>

          {isAdminSetup && (
            <div className="space-y-1">
              <label htmlFor="admin-confirm-password" className="text-xs font-bold text-[#0F2942]">
                {isVi ? 'Xác nhận mật khẩu' : 'Confirm Password'}
              </label>
              <input
                id="admin-confirm-password"
                name="admin_confirm_password"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder={isVi ? 'Nhập lại mật khẩu' : 'Re-enter password'}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0F2942] focus:outline-none focus:border-[#0E86C8] focus:ring-2 focus:ring-sky-100"
              />
            </div>
          )}

          {error && (
            <p className="text-xs font-semibold text-rose-600" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className={`w-full py-3 rounded-xl text-sm font-bold text-white shadow-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 ${
              authModalMode === 'admin'
                ? 'bg-[#0F2942] hover:bg-slate-800'
                : 'bg-[#0E86C8] hover:bg-[#0B6DA4]'
            }`}
          >
            <Lock className="w-4 h-4" />
            <span>
              {authModalMode === 'register'
                ? isVi
                  ? 'Tạo tài khoản ngay'
                  : 'Create Account'
                : isAdminSetup
                  ? isVi
                    ? 'Tạo tài khoản Admin & Đăng nhập'
                    : 'Create Admin Account & Sign In'
                  : authModalMode === 'admin'
                    ? isVi
                      ? 'Vào Trang Quản Trị Admin'
                      : 'Open Admin Dashboard'
                    : isVi
                      ? 'Đăng nhập ngay'
                      : 'Sign In'}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
