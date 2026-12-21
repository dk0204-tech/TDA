import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Adds canonical and social-preview URLs only when VITE_SITE_URL is set.
 * An empty value keeps the metadata free of invented or placeholder domains.
 */
function siteMetaPlugin(siteUrl: string): Plugin {
  const base = siteUrl.replace(/\/+$/, '');
  return {
    name: 'ensemblelab-site-meta',
    transformIndexHtml(html) {
      if (!base) {
        return html
          .replace('    <!-- site-og-url -->\n', '')
          .replace('    <!-- site-og-image -->\n', '')
          .replace('    <!-- site-twitter-image -->\n', '')
          .replace('    <!-- site-canonical -->\n', '');
      }
      const canonical = `${base}/`;
      const image = `${base}/og-image.png`;
      return html
        .replace('    <!-- site-og-url -->', `    <meta property="og:url" content="${canonical}" />`)
        .replace(
          '    <!-- site-og-image -->',
          [
            `    <meta property="og:image" content="${image}" />`,
            '    <meta property="og:image:type" content="image/png" />',
            '    <meta property="og:image:width" content="1200" />',
            '    <meta property="og:image:height" content="630" />',
            '    <meta property="og:image:alt" content="EnsembleLab | TDA — Educational Machine Learning Platform" />',
          ].join('\n'),
        )
        .replace('    <!-- site-twitter-image -->', `    <meta name="twitter:image" content="${image}" />`)
        .replace('    <!-- site-canonical -->', `    <link rel="canonical" href="${canonical}" />`);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', 'VITE_');
  const rawSiteUrl = (env.VITE_SITE_URL ?? '').trim();
  const siteUrl = /^https?:\/\//i.test(rawSiteUrl) ? rawSiteUrl : '';

  return {
    plugins: [react(), siteMetaPlugin(siteUrl)],
    build: {
      target: 'es2020',
      sourcemap: false,
      chunkSizeWarningLimit: 1100,
      rollupOptions: {
        output: {
          manualChunks: {
            react: ['react', 'react-dom', 'react-router-dom'],
            motion: ['framer-motion'],
            charts: ['recharts'],
          },
        },
      },
    },
  };
});
