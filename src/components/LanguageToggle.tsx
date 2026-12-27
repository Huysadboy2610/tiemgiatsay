import { useLanguage } from '../i18n/LanguageContext';

export function LanguageToggle() {
  const { lang, setLang } = useLanguage();

  return (
    <div
      className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-bold"
      role="group"
      aria-label="Language switcher"
    >
      <button
        type="button"
        onClick={() => setLang('vi')}
        className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
          lang === 'vi'
            ? 'bg-[#0E86C8] text-white shadow-xs'
            : 'text-[#475569] hover:text-[#0F2942]'
        }`}
      >
        VI
      </button>
      <button
        type="button"
        onClick={() => setLang('en')}
        className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
          lang === 'en'
            ? 'bg-[#0E86C8] text-white shadow-xs'
            : 'text-[#475569] hover:text-[#0F2942]'
        }`}
      >
        EN
      </button>
    </div>
  );
}
