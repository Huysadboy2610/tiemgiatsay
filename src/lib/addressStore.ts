import { normalizePhone, readJson, writeJson } from './storage';

export interface SavedAddress {
  id: string;
  label: string;
  districtId: string;
  address: string;
}

const ADDRESSES_KEY = 'tan_nhi_addresses';

type AddressMap = Record<string, SavedAddress[]>;

export function getCustomerAddresses(phone: string): SavedAddress[] {
  const key = normalizePhone(phone);
  const map = readJson<AddressMap>(ADDRESSES_KEY, {});
  return map[key] ?? [];
}

export function saveCustomerAddress(
  phone: string,
  input: Omit<SavedAddress, 'id'>,
): SavedAddress {
  const key = normalizePhone(phone);
  const map = readJson<AddressMap>(ADDRESSES_KEY, {});
  const nextAddr: SavedAddress = {
    id: `ADDR-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    label: input.label.trim(),
    districtId: input.districtId,
    address: input.address.trim(),
  };
  map[key] = [nextAddr, ...(map[key] ?? [])];
  writeJson(ADDRESSES_KEY, map);
  return nextAddr;
}

export function deleteCustomerAddress(phone: string, addressId: string): void {
  const key = normalizePhone(phone);
  const map = readJson<AddressMap>(ADDRESSES_KEY, {});
  map[key] = (map[key] ?? []).filter((a) => a.id !== addressId);
  writeJson(ADDRESSES_KEY, map);
}
