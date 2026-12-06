/** Selection is local and never grants permission to act on business records. */
export function togglePageSelection(
  selected: readonly string[],
  pageKeys: readonly string[],
  checked: boolean,
): string[] {
  const next = new Set(selected);
  for (const key of pageKeys) {
    if (checked) next.add(key);
    else next.delete(key);
  }
  return [...next];
}