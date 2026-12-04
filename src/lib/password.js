/** A strong random password (letters + digits + a few symbols) for the admin's "Generate" button. Uses the browser's CSPRNG. */
export function generatePassword(length = 14) {
  const L = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'
  const D = '23456789'
  const S = '#$%&*+-?@'
  const all = L + D + S
  const pick = (set) => set[crypto.getRandomValues(new Uint32Array(1))[0] % set.length]
  const chars = [pick(L), pick(L), pick(D), pick(D), pick(S)]
  while (chars.length < length) chars.push(pick(all))
  for (let i = chars.length - 1; i > 0; i--) {
    const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1)
    ;[chars[i], chars[j]] = [chars[j], chars[i]]
  }
  return chars.join('')
}
