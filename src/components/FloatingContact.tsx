import { MessageCircle, Phone, Send } from 'lucide-react';
import { SHOP_CONFIG } from '../config/shop';
import { buildWhatsAppUrl, buildZaloUrl } from '../lib/booking';

export function FloatingContact() {
  const zaloHref = buildZaloUrl(SHOP_CONFIG.zaloPhone);
  const waHref = buildWhatsAppUrl(
    SHOP_CONFIG.whatsappPhone,
    'Hello Tan Nhi Laundry Da Nang! I would like to book a laundry pickup.',
  );

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col gap-2.5">
      <a
        href={zaloHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Nhắn Zalo Giặt Sấy Tấn Nhi"
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#0E86C8] hover:bg-[#0B6DA4] text-white text-xs font-bold shadow-lg shadow-sky-700/25 transition-transform hover:scale-105"
      >
        <MessageCircle className="w-4 h-4" />
        <span>Zalo</span>
      </a>
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp Tan Nhi Laundry"
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#10B981] hover:bg-[#059669] text-white text-xs font-bold shadow-lg shadow-emerald-700/25 transition-transform hover:scale-105"
      >
        <Send className="w-4 h-4" />
        <span>WhatsApp</span>
      </a>
      <a
        href={`tel:${SHOP_CONFIG.zaloPhone}`}
        aria-label="Gọi Hotline 0704 747 167"
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#F59E0B] hover:bg-amber-600 text-white text-xs font-bold shadow-lg shadow-amber-700/25 transition-transform hover:scale-105"
      >
        <Phone className="w-4 h-4" />
        <span>0704 747 167</span>
      </a>
    </div>
  );
}
