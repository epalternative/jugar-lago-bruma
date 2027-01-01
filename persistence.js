// Cada pestaña solo puede reemplazar la versión que leyó o escribió por última vez.
function openLagoStore(key, valid, notify) {
  let previous, value, blocked = false;
  try {
    previous = localStorage.getItem(key);
    if (previous !== null) {
      const parsed = JSON.parse(previous);
      if (!valid(parsed)) throw new Error('Formato incompatible');
      value = parsed;
    }
  } catch {
    blocked = true;
    notify('read');
  }

  function current() {
    if (blocked) return false;
    try {
      if (localStorage.getItem(key) === previous) return true;
      blocked = true;
      notify('conflict');
    } catch {
      notify('write');
    }
    return false;
  }

  function write(data) {
    if (!current()) return false;
    try {
      const next = JSON.stringify(data);
      if (next !== previous) localStorage.setItem(key, next);
      previous = next;
      notify('');
      return true;
    } catch {
      notify('write');
      return false;
    }
  }
  return { value, current, write };
}
