/**
 * True when `html` contains visible text after stripping tags and whitespace
 * (matches admin TipTap checks: empty docs like `<p></p>` are treated as empty).
 *
 * Use to decide whether to render CMS HTML or fall back to translations/static copy.
 */
export function hasVisibleRichText(html: string | null | undefined): boolean {
  if (html == null) return false

  return (
    html
      .replaceAll(/<[^>]*>/g, ' ')
      .replaceAll(/&nbsp;/gi, ' ')
      .replaceAll(/\s+/g, ' ')
      .trim().length > 0
  )
}
