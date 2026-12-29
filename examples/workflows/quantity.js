// The text model preserves the spelling until the user submits.
export function quantityChange(raw, dirty) {
  if (!dirty) return {}
  if (typeof raw !== 'string') throw new TypeError('Expected text')
  const text = raw.trim()
  if (!text) return { quantity: null }
  const n = Number(text)
  if (!/^[0-9]+$/.test(text) || !Number.isSafeInteger(n)) {
    throw new RangeError('Invalid quantity')
  }
  return { quantity: n }
}
