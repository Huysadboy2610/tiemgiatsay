import { describe, it, expect, beforeEach, vi } from 'vitest';
import { normalizePhone, readJson, removeKey, writeJson } from './storage';

describe('storage utilities', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('normalizePhone strips all whitespace including internal spaces', () => {
    expect(normalizePhone('  0905 704 585  ')).toBe('0905704585');
    expect(normalizePhone('0704\t747\n167')).toBe('0704747167');
  });

  it('readJson returns fallback when key does not exist', () => {
    expect(readJson('missing_key', { ok: true })).toEqual({ ok: true });
  });

  it('readJson returns fallback when stored value is malformed JSON', () => {
    window.localStorage.setItem('bad_json', '<<<invalid>>>');
    expect(readJson('bad_json', [1, 2])).toEqual([1, 2]);
  });

  it('writeJson and readJson round-trip structured objects and arrays', () => {
    const payload = { shop: 'Tấn Nhi', services: ['Giặt sấy', 'Ủi đồ'] };
    writeJson('shop_meta', payload);
    expect(readJson('shop_meta', null)).toEqual(payload);
  });

  it('removeKey deletes an existing key cleanly', () => {
    writeJson('temp_key', 'hello');
    removeKey('temp_key');
    expect(readJson('temp_key', 'fallback')).toBe('fallback');
  });

  it('silently handles localStorage exceptions without crashing callers', () => {
    const spy = vi.spyOn(window.localStorage, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    expect(() => writeJson('quota_test', { big: true })).not.toThrow();
    spy.mockRestore();
  });
});
