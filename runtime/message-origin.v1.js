export const MESSAGE_ORIGIN_PREFIX = '@cordisx/message/1 '
const fields = ['source', 'sender', 'chat']
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const printable = value =>
  typeof value === 'string' && value.length <= 160 && value.trim().length > 0
  && !/[\p{Cc}\p{Cf}\p{Cs}\u2028\u2029]/u.test(value)

/** Read a bounded first line without altering the original message or exposing extension fields. */
export function parseOriginMessage(raw) {
  if (typeof raw !== 'string') throw new TypeError('Expected message text')
  const plain = { raw, body: raw }
  if (!raw.startsWith(MESSAGE_ORIGIN_PREFIX)) return plain
  const end = raw.slice(0, 4097).indexOf('\n')
  if (end < 0) return plain
  try {
    const header = JSON.parse(raw.slice(MESSAGE_ORIGIN_PREFIX.length, end))
    if (!record(header) || !Object.hasOwn(header, 'source')) return plain
    const metadata = {}
    for (const field of fields) {
      if (!Object.hasOwn(header, field)) continue
      const value = header[field]
      if (!record(value) || !Object.hasOwn(value, 'id') || !printable(value.id)) return plain
      const labeled = Object.hasOwn(value, 'label')
      if (labeled && !printable(value.label)) return plain
      metadata[field] = labeled ? { id: value.id, label: value.label } : { id: value.id }
    }
    return { raw, body: raw.slice(end + 1), metadata }
  } catch {
    return plain
  }
}

/** Serialize data provided by a producer. Use the original raw text when forwarding unknown extensions. */
export function serializeOriginMessage(metadata, body) {
  if (typeof body !== 'string') throw new TypeError('Expected message text')
  const raw = MESSAGE_ORIGIN_PREFIX + JSON.stringify(metadata) + '\n' + body
  if (!parseOriginMessage(raw).metadata) throw new TypeError('Invalid message header')
  return raw
}
