const ALLOWED_PROTOCOLS = [
  'http:',
  'https:',
  'mailto:',
  'tel:',
  'sms:',
] as const

function isAllowedAbsoluteUrlProtocol(protocol: string): boolean {
  return ALLOWED_PROTOCOLS.includes(
    protocol as (typeof ALLOWED_PROTOCOLS)[number]
  )
}

export function isSafeLinkUrl(raw: string): boolean {
  const value = raw.trim()
  if (!value) return false
  if (value.startsWith('/') || value.startsWith('#')) return true

  try {
    const parsed = new URL(value)
    return isAllowedAbsoluteUrlProtocol(parsed.protocol)
  } catch {
    return false
  }
}

export function sanitizeEditorHtml(html: string): string {
  if (!html.trim()) return html
  if (globalThis.window === undefined) return html

  const parser = new DOMParser()
  const doc = parser.parseFromString(html, 'text/html')

  doc
    .querySelectorAll('script, style, iframe, object, embed, link, meta')
    .forEach(node => node.remove())

  doc.querySelectorAll('*').forEach(element => {
    const attributes = [...element.attributes]
    attributes.forEach(attr => {
      const name = attr.name.toLowerCase()
      const value = attr.value.trim()

      if (name.startsWith('on')) {
        element.removeAttribute(attr.name)
        return
      }

      if (name === 'href' || name === 'src') {
        const lower = value.toLowerCase()
        if (
          lower.startsWith('javascript:') ||
          lower.startsWith('vbscript:') ||
          lower.startsWith('data:')
        ) {
          element.removeAttribute(attr.name)
          return
        }
        if (name === 'href' && value && !isSafeLinkUrl(value)) {
          element.removeAttribute(attr.name)
        }
      }
    })
  })

  return doc.body.innerHTML
}
