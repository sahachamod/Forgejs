import type { AuthUser } from "../../types/contracts.js";

/**
 * Plain static methods, not a framework construct - call `UserPolicy.view(actor, target)`
 * and pass the result to `authorize()` from Services/Gate.ts. /api/auth/me only ever
 * returns the caller's own record, so this always passes there; a resource with other
 * people's data (e.g. `/posts/:id`) is where actor and target would actually differ.
 */
export class UserPolicy {
  static view(actor: AuthUser, target: AuthUser): boolean {
    return actor.id === target.id;
  }
}
