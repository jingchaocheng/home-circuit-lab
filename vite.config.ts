import mdx from '@mdx-js/rollup';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: { port: 8765, strictPort: true },
  preview: { port: 8765, strictPort: true },
  plugins: [
    { ...mdx({ remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] }), enforce: 'pre' },
    react({ include: /\.(?:mdx|[jt]sx?)$/ }),
    tailwindcss(),
  ],
});
