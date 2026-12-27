// Junta js/core.js, js/store.js e js/app.js em granu.js, um script comum.
// Assim o index.html abre com dois cliques: navegadores bloqueiam módulos em arquivos locais.
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const ler = n => readFileSync(new URL(`js/${n}.js`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
export function montar() {
  const nomes = s => [...s.matchAll(/^export (?:const|function) (\w+)/gm)].map(m => m[1]).join(', ');
  const corpo = s => s.replace(/^import .*\n/gm, '').replace(/^export /gm, '');
  const core = ler('core'), store = ler('store'), app = ler('app');
  return `// Gerado por montar.mjs. Edite os arquivos da pasta js e rode: npm run montar\n(() => {\n'use strict';\n`
    + `const C = (() => {\n${corpo(core)}\nreturn { ${nomes(core)} };\n})();\n`
    + `const { carregar, salvar, aoMudarEmOutraAba } = (() => {\nconst { estadoInicial, validarEstado } = C;\n${corpo(store)}\nreturn { ${nomes(store)} };\n})();\n`
    + `${corpo(app)}\n})();\n`;
}
// A pasta publicar tem só o que vai para a internet.
function publicar() {
  mkdirSync(new URL('publicar/', import.meta.url), { recursive: true });
  for (const f of ['index.html', 'styles.css', 'granu.js', 'sw.js', 'icon.svg', 'manifest.webmanifest', 'icones']) cpSync(new URL(f, import.meta.url), new URL(`publicar/${f}`, import.meta.url), { recursive: true });
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { writeFileSync(new URL('granu.js', import.meta.url), montar()); publicar(); console.log('granu.js e pasta publicar prontos'); }
