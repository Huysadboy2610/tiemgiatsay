export type Language = 'vi' | 'en' | 'ko';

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
    ko: '탄니 세탁소 (다낭)',
  },
  slogan: {
    vi: 'Giá Cả Hợp Lý – Phục Vụ Tận Tình',
    en: 'Fair Prices – Dedicated Care',
    ko: '합리적인 가격 – 정성스러운 케어',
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
    ko: '07:00 – 23:00 (연중무휴)',
  },
  address: {
    vi: '25 Nhơn Hòa 12, Phường An Khê, Đà Nẵng',
    en: '25 Nhon Hoa 12, An Khe Ward, Da Nang',
    ko: '다낭 안케동 25 Nhon Hoa 12 (25 Nhơn Hòa 12, An Khê, Đà Nẵng)',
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
      name: { vi: 'Hương Nắng Mai', en: 'Morning Sun', ko: '아침 햇살 향' },
      subtitle: { vi: 'Nắng sớm, tươi mát', en: 'Fresh & sunny breeze', ko: '상쾌하고 산뜻한 향' },
    },
    {
      id: 'oai-huong',
      name: { vi: 'Oải Hương Thư Giãn', en: 'Relaxing Lavender', ko: '라벤더 릴렉싱' },
      subtitle: { vi: 'Hương dịu, thư thái', en: 'Soft & calming aroma', ko: '은은하고 편안한 향' },
    },
    {
      id: 'hoa-co',
      name: { vi: 'Hương Hoa Cỏ', en: 'Botanical Bloom', ko: '플로럴 내추럴' },
      subtitle: { vi: 'Tự nhiên, thanh khiết', en: 'Pure & natural floral', ko: '자연스럽고 깨끗한 꽃향' },
    },
    {
      id: 'nhay-cam',
      name: { vi: 'Nhạy Cảm / Cho Bé', en: 'Sensitive / Baby', ko: '무향 / 아기용' },
      subtitle: { vi: 'Không mùi, dịu lành', en: 'Unscented & gentle', ko: '무자극 · 순한 세탁' },
    },
  ] as readonly ScentOption[],
  specialItems: [
    {
      id: 'blanket',
      name: { vi: 'Chăn / Mền / Rèm (~2kg)', en: 'Blanket / Curtain (~2kg)', ko: '이불 / 커튼 (~2kg)' },
      unitLabel: { vi: 'cái', en: 'pc', ko: '개' },
      priceVnd: 35_000,
      weightKg: 2.0,
    },
    {
      id: 'bedsheet',
      name: { vi: 'Ruột gối / Ga gối', en: 'Pillow / Bedsheet', ko: '베개솜 / 침대시트' },
      unitLabel: { vi: 'cái', en: 'pc', ko: '개' },
      priceVnd: 25_000,
      weightKg: 1.0,
    },
    {
      id: 'sneakers',
      name: { vi: 'Giày thể thao', en: 'Sneakers / Shoes', ko: '운동화 세탁' },
      unitLabel: { vi: 'đôi', en: 'pair', ko: '켤레' },
      priceVnd: 30_000,
      weightKg: 0.7,
    },
    {
      id: 'heavy-jacket',
      name: { vi: 'Áo ấm / Áo phao', en: 'Winter / Puffer Jacket', ko: '패딩 / 겨울 점퍼' },
      unitLabel: { vi: 'cái', en: 'pc', ko: '벌' },
      priceVnd: 25_000,
      weightKg: 1.0,
    },
  ] as readonly SpecialItem[],
  fullPriceCatalog: [
    {
      id: 'regular',
      category: 'weight' as const,
      name: { vi: 'Giặt sấy quần áo thường', en: 'Regular Wash & Dry', ko: '일반 의류 세탁 & 건조' },
      note: {
        vi: '≤ 3kg đồng giá 30k • > 3kg: 10k/kg',
        en: '≤ 3kg flat 30k • > 3kg: 10k/kg',
        ko: '3kg 이하 균일 30k • 3kg 초과: 10k/kg',
      },
      priceText: { vi: '10k / kg', en: '10k / kg', ko: '10k / kg' },
      popular: true,
    },
    {
      id: 'towel-spa-gym',
      category: 'weight' as const,
      name: { vi: 'Khăn tắm, Spa, Gym', en: 'Towels, Spa & Gym Linen', ko: '호텔 타월 · 스파 · 헬스장' },
      note: {
        vi: 'Nhận hợp đồng khách sạn, spa, phòng tập',
        en: 'Great for hotels, spas & gyms',
        ko: '호텔, 스파, 피트니스 정기 계약 가능',
      },
      priceText: { vi: '12 – 15k / kg', en: '12 – 15k / kg', ko: '12 – 15k / kg' },
    },
    {
      id: 'bedding-curtain',
      category: 'weight' as const,
      name: { vi: 'Rèm, Chăn, Ga, Gối', en: 'Curtains, Blankets & Bedding', ko: '커튼 · 이불 · 침구류' },
      note: {
        vi: 'Giặt diệt khuẩn, sấy bông mềm thơm lâu',
        en: 'Sanitized wash & fluffy dry',
        ko: '살균 세탁 및 보송보송 고온 건조',
      },
      priceText: { vi: '15 – 20k / kg', en: '15 – 20k / kg', ko: '15 – 20k / kg' },
      popular: true,
    },
    {
      id: 'curtain-home',
      category: 'weight' as const,
      name: { vi: 'Rèm cửa tháo lắp tại nhà', en: 'Curtain Wash + Home Uninstall/Install', ko: '방문 커튼 탈부착 세탁' },
      note: {
        vi: 'Thợ đến tháo rèm, giặt sạch & lắp lại tận nơi',
        en: 'Full removal, wash & re-hanging at home',
        ko: '직접 방문 수거 · 세탁 · 재설치',
      },
      priceText: { vi: '35k / kg', en: '35k / kg', ko: '35k / kg' },
    },
    {
      id: 'puffer-coat',
      category: 'coats' as const,
      name: { vi: 'Áo ấm, Áo phao', en: 'Winter Coat / Puffer Jacket', ko: '패딩 · 두꺼운 외투' },
      note: { vi: 'Giữ phom bông, không vón cục', en: 'Keeps fluff & shape intact', ko: '뭉침 없이 볼륨 유지' },
      priceText: { vi: '20 – 30k / cái', en: '20 – 30k / pc', ko: '20 – 30k / 벌' },
    },
    {
      id: 'wool-coat',
      category: 'coats' as const,
      name: { vi: 'Áo dạ', en: 'Wool Coat', ko: '울 코트' },
      note: { vi: 'Giặt dưỡng sợi vải mềm mịn', en: 'Gentle wool fabric care', ko: '부드러운 울 전용 케어' },
      priceText: { vi: '40 – 60k / cái', en: '40 – 60k / pc', ko: '40 – 60k / 벌' },
    },
    {
      id: 'vest-jacket',
      category: 'coats' as const,
      name: { vi: 'Áo Vest', en: 'Suit Jacket / Blazer', ko: '정장 자켓 / 블레이저' },
      note: { vi: 'Giặt hấp giữ chuẩn form vai', en: 'Structured shoulder-safe clean', ko: '어깨 라인 변형 없이 케어' },
      priceText: { vi: '60k / cái', en: '60k / pc', ko: '60k / 벌' },
    },
    {
      id: 'vest-suit',
      category: 'coats' as const,
      name: { vi: 'Bộ Vest (Áo + Quần)', en: 'Full Suit Set (Jacket + Pants)', ko: '정장 한 벌 (상의+하의)' },
      note: { vi: 'Trọn bộ công sở / dự tiệc', en: 'Complete formal suit care', ko: '비즈니스/행사 정장 풀케어' },
      priceText: { vi: '80k / bộ', en: '80k / set', ko: '80k / 벌' },
    },
    {
      id: 'leather-jacket',
      category: 'coats' as const,
      name: { vi: 'Áo da cao cấp', en: 'Leather Jacket', ko: '가죽 자켓' },
      note: { vi: 'Vệ sinh & dưỡng bề mặt da', en: 'Specialized leather cleaning', ko: '전문 가죽 클리닝' },
      priceText: { vi: '100k / cái', en: '100k / pc', ko: '100k / 벌' },
    },
    {
      id: 'ironing',
      category: 'special' as const,
      name: { vi: 'Ủi quần áo', en: 'Clothes Ironing / Pressing', ko: '의류 다림질' },
      note: { vi: 'Ủi phẳng phiu áo sơ mi, quần tây', en: 'Crisp steam pressing', ko: '셔츠 · 바지 깔끔 스팀 다림질' },
      priceText: { vi: '5k / cái', en: '5k / pc', ko: '5k / 벌' },
      popular: true,
    },
    {
      id: 'plush-toy',
      category: 'special' as const,
      name: { vi: 'Gấu bông', en: 'Plush Toys / Stuffed Animals', ko: '봉제 인형 세탁' },
      note: { vi: 'Sạch bụi mịn, an toàn cho bé', en: 'Dust-free & baby-safe wash', ko: '미세먼지 제거 · 아이 안심' },
      priceText: { vi: '10 – 30k / con', en: '10 – 30k / pc', ko: '10 – 30k / 개' },
    },
    {
      id: 'pillow-core',
      category: 'special' as const,
      name: { vi: 'Ruột gối', en: 'Pillow Core', ko: '베개솜 세탁' },
      note: { vi: 'Khử mùi mồ hôi, sấy khô tơi', en: 'Odor removal & deep dry', ko: '냄새 제거 및 뽀송 건조' },
      priceText: { vi: '20 – 30k / cái', en: '20 – 30k / pc', ko: '20 – 30k / 개' },
    },
    {
      id: 'sneakers-clean',
      category: 'special' as const,
      name: { vi: 'Giày thể thao', en: 'Sneaker Cleaning', ko: '운동화 전문 세탁' },
      note: { vi: 'Chà sạch đế & thân giày, sấy khử mùi', en: 'Deep clean & deodorizing dry', ko: '밑창까지 깔끔 세척 & 탈취 건조' },
      priceText: { vi: '25 – 30k / đôi', en: '25 – 30k / pair', ko: '25 – 30k / 켤레' },
      popular: true,
    },
    {
      id: 'mold-removal',
      category: 'special' as const,
      name: { vi: 'Xử lý mốc chuyên sâu', en: 'Mold & Mildew Removal', ko: '곰팡이 · 얼룩 집중 제거' },
      note: { vi: 'Tẩy đốm mốc ngày mưa Đà Nẵng', en: 'Removes stubborn damp-season mold', ko: '우기철 습기 곰팡이 말끔 제거' },
      priceText: { vi: '35 – 50k / cái', en: '35 – 50k / pc', ko: '35 – 50k / 벌' },
    },
  ] as const,
  districts: [
    { id: 'hai-chau', name: { vi: 'Quận Hải Châu', en: 'Hai Chau District (City Center)', ko: '하이쩌우 (다낭 시내)' } },
    { id: 'son-tra', name: { vi: 'Quận Sơn Trà / Biển Mỹ Khê', en: 'Son Tra / My Khe Beach', ko: '선짜 / 미케비치' } },
    { id: 'ngu-hanh-son', name: { vi: 'Quận Ngũ Hành Sơn', en: 'Ngu Hanh Son (An Thuong)', ko: '응우한선 (안트엉)' } },
    { id: 'thanh-khe', name: { vi: 'Quận Thanh Khê', en: 'Thanh Khe District', ko: '탄케 지역 (안케)' } },
    { id: 'cam-le', name: { vi: 'Quận Cẩm Lệ', en: 'Cam Le District', ko: '껌레 지역' } },
    { id: 'lien-chieu', name: { vi: 'Quận Liên Chiểu', en: 'Lien Chieu District', ko: '리엔찌에우 지역' } },
  ] as readonly DistrictOption[],
  pickupTimeWindows: [
    {
      id: 'morning',
      label: {
        vi: 'Sáng (07:30 – 11:30)',
        en: 'Morning (07:30 – 11:30)',
        ko: '오전 (07:30 – 11:30)',
      },
    },
    {
      id: 'afternoon',
      label: {
        vi: 'Chiều (13:30 – 17:30)',
        en: 'Afternoon (13:30 – 17:30)',
        ko: '오후 (13:30 – 17:30)',
      },
    },
    {
      id: 'evening',
      label: {
        vi: 'Tối (18:00 – 22:00)',
        en: 'Evening (18:00 – 22:00)',
        ko: '저녁 (18:00 – 22:00)',
      },
    },
  ] as const,
  pickupSlots: [
    {
      id: 'half-day',
      label: {
        vi: 'Trả đồ nửa ngày (tối thiểu 4 – 6 tiếng)',
        en: 'Half-day turnaround (min 4 – 6 hours)',
        ko: '반나절 완료 (최소 4~6시간 소요)',
      },
    },
    {
      id: 'one-day',
      label: {
        vi: 'Trả đồ trong 1 ngày (24 giờ)',
        en: '1-day turnaround (24 hours)',
        ko: '1일 내 배송 (24시간 이내)',
      },
    },
    {
      id: 'more-than-one-day',
      label: {
        vi: 'Hơn 1 ngày (2 ngày / Theo hẹn)',
        en: 'More than 1 day (2 days / Flexible)',
        ko: '1일 이상 (2일 / 희망 시간 예약)',
      },
    },
  ] as const,
} as const;
