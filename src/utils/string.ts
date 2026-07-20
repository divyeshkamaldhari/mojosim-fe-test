/**
 * Capitalizes the first alphabetical character in a string.
 * Useful for capitalizing text that might start with symbols or HTML tags.
 */
export function capitalizeFirstLetter(text: string | null | undefined): string {
  if (!text) return text ?? ''

  // Find the first letter (including Unicode letters) and capitalize it
  // We use the 'u' flag for Unicode support and '\p{L}' for any letter.
  return text.replace(/(\p{L})/u, match => match.toUpperCase())
}
