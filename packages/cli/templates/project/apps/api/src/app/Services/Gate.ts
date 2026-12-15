export class ForbiddenError extends Error {
  statusCode = 403;

  constructor(message = "This action is unauthorized.") {
    super(message);
  }
}

/** Throws ForbiddenError (-> 403, via the global error handler) if `rule` is false. */
export function authorize(rule: boolean, message?: string): void {
  if (!rule) throw new ForbiddenError(message);
}
