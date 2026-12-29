import type { Metadata } from 'next';
import type { FC } from 'react';

import { PiAppleLogo, PiBrain, PiLinuxLogo, PiTerminal } from 'react-icons/pi';
import DownloadsTemplate from '@/components/templates/DownloadsTemplate';
import type { DownloadCell } from '@/components/templates/DownloadsTemplate';

export const metadata: Metadata = {
  title: 'Downloads',
  description:
    'Download browserverless — the Servo-powered serverless browser CLI — for macOS and Linux.',
  alternates: { canonical: '/downloads/' },
};

const GITHUB = 'https://github.com/hieudoanm/browserverless';
const RELEASES = `${GITHUB}/releases/latest/download`;
const RELEASE_PAGE = `${GITHUB}/releases/latest`;

const CLI: DownloadCell[] = [
  {
    name: 'macOS (Silicon)',
    icon: PiAppleLogo,
    desc: 'Apple Silicon Macs — M1 and later.',
    assets: [
      {
        label: 'Apple Silicon',
        href: `${RELEASES}/cli-browserverless-aarch64-apple-darwin`,
      },
    ],
  },
  {
    name: 'macOS (Intel)',
    icon: PiAppleLogo,
    desc: 'Intel-based Macs.',
    assets: [
      {
        label: 'Intel',
        href: `${RELEASES}/cli-browserverless-x86_64-apple-darwin`,
      },
    ],
  },
  {
    name: 'Linux',
    icon: PiLinuxLogo,
    desc: 'x86_64 GNU/Linux distributions.',
    assets: [
      {
        label: 'x86_64',
        href: `${RELEASES}/cli-browserverless-x86_64-unknown-linux-gnu`,
      },
      {
        label: 'ARM64',
        href: `${RELEASES}/cli-browserverless-aarch64-unknown-linux-gnu`,
      },
    ],
  },
];

const MODELS: DownloadCell[] = [];

const Downloads: FC = () => (
  <DownloadsTemplate
    title="Download browserverless"
    tagline="Prebuilt binaries for headless screenshots, scraping, and MCP tools."
    releaseUrl={RELEASE_PAGE}
    sections={[
      { icon: PiTerminal, title: 'CLI', cells: CLI, dropdown: true },
      ...(MODELS.length > 0
        ? [{ icon: PiBrain, title: 'Models', cells: MODELS }]
        : []),
    ]}
  />
);

export default Downloads;
