export function toneFor(id) {
  if (typeof id === 'number' && Number.isFinite(id)) {
    return (id % 4) + 1;
  }

  const text = String(id ?? '');
  let hash = 0;
  for (let index = 0; index < text.length; index += 1) {
    hash = (hash * 31 + text.charCodeAt(index)) % 4;
  }
  return hash + 1;
}
