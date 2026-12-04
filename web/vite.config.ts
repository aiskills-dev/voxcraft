import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

// base relativo: funciona no GitHub Pages (/voxcraft/) e em qualquer pasta.
export default defineConfig({ base: './', plugins: [svelte()], test: { environment: 'node' } });
