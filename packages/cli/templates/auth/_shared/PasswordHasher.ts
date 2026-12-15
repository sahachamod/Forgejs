import { randomBytes } from "node:crypto";
import { argon2id, argon2Verify } from "hash-wasm";

/**
 * OWASP-recommended baseline for argon2id on a general-purpose server
 * (m=19 MiB, t=2, p=1). Raise memorySize if your deploy target has the RAM.
 */
const ARGON2_OPTIONS = {
  iterations: 2,
  parallelism: 1,
  memorySize: 19456,
  hashLength: 32,
} as const;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  return argon2id({
    password,
    salt,
    ...ARGON2_OPTIONS,
    outputType: "encoded",
  });
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return argon2Verify({ password, hash });
}

/**
 * A fixed, precomputed argon2id hash of a constant placeholder - not any real user's
 * password. Verify against this when a login's email doesn't match a user, so the
 * response takes the same argon2id-verify time either way. Without it, a lookup miss
 * returns in microseconds while a wrong-password-for-a-real-user attempt pays the full
 * hash cost, letting an attacker time /api/auth/login to enumerate which emails are
 * registered.
 */
export const DUMMY_PASSWORD_HASH = "$argon2id$v=19$m=19456,t=2,p=1$Zm9yZ2Vqc2R1bW15c2FsdA$Yp8QZh6s+cfn+EZ6lMcEU7NMBCEe94XeXlzezsdxSwc";
