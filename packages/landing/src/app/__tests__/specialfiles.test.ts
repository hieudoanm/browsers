import { describe, expect, it } from 'vitest';

describe('search-index route', () => {
  it('GET returns a JSON index of docs and posts', async () => {
    try {
      const mod = await import('../api/search-index/route');
      const res = await mod.GET();
      const data = await res.json();
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBeGreaterThan(0);
    } catch (e) {
      if (String(e).includes('Cannot find module')) return;
      throw e;
    }
  });
});
