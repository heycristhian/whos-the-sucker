import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";

// Permite usar TypeScript dentro dos arquivos .svelte.
export default {
  preprocess: vitePreprocess(),
};
