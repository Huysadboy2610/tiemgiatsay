import { useState, type FormEvent } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../i18n/LanguageContext';

export function AdminSecuritySection() {
  const { updateAdminPassword } = useAuth();
  const { lang } = useLanguage();
  const isVi = lang === 'vi';

  const [curPw, setCurPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [cfmPw, setCfmPw] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const res = await updateAdminPassword({
      currentPassword: curPw,
      newPassword: newPw,
      confirmPassword: cfmPw,
    });
    if (res.ok) {
      setFeedback({
        ok: true,
        msg: isVi ? 'Đổi mật khẩu Admin thành công!' : 'Admin password updated!',
      });
      setCurPw('');
      setNewPw('');
      setCfmPw('');
      return;
    }

    const msg =
      res.error === 'invalid_credentials'
        ? isVi
          ? 'Mật khẩu hiện tại không đúng.'
          : 'Current password is incorrect.'
        : res.error === 'weak_password'
          ? isVi
            ? 'Mật khẩu mới cần ít nhất 6 ký tự.'
            : 'New password must be at least 6 characters.'
          : isVi
            ? 'Mật khẩu xác nhận không khớp.'
            : 'Passwords do not match.';
    setFeedback({ ok: false, msg });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-md rounded-2xl bg-white border border-slate-200 p-6 space-y-3.5 text-xs shadow-xs"
    >
      <h2 className="text-base font-extrabold text-[#0F2942]">
        {isVi ? 'Đổi mật khẩu tài khoản Admin' : 'Change Admin Password'}
      </h2>
      <label className="block space-y-1">
        <span className="font-bold text-[#475569]">
          {isVi ? 'Mật khẩu hiện tại' : 'Current Password'}
        </span>
        <input
          type="password"
          required
          value={curPw}
          onChange={(e) => setCurPw(e.target.value)}
          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#F8FCFF] text-[#0F2942]"
        />
      </label>
      <label className="block space-y-1">
        <span className="font-bold text-[#475569]">
          {isVi ? 'Mật khẩu mới (tối thiểu 6 ký tự)' : 'New Password (min 6 chars)'}
        </span>
        <input
          type="password"
          required
          value={newPw}
          onChange={(e) => setNewPw(e.target.value)}
          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#F8FCFF] text-[#0F2942]"
        />
      </label>
      <label className="block space-y-1">
        <span className="font-bold text-[#475569]">
          {isVi ? 'Nhập lại mật khẩu mới' : 'Confirm New Password'}
        </span>
        <input
          type="password"
          required
          value={cfmPw}
          onChange={(e) => setCfmPw(e.target.value)}
          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-[#F8FCFF] text-[#0F2942]"
        />
      </label>
      {feedback && (
        <p className={`font-bold ${feedback.ok ? 'text-[#059669]' : 'text-rose-600'}`}>
          {feedback.msg}
        </p>
      )}
      <button
        type="submit"
        className="w-full py-2.5 rounded-xl bg-[#0F2942] hover:bg-slate-800 text-white font-bold cursor-pointer"
      >
        {isVi ? 'Cập nhật mật khẩu' : 'Update Password'}
      </button>
    </form>
  );
}
