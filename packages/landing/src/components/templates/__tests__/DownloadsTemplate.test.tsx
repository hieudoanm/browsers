import { render, screen } from '@testing-library/react';
import type { IconType } from 'react-icons';
import { PiAcorn } from 'react-icons/pi';
import { describe, expect, it } from 'vitest';
import DownloadsTemplate, { type DownloadCell } from '../DownloadsTemplate';

const icon = PiAcorn as IconType;

const cell = (over: Partial<DownloadCell>): DownloadCell => ({
  name: 'Thing',
  icon,
  desc: 'desc',
  assets: [{ label: 'asset', href: '/x' }],
  ...over,
});

describe('DownloadsTemplate', () => {
  it('renders plain asset buttons by default', () => {
    render(
      <DownloadsTemplate
        title="T"
        sections={[{ title: 'S', icon, cells: [cell({})] }]}
      />
    );
    expect(screen.getByText('asset').closest('a')).toHaveAttribute(
      'href',
      '/x'
    );
  });

  it('merges platform variants into a dropdown with duplicate labels disambiguated', () => {
    render(
      <DownloadsTemplate
        title="T"
        sections={[
          {
            title: 'S',
            dropdown: true,
            cells: [
              cell({
                name: 'macOS (Silicon)',
                assets: [{ label: 'zip', href: '/silicon.zip' }],
              }),
              cell({
                name: 'macOS (Intel)',
                assets: [{ label: 'zip', href: '/intel.zip' }],
              }),
            ],
          },
        ]}
      />
    );
    expect(screen.getByText('macOS')).toBeTruthy();
    expect(screen.getByText('Silicon zip')).toBeTruthy();
    expect(screen.getByText('Intel zip')).toBeTruthy();
  });

  it('merges variants without duplicate labels verbatim', () => {
    render(
      <DownloadsTemplate
        title="T"
        sections={[
          {
            dropdown: true,
            cells: [
              cell({
                name: 'macOS (Silicon)',
                assets: [{ label: 'dmg', href: '/a' }],
              }),
              cell({
                name: 'macOS (Intel)',
                desc: '',
                assets: [{ label: 'zip', href: '/b' }],
              }),
            ],
          },
        ]}
      />
    );
    expect(screen.getByText('dmg')).toBeTruthy();
    expect(screen.getByText('zip')).toBeTruthy();
  });

  it('renders plain cells inside a dropdown section when plain is set', () => {
    render(
      <DownloadsTemplate
        title="T"
        sections={[{ dropdown: true, cells: [cell({ plain: true })] }]}
      />
    );
    expect(screen.queryByText('Download')).toBeNull();
    expect(screen.getByText('asset')).toBeTruthy();
  });

  it('renders command, guide link and note', () => {
    render(
      <DownloadsTemplate
        title="T"
        sections={[
          {
            title: 'S',
            cells: [cell({ command: 'brew install x', guide: '/guide' })],
            note: <div>note-content</div>,
          },
        ]}
      />
    );
    expect(screen.getByText('brew install x')).toBeTruthy();
    expect(screen.getByText('How to install →').closest('a')).toHaveAttribute(
      'href',
      '/guide'
    );
    expect(screen.getByText('note-content')).toBeTruthy();
  });

  it('skips sections whose cells all lack assets', () => {
    const { container } = render(
      <DownloadsTemplate
        title="T"
        sections={[{ title: 'EmptySection', cells: [cell({ assets: [] })] }]}
      />
    );
    expect(container.textContent).not.toContain('EmptySection');
  });

  it('renders release url and tagline', () => {
    render(
      <DownloadsTemplate
        title="T"
        tagline="tag"
        releaseUrl="https://example.com/rel"
        sections={[{ cells: [cell({})] }]}
      />
    );
    expect(screen.getByText('latest release').closest('a')).toHaveAttribute(
      'href',
      'https://example.com/rel'
    );
  });

  it('renders panels with icons, command, body and raw content', () => {
    render(
      <DownloadsTemplate
        title="T"
        sections={[{ cells: [cell({})] }]}
        panels={[
          { title: 'P1', icon, command: 'run me', body: <span>body1</span> },
          { title: 'P2', content: <span>raw-content</span> },
        ]}
      />
    );
    expect(screen.getByText('run me')).toBeTruthy();
    expect(screen.getByText('body1')).toBeTruthy();
    expect(screen.getByText('raw-content')).toBeTruthy();
  });

  it('wraps in main by default and not when main=false', () => {
    const { container: c1 } = render(
      <DownloadsTemplate title="T" sections={[{ cells: [cell({})] }]} />
    );
    expect(c1.querySelector('main')).toBeTruthy();
    const { container: c2 } = render(
      <DownloadsTemplate
        title="T"
        main={false}
        sections={[{ cells: [cell({})] }]}
      />
    );
    expect(c2.querySelector('main')).toBeNull();
  });
});
