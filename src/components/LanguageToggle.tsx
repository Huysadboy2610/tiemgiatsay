import type { Language } from '../config/shop';
import { useLanguage } from '../i18n/LanguageContext';

const OPTIONS: { id: Language; label: string }[] = [
  { id: 'vi', label: 'VI' },
  { id: 'en', label: 'EN' },
  { id: 'ko', label: 'KR' },
];

export function LanguageToggle() {
  const { lang, setLang } = useLanguage();

  return (
    <div
      className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-bold"
      role="group"
      aria-label="Language switcher"
    >
      {OPTIONS.map((opt) => (
        <button
          key={opt.id}
          type="button"
          onClick={() => setLang(opt.id)}
          className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
            lang === opt.id
              ? 'bg-[#0E86C8] text-white shadow-xs'
              : 'text-[#475569] hover:text-[#0F2942]'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
