import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const readPackageFile = (path: string): string =>
  readFileSync(resolve(process.cwd(), path), 'utf8');

const readManifest = (version: 'v2' | 'v3') =>
  JSON.parse(readPackageFile(`public/manifest/${version}/manifest.json`)) as {
    name?: string;
    version?: string;
    permissions?: string[];
    host_permissions?: string[];
    browser_specific_settings?: { gecko?: { id?: string } };
  };

describe('build packaging configuration', () => {
  it('uses the Browserverless Companion product and artifact names', () => {
    const packageJson = JSON.parse(readPackageFile('package.json')) as {
      name?: string;
    };
    const makefile = readPackageFile('Makefile');

    expect(packageJson.name).toBe('@browserverless/browser');
    expect(makefile).toContain('NAME = browserverless-companion');
    expect(readManifest('v2').name).toBe('Browserverless Companion');
    expect(readManifest('v3').name).toBe('Browserverless Companion');
  });

  it('keeps manifest identity fields synchronized and loopback-scoped', () => {
    const v2 = readManifest('v2');
    const v3 = readManifest('v3');

    expect(v2.version).toBe(v3.version);
    expect(v2.browser_specific_settings?.gecko?.id).toBe(
      'browserverless-companion@hieudoanm.github.io'
    );
    expect(v3.browser_specific_settings?.gecko?.id).toBe(
      'browserverless-companion@hieudoanm.github.io'
    );
    expect(v2.permissions).toContain('http://127.0.0.1/*');
    expect(v3.host_permissions).toContain('http://127.0.0.1/*');
    expect(v3.host_permissions).not.toContain('<all_urls>');
  });

  it('builds options and popup through the Vite UI entry', () => {
    const viteConfig = readPackageFile('vite.config.mts');
    const makefile = readPackageFile('Makefile');

    expect(viteConfig).toContain('options.html');
    expect(viteConfig).toContain('popup.html');
    expect(makefile).toContain('../download');
  });
});
