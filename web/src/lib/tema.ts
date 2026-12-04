// Papel por padrao; modo noite so quando a pessoa escolhe.
const KEY = 'voxcraft-tema';
export function temaSalvo(): 'papel' | 'noite' {
  try { return localStorage.getItem(KEY) === 'noite' ? 'noite' : 'papel'; } catch { return 'papel'; }
}
export function aplicarTema(t: 'papel' | 'noite') {
  document.documentElement.classList.toggle('noite', t === 'noite');
  try { localStorage.setItem(KEY, t); } catch { /* sem armazenamento */ }
}
