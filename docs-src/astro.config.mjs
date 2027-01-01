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
        { label: 'Build with APS', slug: 'index' },
        {
          label: 'Start here',
          items: [
            { label: 'How APS works', slug: 'how-aps-works' },
            { label: 'Install', slug: 'install' },
            { label: 'Quickstart', slug: 'quickstart' },
          ],
        },
        {
          label: 'Integrate',
          items: [
            { label: 'Protect an HTTP API', slug: 'gateway' },
            { label: 'Check MCP tool calls', slug: 'mcp-tool-calls' },
            { label: 'Use the MCP server', slug: 'mcp-server' },
            { label: 'Verify records', slug: 'receipt-verification' },
          ],
        },
        {
          label: 'Understand',
          items: [
            { label: 'Core concepts', slug: 'concepts' },
            { label: 'Identity', slug: 'identity' },
            { label: 'Authority and revocation', slug: 'authority' },
            { label: 'Receipts', slug: 'receipts' },
          ],
        },
        {
          label: 'Implement and test',
          items: [
            { label: 'Specifications', slug: 'specs' },
            { label: 'Signed bytes', slug: 'signed-bytes' },
            { label: 'Language support', slug: 'languages' },
            { label: 'Conformance', slug: 'status' },
          ],
        },
        {
          label: 'Reference',
          items: [
            { label: 'API', slug: 'api' },
            { label: 'CLI', slug: 'cli' },
            { label: 'Older formats', slug: 'compatibility' },
            { label: 'Compliance evidence', slug: 'evidence' },
            { label: 'Related work', slug: 'federation' },
          ],
        },
      ],
    }),
  ],
});
