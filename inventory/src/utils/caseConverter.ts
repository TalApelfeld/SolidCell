export function toCamelCase(row: Record<string, any>) {
  const out: Record<string, any> = {};
  for (const key in row) {
    let camelKey = key.replace(/_([a-z])/g, (_, c) => c.toUpperCase());

    // Normalize acronyms
    camelKey = camelKey
      .replace(/Id$/, "ID")
      .replace(/Ram$/, "RAM")
      .replace(/Ils$/, "ILS");

    out[camelKey] = row[key];
  }
  return out;
}
