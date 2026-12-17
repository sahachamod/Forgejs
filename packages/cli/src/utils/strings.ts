/**
 * Every make:* generator and `forgejs new` turn a user-supplied name into a class name,
 * a file path, and a table/collection name via string interpolation with no escaping -
 * so the name itself is the only gate. Anything outside this allowlist (quotes, parens,
 * backticks, "/", "..", semicolons, etc.) could otherwise break out of a string literal in
 * generated source (code injection on `forgejs db:migrate`) or escape the intended output
 * directory (arbitrary file write/overwrite). Letters, digits, spaces, "-", and "_" are
 * all that's ever needed for a class/file/table name.
 */
export function assertSafeName(name: string, kind = "name"): void {
  if (!name || !/^[A-Za-z0-9 _-]+$/.test(name)) {
    throw new Error(
      `Invalid ${kind} "${name}" - only letters, digits, spaces, "-", and "_" are allowed (no "/", ".", quotes, or other punctuation).`
    );
  }
}

export function toPascalCase(input: string): string {
  return input
    .replace(/[-_\s]+(.)?/g, (_, c) => (c ? c.toUpperCase() : ""))
    .replace(/^(.)/, (c) => c.toUpperCase());
}

export function toCamelCase(input: string): string {
  const pascal = toPascalCase(input);
  return pascal.charAt(0).toLowerCase() + pascal.slice(1);
}

export function toKebabCase(input: string): string {
  return input
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[\s_]+/g, "-")
    .toLowerCase();
}

export function toSnakeCase(input: string): string {
  return toKebabCase(input).replace(/-/g, "_");
}

export function toTableName(input: string): string {
  const kebab = toKebabCase(input);
  const snake = kebab.replace(/-/g, "_");
  return snake.endsWith("s") ? snake : `${snake}s`;
}
