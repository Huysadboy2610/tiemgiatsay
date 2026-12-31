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

  it('formats Korean (ko) booking message with Korean labels and scent', () => {
    const estimator = {
      regularKg: 5,
      specialCounts: { blanket: 0, bedsheet: 0, sneakers: 1, 'heavy-jacket': 0 },
    };
    const estimate = calculateEstimate(estimator);
    const msg = formatBookingMessage({
      lang: 'ko',
      form: {
        customerName: '김민수',
        phone: '010-1234-5678',
        district: '선짜 / 미케비치',
        address: '미케비치 호텔 802호',
        pickupSlot: '반나절 완료 (최소 4~6시간 소요)',
        note: '프런트에 맡겨두었습니다',
      },
      estimator,
      estimate,
      scentId: 'nhay-cam',
    });

    expect(msg).toContain('탄니 세탁소');
    expect(msg).toContain('김민수');
    expect(msg).toContain('무향 / 아기용');
    expect(msg).toContain('운동화 세탁 x1');
    expect(msg).toContain('80.000đ');
    expect(msg).toContain('프런트에 맡겨두었습니다');
  });

  it('includes pickupDate, pickupTimeWindow, and customer note in Vietnamese booking message', () => {
    const estimator = {
      regularKg: 3,
      specialCounts: { blanket: 0, bedsheet: 0, sneakers: 0, 'heavy-jacket': 0 },
    };
    const msg = formatBookingMessage({
      lang: 'vi',
      form: {
        customerName: 'Lan',
        phone: '0905000111',
        district: 'Quận Thanh Khê',
        address: '25 Nhơn Hòa 12',
        pickupDate: '2027-01-05',
        pickupTimeWindow: 'Sáng (07:30 – 11:30)',
        pickupSlot: 'Trả đồ trong 1 ngày',
        note: 'Áo trắng giặt riêng',
      },
      estimator,
      estimate: calculateEstimate(estimator),
      scentId: 'hoa-co',
    });

    expect(msg).toContain('Lịch nhận đồ: Ngày 2027-01-05 • Sáng (07:30 – 11:30)');
    expect(msg).toContain('Ghi chú: Áo trắng giặt riêng');
    expect(msg).toContain('Hương Hoa Cỏ');
  });

  it('uses live admin custom pricingSettings for special items inside booking message', () => {
    const customPricing = {
      minFlatKg: 3,
      minFlatPrice: 30_000,
      perKgPrice: 10_000,
      freeshipKg: 5,
      freeshipAmount: 100_000,
      specialPrices: {
        blanket: 55_000,
        bedsheet: 25_000,
        sneakers: 30_000,
        'heavy-jacket': 25_000,
      },
    };
    const estimator = {
      regularKg: 0,
      specialCounts: { blanket: 1, bedsheet: 0, sneakers: 0, 'heavy-jacket': 0 },
    };
    const estimate = calculateEstimate(estimator, customPricing);
    const msg = formatBookingMessage({
      lang: 'vi',
      form: {
        customerName: 'Huy',
        phone: '0905123456',
        district: 'Thanh Khê',
        address: '25 Nhơn Hòa 12',
        pickupSlot: '1 ngày',
      },
      estimator,
      estimate,
      scentId: 'nang-mai',
      pricingSettings: customPricing,
    });

    expect(msg).toContain('55.000đ');
    expect(msg).not.toContain('35.000đ');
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
