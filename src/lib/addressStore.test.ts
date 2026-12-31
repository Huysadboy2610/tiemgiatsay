import { describe, it, expect, beforeEach } from 'vitest';
import {
  deleteCustomerAddress,
  getCustomerAddresses,
  saveCustomerAddress,
} from './addressStore';

describe('addressStore', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('returns an empty list when a customer has no saved addresses', () => {
    expect(getCustomerAddresses('0905123456')).toEqual([]);
  });

  it('saves a new address with trimmed label and address and prepends newest first', () => {
    saveCustomerAddress('0905123456', {
      label: '  Nhà riêng  ',
      districtId: 'thanh-khe',
      address: '  25 Nhơn Hòa 12  ',
    });
    saveCustomerAddress('0905123456', {
      label: 'Công ty',
      districtId: 'hai-chau',
      address: '100 Bạch Đằng',
    });

    const list = getCustomerAddresses('0905123456');
    expect(list).toHaveLength(2);
    expect(list[0].label).toBe('Công ty');
    expect(list[1].label).toBe('Nhà riêng');
    expect(list[1].address).toBe('25 Nhơn Hòa 12');
  });

  it('normalizes phone whitespace when saving and reading addresses', () => {
    saveCustomerAddress('0905 704 585', {
      label: 'Tiệm',
      districtId: 'thanh-khe',
      address: '25 Nhơn Hòa 12',
    });
    expect(getCustomerAddresses('0905704585')).toHaveLength(1);
  });

  it('isolates saved addresses between different customer phone numbers', () => {
    saveCustomerAddress('0905111111', {
      label: 'Nhà A',
      districtId: 'hai-chau',
      address: '1 Lê Lợi',
    });
    saveCustomerAddress('0905222222', {
      label: 'Nhà B',
      districtId: 'son-tra',
      address: '2 Võ Nguyên Giáp',
    });

    expect(getCustomerAddresses('0905111111').map((a) => a.label)).toEqual(['Nhà A']);
    expect(getCustomerAddresses('0905222222').map((a) => a.label)).toEqual(['Nhà B']);
  });

  it('deletes only the targeted address ID', () => {
    const a1 = saveCustomerAddress('0905123456', {
      label: 'Nhà',
      districtId: 'thanh-khe',
      address: '10 Nguyễn Tri Phương',
    });
    const a2 = saveCustomerAddress('0905123456', {
      label: 'Khách sạn',
      districtId: 'son-tra',
      address: '20 Hồ Nghinh',
    });

    deleteCustomerAddress('0905123456', a1.id);
    const remaining = getCustomerAddresses('0905123456');
    expect(remaining).toHaveLength(1);
    expect(remaining[0].id).toBe(a2.id);
  });

  it('ignores deleting a non-existent address ID without throwing', () => {
    saveCustomerAddress('0905123456', {
      label: 'Nhà',
      districtId: 'thanh-khe',
      address: '10 Nguyễn Tri Phương',
    });
    deleteCustomerAddress('0905123456', 'ADDR-DOES-NOT-EXIST');
    expect(getCustomerAddresses('0905123456')).toHaveLength(1);
  });
});
