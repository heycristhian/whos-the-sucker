import { fileURLToPath } from "node:url";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vitest/config";

const caminho = (pasta: string) => fileURLToPath(new URL(pasta, import.meta.url));

export default defineConfig({
  root: caminho("./cliente"),
  // A raiz do Vite é cliente/, então o svelte.config.js (na raiz do projeto) é indicado aqui.
  plugins: [svelte({ configFile: caminho("./svelte.config.js") })],
  build: {
    outDir: caminho("./dist"),
    emptyOutDir: true,
  },
  server: {
    fs: {
      // Só estas pastas podem ser servidas no desenvolvimento. Assim ninguém na rede
      // consegue baixar servidor/perguntas.json com as respostas (research.md §8).
      strict: true,
      allow: [caminho("./cliente"), caminho("./compartilhado"), caminho("./node_modules")],
    },
  },
  test: {
    root: caminho("./"),
    include: ["testes/**/*.test.ts"],
    passWithNoTests: true,
  },
});
