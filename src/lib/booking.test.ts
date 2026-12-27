import { describe, it, expect } from 'vitest';
import { formatBookingMessage, buildWhatsAppUrl, buildZaloUrl } from './booking';
import { calculateEstimate } from './pricing';

describe('formatBookingMessage', () => {
  it('formats Vietnamese order message with items, scent, and estimate', () => {
    const estimator = {
      regularKg: 4,
      specialCounts: { blanket: 1, bedsheet: 0, sneakers: 0, 'heavy-jacket': 0 },
    };
    const estimate = calculateEstimate(estimator);
    const msg = formatBookingMessage({
      lang: 'vi',
      form: {
        customerName: 'Nguyễn Minh',
        phone: '0905123456',
        district: 'Quận Hải Châu',
        address: '123 Lê Duẩn',
        pickupSlot: 'Trả đồ nửa ngày (tối thiểu 4 – 6 tiếng)',
      },
      estimator,
      estimate,
      scentId: 'nang-mai',
    });

    expect(msg).toContain('GIẶT SẤY TẤN NHI');
    expect(msg).toContain('Nguyễn Minh');
    expect(msg).toContain('0905123456');
    expect(msg).toContain('Quận Hải Châu');
    expect(msg).toContain('4 kg');
    expect(msg).toContain('Chăn / Mền / Rèm (~2kg) x1');
    expect(msg).toContain('Hương Nắng Mai');
    expect(msg).toContain('75.000đ');
  });

  it('formats English message and falls back gracefully when cart is empty', () => {
    const estimator = {
      regularKg: 0,
      specialCounts: { blanket: 0, bedsheet: 0, sneakers: 0, 'heavy-jacket': 0 },
    };
    const estimate = calculateEstimate(estimator);
    const msg = formatBookingMessage({
      lang: 'en',
      form: {
        customerName: 'Alex',
        phone: '+61400111222',
        district: 'Son Tra / My Khe Beach',
        address: 'Room 502, Sala Danang Beach Hotel',
        pickupSlot: 'Half-day turnaround (min 4 – 6 hours)',
      },
      estimator,
      estimate,
      scentId: 'oai-huong',
    });

    expect(msg).toContain('TAN NHI LAUNDRY & DRY');
    expect(msg).toContain('Alex');
    expect(msg).toContain('Relaxing Lavender');
    expect(msg).toContain('Weigh upon pickup');
    expect(msg).not.toContain('0đ');
  });
});

describe('buildWhatsAppUrl & buildZaloUrl', () => {
  it('encodes Vietnamese diacritics and newlines for WhatsApp URL', () => {
    const url = buildWhatsAppUrl('84704747167', 'Đặt giặt Tấn Nhi\n4kg • 40.000đ');
    expect(url.startsWith('https://wa.me/84704747167?text=')).toBe(true);
    expect(url).toContain(encodeURIComponent('Đặt giặt Tấn Nhi\n4kg • 40.000đ'));
  });

  it('strips spaces from phone number for Zalo URL', () => {
    expect(buildZaloUrl('0704 747 167')).toBe('https://zalo.me/0704747167');
  });
});
