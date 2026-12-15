/**
 * Resources shape a model/row into the exact object sent back over HTTP -
 * drop internal fields (password hashes, soft-delete flags), rename/derive
 * others.
 */
export function exampleResource(row: { id: string | number; name: string; internalFlag?: boolean }) {
  return {
    id: row.id,
    name: row.name,
  };
}
