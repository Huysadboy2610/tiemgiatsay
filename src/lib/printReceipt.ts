import { SHOP_CONFIG } from '../config/shop';
import type { LaundryOrder } from './orderStore';
import { formatVnd } from './pricing';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Generates clean 80mm thermal / A6 laundry bag receipt HTML for shop printing.
 */
export function buildReceiptHtml(order: LaundryOrder): string {
  const dateLabel = new Date(order.createdAt).toLocaleString('vi-VN');
  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <title>Phiếu Giặt Sấy ${escapeHtml(order.id)}</title>
  <style>
    body { font-family: Arial, sans-serif; width: 300px; margin: 0 auto; padding: 12px; color: #111; font-size: 13px; }
    .center { text-align: center; }
    .bold { font-weight: 700; }
    .code { font-size: 20px; font-weight: 800; letter-spacing: 1px; margin: 6px 0; }
    .line { border-top: 1px dashed #666; margin: 10px 0; }
    .row { display: flex; justify-content: space-between; margin: 4px 0; gap: 8px; }
    .total { font-size: 16px; font-weight: 800; }
    .note { font-size: 11px; color: #444; margin-top: 8px; }
    @media print { body { width: 100%; padding: 0; } }
  </style>
</head>
<body>
  <div class="center">
    <div class="bold" style="font-size:15px;">GIẶT SẤY TẤN NHI — ĐÀ NẴNG</div>
    <div style="font-size:11px;">${escapeHtml(SHOP_CONFIG.address.vi)}</div>
    <div style="font-size:11px;">Hotline: ${SHOP_CONFIG.hotlines.join(' - ')}</div>
    <div class="line"></div>
    <div style="font-size:11px;">PHIẾU NHẬN ĐỒ / TEM KẸP TÚI</div>
    <div class="code">${escapeHtml(order.id)}</div>
    <div style="font-size:11px;">${escapeHtml(dateLabel)}</div>
  </div>
  <div class="line"></div>
  <div class="row"><span>Khách hàng:</span><span class="bold">${escapeHtml(order.customerName)}</span></div>
  <div class="row"><span>SĐT:</span><span class="bold">${escapeHtml(order.phone)}</span></div>
  <div class="row"><span>Địa chỉ:</span><span>${escapeHtml(order.address)}</span></div>
  <div class="row"><span>Hẹn trả:</span><span>${escapeHtml(order.pickupSlot)}</span></div>
  <div class="line"></div>
  <div class="row"><span>Chi tiết:</span><span class="bold">${escapeHtml(order.itemsSummary)}</span></div>
  <div class="row"><span>Mùi xả:</span><span>${escapeHtml(order.scentName)}</span></div>
  <div class="row"><span>Cân nặng:</span><span>~${order.weightKg} kg</span></div>
  <div class="line"></div>
  <div class="row total"><span>TỔNG CỘNG:</span><span>${escapeHtml(formatVnd(order.totalPrice))}</span></div>
  <div class="center note">
    Thanh toán trực tiếp khi nhận đồ sạch.<br/>
    Đảm bảo giặt riêng từng mẻ — Cảm ơn quý khách!
  </div>
  <script>window.onload = () => { window.print(); };</script>
</body>
</html>`;
}

export function printOrderReceipt(order: LaundryOrder): void {
  const popup = window.open('', '_blank', 'width=380,height=600');
  if (!popup) return;
  popup.document.open();
  popup.document.write(buildReceiptHtml(order));
  popup.document.close();
}
