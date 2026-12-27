// Único lugar que sabe onde os dados moram. Para ter contas e nuvem, troca-se só este arquivo.
import { estadoInicial, validarEstado } from './core.js';
const CHAVE = 'granu.v1';
export function carregar() {
  const cru = localStorage.getItem(CHAVE);
  if (cru === null) return { estado: estadoInicial(), problema: false };
  let e = null;
  try { e = validarEstado(JSON.parse(cru)); } catch { /* tratado abaixo */ }
  if (e) return { estado: e, problema: false };
  localStorage.setItem(`${CHAVE}.danificado.${Date.now()}`, cru); // nunca joga fora o que a pessoa anotou
  return { estado: estadoInicial(), problema: true };
}
export function salvar(estado) {
  try { localStorage.setItem(CHAVE, JSON.stringify(estado)); return true; } catch { return false; }
}
export const aoMudarEmOutraAba = fn => addEventListener('storage', e => { if (e.key === CHAVE) fn(); });
