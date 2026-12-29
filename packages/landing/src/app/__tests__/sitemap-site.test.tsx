import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import DetailsAutoClose from '@/components/templates/DetailsAutoClose';
import { docsBasePath, repositoryUrl, siteName, siteUrl } from '@/lib/site';

describe('sitemap', () => {
  it('emits static routes for home and docs pages', async () => {
    const mod = await import('../sitemap');
    const entries = mod.default();
    expect(entries.length).toBeGreaterThan(2);
    expect(entries[0]?.url).toBe('https://hieudoanm.github.io/browserverless/');
    expect(entries.some((e) => e.url.includes('/docs/'))).toBe(true);
    expect(entries.some((e) => e.priority === 1)).toBe(true);
  });
});

describe('site constants', () => {
  it('exposes repository metadata', () => {
    expect(repositoryUrl).toContain('github.com');
    expect(siteUrl).toContain('browserverless');
    expect(siteName.length).toBeGreaterThan(0);
    expect(docsBasePath).toBe('/docs');
  });
});

describe('DetailsAutoClose', () => {
  it('closes open details on outside click', () => {
    const { container } = render(
      <DetailsAutoClose>
        <details open>
          <summary>summary</summary>content
        </details>
      </DetailsAutoClose>
    );
    const details = container.querySelector('details');
    expect(details?.hasAttribute('open')).toBe(true);
    fireEvent.click(document.body);
    expect(details?.hasAttribute('open')).toBe(false);
  });

  it('keeps details open when clicking inside', () => {
    const { container } = render(
      <DetailsAutoClose>
        <details open>
          <summary>summary</summary>content
        </details>
      </DetailsAutoClose>
    );
    const details = container.querySelector('details');
    fireEvent.click(details as Element);
    expect(details?.hasAttribute('open')).toBe(true);
  });
});
