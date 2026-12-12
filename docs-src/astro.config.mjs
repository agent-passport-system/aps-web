// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  site: 'https://agent-passport.org',
  base: '/docs',
  outDir: '../docs',
  trailingSlash: 'always',
  integrations: [
    starlight({
      title: 'APS Docs',
      favicon: '/favicon.ico',
      customCss: ['./src/styles/fonts.css', './src/styles/theme.css'],
      lastUpdated: true,
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/agent-passport-system/agent-passport-system' },
      ],
      sidebar: [
        {
          label: 'Start',
          items: [
            { label: 'Build with APS', slug: 'index' },
            { label: 'Install', slug: 'install' },
            { label: 'Quickstart', slug: 'quickstart' },
            { label: 'Core concepts', slug: 'concepts' },
          ],
        },
        {
          label: 'Use APS',
          items: [
            { label: 'The gateway', slug: 'gateway' },
            { label: 'MCP server', slug: 'mcp-server' },
            { label: 'Authority and revocation', slug: 'authority' },
            { label: 'Identity and principal binding', slug: 'identity' },
            { label: 'Receipt families and verification', slug: 'receipt-verification' },
            { label: 'Receipts: what they prove', slug: 'receipts' },
          ],
        },
        {
          label: 'Implement the protocol',
          items: [
            { label: 'Specifications', slug: 'specs' },
            { label: 'Signed bytes and references', slug: 'signed-bytes' },
            { label: 'Status and conformance', slug: 'status' },
            { label: 'Languages and artifacts', slug: 'languages' },
          ],
        },
        {
          label: 'Reference',
          items: [
            { label: 'API reference', slug: 'api' },
            { label: 'CLI reference', slug: 'cli' },
            { label: 'Compatibility: social contract API', slug: 'compatibility' },
          ],
        },
        {
          label: 'More',
          items: [
            { label: 'Compliance evidence', slug: 'evidence' },
            { label: 'Related work', slug: 'federation' },
          ],
        },
      ],
    }),
  ],
});
