import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    modulePreload: false,
    rolldownOptions: {
      input: ['index.html', 'refiniq.html', 'fabelspur.html', 'digital-uzwil.html'],
    },
  },
});
