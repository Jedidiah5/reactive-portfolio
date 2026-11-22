import { resolve } from 'node:path';
import { defineConfig } from 'vite';

/* Mirror vercel.json so /demo/<slug> (no trailing slash) serves index.html
   in `vite` and `vite preview` the same way production does. */
function demoSlugRewrite() {
  const rewrite = (req, _res, next) => {
    const url = req.url || '';
    const path = url.split('?')[0];
    if (/^\/demo\/[^/]+$/.test(path) && path !== '/demo/_shared') {
      req.url = `${path}/index.html${url.includes('?') ? `?${url.split('?')[1]}` : ''}`;
    }
    next();
  };
  return {
    name: 'demo-slug-rewrite',
    configureServer(server) {
      server.middlewares.use(rewrite);
    },
    configurePreviewServer(server) {
      server.middlewares.use(rewrite);
    },
  };
}

export default defineConfig({
  plugins: [demoSlugRewrite()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        hackathons: resolve(__dirname, 'hackathons.html'),
      },
    },
  },
});
