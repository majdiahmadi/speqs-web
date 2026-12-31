import { lstatSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { CONVOCATION_PHOTOS, recordings } from './src/data/convocation';
import { TESTIMONIALS } from './src/data/speqsData';
import { headers } from './vercel.json';

function publicFiles() {
  const files = new Set([
    '_headers',
    'theme.js',
    'font.css',
    'OFL.txt',
    'bricolage.woff2',
    'figtree.woff2',
    'images/logo-usim.png',
    'images/speqs-share.jpg',
    'images/anyaman.svg',
    'images/pengajian.webp',
    'images/pensyarah.webp',
    'konvo/sorotan-2026.mp4',
    'konvo/sorotan.vtt',
    ...TESTIMONIALS.map((item) => item.postImage),
  ]);
  const addStill = (name: string) => {
    files.add('konvo/' + name + '.webp');
    files.add('konvo/' + name + '-sm.webp');
  };
  for (const photo of CONVOCATION_PHOTOS) {
    if (photo.originalJpeg) files.add('konvo/' + photo.id + '.jpg');
    else addStill(photo.id);
  }
  for (const recording of recordings) {
    addStill(recording.poster);
    for (const chapter of recording.chapters) addStill(chapter.still);
  }
  return files;
}

function publishSite(): Plugin {
  return {
    name: 'speqs-public-files',
    apply: 'build',
    generateBundle() {
      // Vite normally copies the entire public directory, including ignored files.
      for (const fileName of publicFiles()) {
        if (!/^(?:[\w-]+\/)?[\w-]+(?:\.[\w-]+)?$/.test(fileName)) {
          this.error('Unexpected public filename: ' + fileName);
        }
        const file = resolve('public', fileName);
        if (!lstatSync(file).isFile())
          this.error('Expected a file: ' + fileName);
        this.emitFile({ type: 'asset', fileName, source: readFileSync(file) });
      }
    },
    transformIndexHtml(html, ctx) {
      // GitHub Pages does not serve custom response headers. Only deployable
      // meta directives belong here. Development HMR needs a different policy.
      const header = headers[0].headers.find(
        (h) => h.key === 'Content-Security-Policy',
      );
      if (!header) throw new Error('Missing content security policy');
      let policy = header.value.replace(/; frame-ancestors [^;]+/, '');
      if (!ctx.path.endsWith('/konvokesyen/index.html')) {
        policy = policy.replace(/frame-src [^;]+/, "frame-src 'none'");
      }
      return {
        html,
        tags: [
          {
            tag: 'meta',
            attrs: { 'http-equiv': 'Content-Security-Policy', content: policy },
            injectTo: 'head-prepend',
          },
        ],
      };
    },
  };
}

export default defineConfig({
  build: {
    copyPublicDir: false,
    rollupOptions: {
      input: { main: 'index.html', archive: 'konvokesyen/index.html' },
    },
  },
  plugins: [react(), tailwindcss(), publishSite()],
});
