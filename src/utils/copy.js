import toast from 'react-hot-toast';

// The older copy method: still works where the clipboard API is missing or refused (plain http, some embedded browsers).
function oldCopy(text) {
  const t = Object.assign(document.createElement('textarea'), { value: text });
  t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;opacity:0';
  document.body.append(t); t.select();
  try { return document.execCommand('copy'); } finally { t.remove(); }
}

// Copy text and say whether it worked.
export async function copyText(text, done = 'Link copied') {
  let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; } catch { ok = oldCopy(text); }
  if (ok) toast.success(done); else toast.error('Could not copy. Select the link and copy it yourself.');
}
