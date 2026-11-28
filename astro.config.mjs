// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// StudentFirst clone — https://studentfirst.ng
export default defineConfig({
  site: 'https://studentfirst.ng',
  output: 'static',
  trailingSlash: 'ignore',
  integrations: [
    react(),
    sitemap({
      filter: (page) => !page.includes('/login') && !page.includes('/register'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    build: {
      cssMinify: true,
    },
  },
  image: {
    // Images are served from the CDN in the original; clone ships them in /public.
    domains: ['media.studentfirst.ng'],
  },
  compressHTML: true,
});
