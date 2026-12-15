import "@fastify/jwt";

export interface JwtPayload {
  sub: string;
  email: string;
  /** Distinguishes an access token from a refresh token - see AuthController. */
  type?: "access" | "refresh";
  /** Only on refresh tokens - what AuthController.logout() revokes. */
  jti?: string;
}

declare module "@fastify/jwt" {
  interface FastifyJWT {
    payload: JwtPayload;
    user: JwtPayload;
  }
}
