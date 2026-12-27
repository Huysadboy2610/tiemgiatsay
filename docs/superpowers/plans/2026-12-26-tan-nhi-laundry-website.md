# Website Giặt Sấy Tấn Nhi (Đà Nẵng) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a fast, static, bilingual (Vietnamese & English) laundry & drying service website for **Giặt Sấy Tấn Nhi** in Da Nang using the sky-blue/white/sunshine-amber color scheme, with an interactive price estimator, scent picker, and 1-click Zalo/WhatsApp booking flow.

**Architecture:** Single-page React + TypeScript application bundled with Vite and styled with Tailwind CSS. All shop metadata, pricing rules, Da Nang districts, and scents live in a single config module (`src/config/shop.ts`), pure calculation and booking-message formatting live in tested utility modules (`src/lib/pricing.ts`, `src/lib/booking.ts`), and UI sections compose cleanly in `src/components/`. Zero backend or database required.

**Tech Stack:** Vite, React 19, TypeScript, Tailwind CSS v4, Lucide React icons, Vitest + Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-25-tan-nhi-laundry-design.md`

## Global Constraints

- Brand name: **Giặt Sấy Tấn Nhi** (EN: **Tan Nhi Laundry & Dry**) — Da Nang, Vietnam.
- Brand slogans: *Giá Cả Hợp Lý – Phục Vụ Tận Tình*, *Giặt Sấy Nhanh – Sạch – Thơm*, *Giao Và Nhận Tận Nơi – Đảm Bảo Giặt Riêng Và Sạch*.
- Hotlines / Zalo: `0704 747 167` (primary) and `0905 704 585` (secondary).
- Color palette (verbatim from spec): Primary `#0E86C8` (hover `#0B6DA4`), Hero gradient `#EBF6FC` → `#F5FAFD` → `#FFFFFF`, Deep Navy `#0F2942`, Body Slate `#475569`, Sunshine Amber `#F59E0B` (active tint `#FEF9E7`, border `#FBBF24`), Fresh Mint `#10B981` (tint `#ECFDF5`, text `#059669`), Card `#FFFFFF` with `#E2E8F0` border.
- Exact pricing rules:
  - Overall shop range: `10.000đ – 100.000đ` depending on item.
  - Regular clothes (`regularKg`): `0 kg => 0đ`; `0 < kg <= 3 => 30.000đ` flat; `kg > 3 => kg * 10.000đ`.
  - Special items (blanket/duvet, bedsheet, sneakers, heavy jacket): `30.000đ – 100.000đ` each.
  - Freeship badge triggers when total estimated weight `>= 5 kg` OR total price `>= 100.000đ`.
- Bilingual `vi` / `en` switcher persisted in `localStorage` (`tan_nhi_lang`), translating all UI copy and the generated Zalo/WhatsApp booking message.
- Zero backend, zero auth, zero database; static deployment ready (`npm run build` outputs `dist/`).

## Review Focus

- **0 kg / empty cart submission:** When a customer clicks "Đặt qua Zalo / Book via WhatsApp" without adding any items in the estimator, the booking message must still generate cleanly with a fallback line ("Cân thực tế khi nhận đồ / Weigh upon pickup") instead of showing `0đ` or NaN.
- **Boundary weight at 3kg and fractional weights (e.g., 0.5kg, 2.5kg, 3kg, 3.5kg):** `0.5kg` and `3kg` must both price at exactly `30.000đ`; `3.5kg` must price at `35.000đ`; negative counts must be clamped to `0`.
- **Clipboard unavailable on mobile browsers / non-HTTPS:** When `navigator.clipboard.writeText` throws or is undefined during Zalo handoff, the UI must still open `https://zalo.me/0704747167` and display a selectable copyable summary box so the user never loses their order text.
- **WhatsApp URL encoding for Vietnamese diacritics & newlines:** `buildWhatsAppUrl` must properly URL-encode Vietnamese text, emojis, and line breaks so `https://wa.me/84704747167?text=...` never breaks on iOS/Android.
- **Language switch mid-booking:** Switching between `VI` and `EN` after selecting items, scent, and typing address must preserve all form/estimator state while updating labels and the generated message language.

---

### Task 1: Project Scaffolding, Brand Assets & Shop Config

**Files:**
- Create: `package.json`
- Create: `vite.config.ts`
- Create: `vitest.config.ts`
- Create: `tsconfig.json`
- Create: `index.html`
- Create: `src/index.css`
- Create: `public/images/tan-nhi-sign.jpg` (copied from uploaded brand sign)
- Create: `src/config/shop.ts`

**Interfaces:**
- Produces:
  - `SHOP_CONFIG` in `src/config/shop.ts` containing `brandName`, `hotlines` (`["0704 747 167", "0905 704 585"]`), `zaloPhone` (`"0704747167"`), `whatsappPhone` (`"84704747167"`), `districts` (6 Da Nang districts), `scents` (4 `ScentOption` items), `specialItems` (4 `SpecialItem` items with unit weights and VND prices within `30_000`–`100_000`), and `pricingRules` (`minFlatKg: 3`, `minFlatPrice: 30_000`, `perKgPrice: 10_000`, `freeshipKg: 5`, `freeshipAmount: 100_000`).
  - Exported types: `Language = 'vi' | 'en'`, `ScentId`, `ScentOption`, `SpecialItemId`, `SpecialItem`.

- [ ] **Step 1: Initialize Vite + React + TypeScript + Tailwind CSS + Vitest project**

Scaffold `package.json` with `react`, `react-dom`, `lucide-react`, `tailwindcss`, `@tailwindcss/vite`, `vite`, `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`, and `typescript`. Configure Google Font `Be Vietnam Pro` in `index.html` and define the spec's CSS theme variables (`--color-ocean: #0E86C8`, `--color-navy: #0F2942`, `--color-amber: #F59E0B`, `--color-mint: #10B981`, hero ice-blue gradient) in `src/index.css`.

- [ ] **Step 2: Copy brand sign image to `public/images/tan-nhi-sign.jpg`**

Copy `C:/Users/LOQ/.gemini/antigravity/brain/5a8368dc-9440-4b0a-a46e-6ed4599185b9/.user_uploaded/media_1798294146874_9b6abfa4.jpg` to `public/images/tan-nhi-sign.jpg`.

- [ ] **Step 3: Create `src/config/shop.ts`**

Export `SHOP_CONFIG` and TypeScript interfaces (`Language`, `ScentId`, `ScentOption`, `SpecialItemId`, `SpecialItem`) with exact hotlines `0704 747 167` & `0905 704 585`, Da Nang districts (`Hải Châu`, `Sơn Trà (Mỹ Khê)`, `Ngũ Hành Sơn`, `Thanh Khê`, `Cẩm Lệ`, `Liên Chiểu`), 4 scents (`nang-mai`, `oai-huong`, `hoa-co`, `nhay-cam`), and special items (`blanket`: 60k, `bedsheet`: 40k, `sneakers`: 50k, `heavy-jacket`: 50k).

- [ ] **Step 4: Install dependencies and verify Vitest + TypeScript work**

Run: `npm install` then `npx tsc --noEmit`
Expected: Exit code 0 with zero TypeScript errors.

---

### Task 2: Pricing Engine (TDD)

**Files:**
- Create: `src/lib/pricing.ts`
- Test: `src/lib/pricing.test.ts`

**Interfaces:**
- Consumes: `SHOP_CONFIG`, `SpecialItemId` from `src/config/shop.ts`
- Produces:
  - `EstimatorInput`: `{ regularKg: number; specialCounts: Record<SpecialItemId, number> }`
  - `EstimateResult`: `{ regularPrice: number; specialPrice: number; totalPrice: number; totalWeightKg: number; isFreeship: boolean; hasItems: boolean }`
  - `calculateRegularPrice(kg: number): number`
  - `calculateEstimate(input: EstimatorInput): EstimateResult`
  - `formatVnd(amount: number): string`

- [ ] **Step 1: Write failing unit tests in `src/lib/pricing.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { calculateRegularPrice, calculateEstimate, formatVnd } from './pricing';

describe('calculateRegularPrice', () => {
  it('returns 0 for 0 or negative kg', () => {
    expect(calculateRegularPrice(0)).toBe(0);
    expect(calculateRegularPrice(-2)).toBe(0);
  });

  it('charges flat 30,000 VND for >0 up to 3kg', () => {
    expect(calculateRegularPrice(0.5)).toBe(30000);
    expect(calculateRegularPrice(2)).toBe(30000);
    expect(calculateRegularPrice(3)).toBe(30000);
  });

  it('charges 10,000 VND per kg above 3kg', () => {
    expect(calculateRegularPrice(3.5)).toBe(35000);
    expect(calculateRegularPrice(4)).toBe(40000);
    expect(calculateRegularPrice(5)).toBe(50000);
  });
});

describe('calculateEstimate', () => {
  it('combines regular kg and special items and checks freeship threshold', () => {
    const empty = calculateEstimate({ regularKg: 0, specialCounts: { blanket: 0, bedsheet: 0, sneakers: 0, 'heavy-jacket': 0 } });
    expect(empty.totalPrice).toBe(0);
    expect(empty.hasItems).toBe(false);
    expect(empty.isFreeship).toBe(false);

    const fiveKg = calculateEstimate({ regularKg: 5, specialCounts: { blanket: 0, bedsheet: 0, sneakers: 0, 'heavy-jacket': 0 } });
    expect(fiveKg.totalPrice).toBe(50000);
    expect(fiveKg.isFreeship).toBe(true);
  });

  it('clamps negative special item counts to 0', () => {
    const res = calculateEstimate({ regularKg: 2, specialCounts: { blanket: -1, bedsheet: 0, sneakers: 0, 'heavy-jacket': 0 } });
    expect(res.specialPrice).toBe(0);
    expect(res.totalPrice).toBe(30000);
  });
});

describe('formatVnd', () => {
  it('formats VND with dot separators', () => {
    expect(formatVnd(30000)).toBe('30.000đ');
    expect(formatVnd(135000)).toBe('135.000đ');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/lib/pricing.test.ts`
Expected: FAIL because `src/lib/pricing.ts` does not exist.

- [ ] **Step 3: Implement `src/lib/pricing.ts`**

Implement `calculateRegularPrice`, `calculateEstimate`, and `formatVnd` using `SHOP_CONFIG.pricingRules` and `SHOP_CONFIG.specialItems`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/lib/pricing.test.ts`
Expected: All tests PASS.

---

### Task 3: Booking Message Formatter & Zalo/WhatsApp Handoff (TDD)

**Files:**
- Create: `src/lib/booking.ts`
- Test: `src/lib/booking.test.ts`

**Interfaces:**
- Consumes: `Language`, `ScentId`, `SHOP_CONFIG` from `src/config/shop.ts`; `EstimatorInput`, `EstimateResult`, `formatVnd` from `src/lib/pricing.ts`
- Produces:
  - `BookingFormValues`: `{ customerName: string; phone: string; district: string; address: string; pickupSlot: string; note?: string }`
  - `formatBookingMessage(params: { lang: Language; form: BookingFormValues; estimator: EstimatorInput; estimate: EstimateResult; scentId: ScentId }): string`
  - `buildWhatsAppUrl(phone: string, message: string): string`
  - `buildZaloUrl(phone: string): string`

- [ ] **Step 1: Write failing unit tests in `src/lib/booking.test.ts`**

Test:
1. Vietnamese message contains brand name, customer info, selected scent, regular kg, special items, and formatted VND estimate.
2. English message contains English labels, scent name, and estimate.
3. Empty cart (`hasItems: false`) produces fallback text ("Cân thực tế khi nhận đồ" in VI, "Weigh upon pickup" in EN) instead of `0đ`.
4. `buildWhatsAppUrl` properly encodes Vietnamese diacritics and newlines (`encodeURIComponent`) pointing to `https://wa.me/84704747167?text=...`.
5. `buildZaloUrl('0704 747 167')` strips spaces and returns `https://zalo.me/0704747167`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/lib/booking.test.ts`
Expected: FAIL because `src/lib/booking.ts` does not exist.

- [ ] **Step 3: Implement `src/lib/booking.ts`**

Implement `formatBookingMessage`, `buildWhatsAppUrl`, and `buildZaloUrl`.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/lib/booking.test.ts`
Expected: All tests PASS.

---

### Task 4: Bilingual i18n Dictionary & Context

**Files:**
- Create: `src/i18n/translations.ts`
- Create: `src/i18n/LanguageContext.tsx`

**Interfaces:**
- Consumes: `Language` from `src/config/shop.ts`
- Produces:
  - `LanguageProvider`, `useLanguage(): { lang: Language; setLang: (l: Language) => void; t: TranslationDict }`

- [ ] **Step 1: Create `src/i18n/translations.ts`**

Provide complete, natural Vietnamese (`vi`) and English (`en`) copy for Header, Hero, 3-Card Interactive Hub, Pricing Table (highlighting `≤ 3kg = 30k flat`, `> 3kg = 10k/kg`, range `10k–100k`), 4-step Process & Da Nang Areas, Customer Reviews (local + tourist), FAQ, and Footer.

- [ ] **Step 2: Create `src/i18n/LanguageContext.tsx`**

Initialize `lang` from `localStorage.getItem('tan_nhi_lang')` (fallback `'vi'`), persist updates, and expose `useLanguage()`.

- [ ] **Step 3: Verify TypeScript compilation**

Run: `npx tsc --noEmit`
Expected: Exit code 0.

---

### Task 5: Header, Hero & Visual Brand Identity

**Files:**
- Create: `src/components/BrandLogo.tsx`
- Create: `src/components/Header.tsx`
- Create: `src/components/Hero.tsx`

**Interfaces:**
- Consumes: `SHOP_CONFIG` (`src/config/shop.ts`), `useLanguage` (`src/i18n/LanguageContext.tsx`)
- Produces: `BrandLogo`, `Header`, `Hero` components.

- [ ] **Step 1: Create `src/components/BrandLogo.tsx`**

Clean SVG washing-machine icon with blue water wave inspired directly by the user's sign (`tan-nhi-sign.jpg`), paired with `GIẶT SẤY TẤN NHI` and subtitle `Giá Cả Hợp Lý • Phục Vụ Tận Tình` styled in the ocean-blue/navy/amber palette.

- [ ] **Step 2: Create `src/components/Header.tsx`**

Sticky white frosted header with `BrandLogo`, anchor nav links, `VI | EN` pill toggle, clickable Hotline pill showing `0704 747 167` (and secondary `0905 704 585` in mobile menu/popover), primary blue CTA button `Đặt Giặt Ngay / Book Now`, and responsive mobile drawer.

- [ ] **Step 3: Create `src/components/Hero.tsx`**

Light ice-blue gradient (`#EBF6FC` → `#F5FAFD` → `#FFFFFF`), pill badge, bold navy headline, subtitle, 3 mint-green trust checkmarks (`Đảm bảo giặt riêng từng mẻ`, `Giấy sấy thơm cao cấp`, `Freeship đơn từ 5kg`), 2 CTA buttons scrolling to `#dat-lich` and `#uoc-tinh-gia`, and a bright clean hero visual card on the right with subtle translucent soap-bubble accents and floating 4H Express badge.

- [ ] **Step 4: Verify TypeScript compilation**

Run: `npx tsc --noEmit`
Expected: Exit code 0.

---

### Task 6: Interactive 3-Card Hub (Price Estimator + Quick Booking + Scent Picker)

**Files:**
- Create: `src/components/PriceEstimatorCard.tsx`
- Create: `src/components/QuickBookingCard.tsx`
- Create: `src/components/ScentPickerCard.tsx`
- Create: `src/components/InteractiveHub.tsx`
- Test: `src/components/InteractiveHub.test.tsx`

**Interfaces:**
- Consumes: `SHOP_CONFIG`, `calculateEstimate`, `formatVnd`, `formatBookingMessage`, `buildWhatsAppUrl`, `buildZaloUrl`, `useLanguage`
- Produces: `InteractiveHub` component rendering the signature 3-column grid from the mockup.

- [ ] **Step 1: Write failing component tests in `src/components/InteractiveHub.test.tsx`**

Test:
1. Increasing regular clothes from 0 to 2kg shows `30.000đ` (flat rate `≤ 3kg`), increasing to 5kg shows `50.000đ` and displays the Freeship badge.
2. Selecting a scent card highlights it and updates the summary inside `QuickBookingCard`.
3. Switching `VI` → `EN` preserves the chosen kg and scent while switching labels to English.
4. Clicking "Đặt qua Zalo" when `navigator.clipboard` is missing still displays the fallback copyable summary box without crashing.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/components/InteractiveHub.test.tsx`
Expected: FAIL because components do not exist yet.

- [ ] **Step 3: Implement `PriceEstimatorCard.tsx`, `ScentPickerCard.tsx`, `QuickBookingCard.tsx`, and `InteractiveHub.tsx`**

- `PriceEstimatorCard`: stepper controls for regular clothes (`kg`, step `1kg`, with clear badge `≤ 3kg đồng giá 30k • > 3kg: 10k/kg`) + stepper controls for special items (`Chăn bông/Mền`, `Ga giường`, `Giày thể thao`, `Áo khoác dày`), live total weight & price box, Freeship pill, and "Đưa vào đơn đặt lịch" CTA.
- `QuickBookingCard`: compact form (Name, Phone, Da Nang District dropdown, Address / Hotel & Room, Pickup slot), live summary chip showing items + scent + estimate, primary **Đặt qua Zalo** button (copies formatted order text with graceful fallback UI + opens `zalo.me/0704747167`), and **Book via WhatsApp** button (`wa.me/84704747167?text=...`).
- `ScentPickerCard`: 2x2 interactive grid of 4 scents with amber active border/tint (`#FBBF24` / `#FEF9E7`) and dryer-sheet quality note.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/components/InteractiveHub.test.tsx`
Expected: All tests PASS.

---

### Task 7: Pricing Table, Process & Da Nang Areas, Reviews/FAQ, Footer & App Assembly

**Files:**
- Create: `src/components/ServicesPricingSection.tsx`
- Create: `src/components/ProcessAreasSection.tsx`
- Create: `src/components/ReviewsFaqSection.tsx`
- Create: `src/components/Footer.tsx`
- Create: `src/components/FloatingContact.tsx`
- Create: `src/App.tsx`
- Create: `src/main.tsx`

**Interfaces:**
- Consumes: `SHOP_CONFIG`, `LanguageProvider`, `useLanguage`, `Header`, `Hero`, `InteractiveHub`
- Produces: Complete assembled application in `src/App.tsx`.

- [ ] **Step 1: Implement `ServicesPricingSection.tsx` and `ProcessAreasSection.tsx`**

- `ServicesPricingSection`: Clean pricing cards showcasing `≤ 3kg đồng giá 30.000đ`, `> 3kg: 10.000đ/kg`, `Lấy nhanh 4H (Express)`, and `Đồ đặc biệt 30.000đ – 100.000đ`.
- `ProcessAreasSection`: 4-step workflow + Da Nang delivery zone cards (Hải Châu, Sơn Trà / Biển Mỹ Khê, Ngũ Hành Sơn, Thanh Khê, Cẩm Lệ, Liên Chiểu).

- [ ] **Step 2: Implement `ReviewsFaqSection.tsx`, `Footer.tsx`, and `FloatingContact.tsx`**

- `ReviewsFaqSection`: 3 bilingual testimonials (Da Nang local family, student, international tourist staying near My Khe) + interactive FAQ accordion.
- `Footer`: Displays both hotlines (`0704 747 167` & `0905 704 585`), opening hours, Da Nang address placeholder, the original shop sign image (`/images/tan-nhi-sign.jpg`) for brand recognition, and Google Maps link.
- `FloatingContact`: Compact floating buttons (Zalo, WhatsApp, Call) on bottom-right.

- [ ] **Step 3: Assemble `src/App.tsx` and `src/main.tsx`**

Wrap `App` in `LanguageProvider` and render all sections in order.

- [ ] **Step 4: Run full test suite and production build**

Run: `npx vitest run` and `npm run build`
Expected: All tests PASS and Vite production build succeeds cleanly into `dist/`.
