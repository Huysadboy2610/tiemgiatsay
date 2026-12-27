export type Language = 'vi' | 'en';

export type ScentId = 'nang-mai' | 'oai-huong' | 'hoa-co' | 'nhay-cam';

export type SpecialItemId = 'blanket' | 'bedsheet' | 'sneakers' | 'heavy-jacket';

export interface ScentOption {
  id: ScentId;
  name: Record<Language, string>;
  subtitle: Record<Language, string>;
}

export interface SpecialItem {
  id: SpecialItemId;
  name: Record<Language, string>;
  unitLabel: Record<Language, string>;
  priceVnd: number;
  weightKg: number;
}

export interface DistrictOption {
  id: string;
  name: Record<Language, string>;
}

export const SHOP_CONFIG = {
  brandName: {
    vi: 'GIẶT SẤY TẤN NHI',
    en: 'TAN NHI LAUNDRY & DRY',
  },
  slogan: {
    vi: 'Giá Cả Hợp Lý – Phục Vụ Tận Tình',
    en: 'Fair Prices – Dedicated Care',
  },
  hotlines: ['0704 747 167', '0905 704 585'] as const,
  zaloPhone: '0704747167',
  zaloPhoneSecondary: '0905704585',
  whatsappPhone: '84704747167',
  businessHours: {
    openHour: 7,
    closeHour: 23,
  },
  openHours: {
    vi: '07:00 – 23:00 (Tất cả các ngày trong tuần)',
    en: '07:00 – 23:00 (Open Daily)',
  },
  address: {
    vi: '25 Nhơn Hòa 12, Phường An Khê, Đà Nẵng',
    en: '25 Nhon Hoa 12, An Khe Ward, Da Nang',
  },
  mapsQueryUrl:
    'https://www.google.com/maps/search/?api=1&query=25+Nhon+Hoa+12+Phuong+An+Khe+Da+Nang',
  heavyOrderThresholdKg: 10,
  pricingRules: {
    minFlatKg: 3,
    minFlatPrice: 30_000,
    perKgPrice: 10_000,
    minRangeVnd: 10_000,
    maxRangeVnd: 100_000,
    freeshipKg: 5,
    freeshipAmount: 100_000,
  },
  scents: [
    {
      id: 'nang-mai',
      name: { vi: 'Hương Nắng Mai', en: 'Morning Sun' },
      subtitle: { vi: 'Nắng sớm, tươi mát', en: 'Fresh & sunny breeze' },
    },
    {
      id: 'oai-huong',
      name: { vi: 'Oải Hương Thư Giãn', en: 'Relaxing Lavender' },
      subtitle: { vi: 'Hương dịu, thư thái', en: 'Soft & calming aroma' },
    },
    {
      id: 'hoa-co',
      name: { vi: 'Hương Hoa Cỏ', en: 'Botanical Bloom' },
      subtitle: { vi: 'Tự nhiên, thanh khiết', en: 'Pure & natural floral' },
    },
    {
      id: 'nhay-cam',
      name: { vi: 'Nhạy Cảm / Cho Bé', en: 'Sensitive / Baby' },
      subtitle: { vi: 'Không mùi, dịu lành', en: 'Unscented & gentle' },
    },
  ] as readonly ScentOption[],
  specialItems: [
    {
      id: 'blanket',
      name: { vi: 'Chăn / Mền / Rèm (~2kg)', en: 'Blanket / Curtain (~2kg)' },
      unitLabel: { vi: 'cái', en: 'pc' },
      priceVnd: 35_000,
      weightKg: 2.0,
    },
    {
      id: 'bedsheet',
      name: { vi: 'Ruột gối / Ga gối', en: 'Pillow / Bedsheet' },
      unitLabel: { vi: 'cái', en: 'pc' },
      priceVnd: 25_000,
      weightKg: 1.0,
    },
    {
      id: 'sneakers',
      name: { vi: 'Giày thể thao', en: 'Sneakers / Shoes' },
      unitLabel: { vi: 'đôi', en: 'pair' },
      priceVnd: 30_000,
      weightKg: 0.7,
    },
    {
      id: 'heavy-jacket',
      name: { vi: 'Áo ấm / Áo phao', en: 'Winter / Puffer Jacket' },
      unitLabel: { vi: 'cái', en: 'pc' },
      priceVnd: 25_000,
      weightKg: 1.0,
    },
  ] as readonly SpecialItem[],
  fullPriceCatalog: [
    // Group 1: By weight
    {
      id: 'regular',
      category: 'weight' as const,
      name: { vi: 'Giặt sấy quần áo thường', en: 'Regular Wash & Dry' },
      note: { vi: '≤ 3kg đồng giá 30k • > 3kg: 10k/kg', en: '≤ 3kg flat 30k • > 3kg: 10k/kg' },
      priceText: { vi: '10k / kg', en: '10k / kg' },
      popular: true,
    },
    {
      id: 'towel-spa-gym',
      category: 'weight' as const,
      name: { vi: 'Khăn tắm, Spa, Gym', en: 'Towels, Spa & Gym Linen' },
      note: { vi: 'Nhận hợp đồng khách sạn, spa, phòng tập', en: 'Great for hotels, spas & gyms' },
      priceText: { vi: '12 – 15k / kg', en: '12 – 15k / kg' },
    },
    {
      id: 'bedding-curtain',
      category: 'weight' as const,
      name: { vi: 'Rèm, Chăn, Ga, Gối', en: 'Curtains, Blankets & Bedding' },
      note: { vi: 'Giặt diệt khuẩn, sấy bông mềm thơm lâu', en: 'Sanitized wash & fluffy dry' },
      priceText: { vi: '15 – 20k / kg', en: '15 – 20k / kg' },
      popular: true,
    },
    {
      id: 'curtain-home',
      category: 'weight' as const,
      name: { vi: 'Rèm cửa tháo lắp tại nhà', en: 'Curtain Wash + Home Uninstall/Install' },
      note: { vi: 'Thợ đến tháo rèm, giặt sạch & lắp lại tận nơi', en: 'Full removal, wash & re-hanging at home' },
      priceText: { vi: '35k / kg', en: '35k / kg' },
    },
    // Group 2: Coats & Formalwear
    {
      id: 'puffer-coat',
      category: 'coats' as const,
      name: { vi: 'Áo ấm, Áo phao', en: 'Winter Coat / Puffer Jacket' },
      note: { vi: 'Giữ phom bông, không vón cục', en: 'Keeps fluff & shape intact' },
      priceText: { vi: '20 – 30k / cái', en: '20 – 30k / pc' },
    },
    {
      id: 'wool-coat',
      category: 'coats' as const,
      name: { vi: 'Áo dạ', en: 'Wool Coat' },
      note: { vi: 'Giặt dưỡng sợi vải mềm mịn', en: 'Gentle wool fabric care' },
      priceText: { vi: '40 – 60k / cái', en: '40 – 60k / pc' },
    },
    {
      id: 'vest-jacket',
      category: 'coats' as const,
      name: { vi: 'Áo Vest', en: 'Suit Jacket / Blazer' },
      note: { vi: 'Giặt hấp giữ chuẩn form vai', en: 'Structured shoulder-safe clean' },
      priceText: { vi: '60k / cái', en: '60k / pc' },
    },
    {
      id: 'vest-suit',
      category: 'coats' as const,
      name: { vi: 'Bộ Vest (Áo + Quần)', en: 'Full Suit Set (Jacket + Pants)' },
      note: { vi: 'Trọn bộ công sở / dự tiệc', en: 'Complete formal suit care' },
      priceText: { vi: '80k / bộ', en: '80k / set' },
    },
    {
      id: 'leather-jacket',
      category: 'coats' as const,
      name: { vi: 'Áo da cao cấp', en: 'Leather Jacket' },
      note: { vi: 'Vệ sinh & dưỡng bề mặt da', en: 'Specialized leather cleaning' },
      priceText: { vi: '100k / cái', en: '100k / pc' },
    },
    // Group 3: Special care & items
    {
      id: 'ironing',
      category: 'special' as const,
      name: { vi: 'Ủi quần áo', en: 'Clothes Ironing / Pressing' },
      note: { vi: 'Ủi phẳng phiu áo sơ mi, quần tây', en: 'Crisp steam pressing' },
      priceText: { vi: '5k / cái', en: '5k / pc' },
      popular: true,
    },
    {
      id: 'plush-toy',
      category: 'special' as const,
      name: { vi: 'Gấu bông', en: 'Plush Toys / Stuffed Animals' },
      note: { vi: 'Sạch bụi mịn, an toàn cho bé', en: 'Dust-free & baby-safe wash' },
      priceText: { vi: '10 – 30k / con', en: '10 – 30k / pc' },
    },
    {
      id: 'pillow-core',
      category: 'special' as const,
      name: { vi: 'Ruột gối', en: 'Pillow Core' },
      note: { vi: 'Khử mùi mồ hôi, sấy khô tơi', en: 'Odor removal & deep dry' },
      priceText: { vi: '20 – 30k / cái', en: '20 – 30k / pc' },
    },
    {
      id: 'sneakers-clean',
      category: 'special' as const,
      name: { vi: 'Giày thể thao', en: 'Sneaker Cleaning' },
      note: { vi: 'Chà sạch đế & thân giày, sấy khử mùi', en: 'Deep clean & deodorizing dry' },
      priceText: { vi: '25 – 30k / đôi', en: '25 – 30k / pair' },
      popular: true,
    },
    {
      id: 'mold-removal',
      category: 'special' as const,
      name: { vi: 'Xử lý mốc chuyên sâu', en: 'Mold & Mildew Removal' },
      note: { vi: 'Tẩy đốm mốc ngày mưa Đà Nẵng', en: 'Removes stubborn damp-season mold' },
      priceText: { vi: '35 – 50k / cái', en: '35 – 50k / pc' },
    },
  ] as const,
  districts: [
    { id: 'hai-chau', name: { vi: 'Quận Hải Châu', en: 'Hai Chau District (City Center)' } },
    { id: 'son-tra', name: { vi: 'Quận Sơn Trà / Biển Mỹ Khê', en: 'Son Tra / My Khe Beach' } },
    { id: 'ngu-hanh-son', name: { vi: 'Quận Ngũ Hành Sơn', en: 'Ngu Hanh Son (An Thuong)' } },
    { id: 'thanh-khe', name: { vi: 'Quận Thanh Khê', en: 'Thanh Khe District' } },
    { id: 'cam-le', name: { vi: 'Quận Cẩm Lệ', en: 'Cam Le District' } },
    { id: 'lien-chieu', name: { vi: 'Quận Liên Chiểu', en: 'Lien Chieu District' } },
  ] as readonly DistrictOption[],
  pickupSlots: [
    {
      id: 'half-day',
      label: {
        vi: 'Trả đồ nửa ngày (tối thiểu 4 – 6 tiếng)',
        en: 'Half-day turnaround (min 4 – 6 hours)',
      },
    },
    {
      id: 'one-day',
      label: {
        vi: 'Trả đồ trong 1 ngày (24 giờ)',
        en: '1-day turnaround (24 hours)',
      },
    },
    {
      id: 'more-than-one-day',
      label: {
        vi: 'Hơn 1 ngày (2 ngày / Theo hẹn)',
        en: 'More than 1 day (2 days / Flexible)',
      },
    },
  ] as const,
} as const;
