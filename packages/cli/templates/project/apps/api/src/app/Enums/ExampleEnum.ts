/** A plain union is usually enough - only reach for a real `enum` if you need reverse lookups. */
export type ExampleStatus = "pending" | "active" | "archived";
