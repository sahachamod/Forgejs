import type { Redis } from "ioredis";
import type { Session } from "fastify";

type Callback = (err?: unknown) => void;
type CallbackSession = (err: unknown, result?: Session | null) => void;

const METADATA_KEY = "__fastifySessionMetadata";
const PREFIX = "sess:";

function ttlSeconds(session: Session, fallbackSec: number): number {
  const cookie = session.cookie as { expires?: Date | string | null; maxAge?: number } | undefined;
  if (cookie?.expires) {
    const ms = new Date(cookie.expires).getTime() - Date.now();
    return Math.max(1, Math.ceil(ms / 1000));
  }
  if (typeof cookie?.maxAge === "number") {
    return Math.max(1, Math.ceil(cookie.maxAge / 1000));
  }
  return fallbackSec;
}

// Fails (returns 0) instead of overwriting if the stored session's generation has moved
// on since it was read - same compare-and-swap contract @fastify/session's MemoryStore
// implements, done atomically in Redis via a Lua script so it still holds with more than
// one API process reading/writing the same session concurrently.
const COMPARE_AND_SET_SCRIPT = `
local current = redis.call('GET', KEYS[1])
if not current then return 0 end
local decoded = cjson.decode(current)
local metadata = decoded['${METADATA_KEY}']
local generation = metadata and metadata['generation'] or ARGV[1]
if generation ~= ARGV[2] then return 0 end
if tonumber(ARGV[4]) > 0 then
  redis.call('SET', KEYS[1], ARGV[3], 'EX', ARGV[4])
else
  redis.call('SET', KEYS[1], ARGV[3])
end
return 1
`;

/**
 * Redis-backed session store - sessions survive a restart and are shared across
 * every API instance, so `--auth session` scales horizontally the same way the
 * job queue and cache already do. Falls back to nothing: Redis is already a hard
 * requirement of every generated project (queue + cache), so this adds no new
 * infrastructure dependency.
 */
export class RedisSessionStore {
  constructor(
    private redis: Redis,
    private fallbackTtlSec: number
  ) {}

  private key(sessionId: string): string {
    return PREFIX + sessionId;
  }

  set(sessionId: string, session: Session, callback: Callback): void {
    const ttl = ttlSeconds(session, this.fallbackTtlSec);
    this.redis
      .set(this.key(sessionId), JSON.stringify(session), "EX", ttl)
      .then(() => callback())
      .catch(callback);
  }

  get(sessionId: string, callback: CallbackSession): void {
    this.redis
      .get(this.key(sessionId))
      .then((raw) => callback(null, raw ? (JSON.parse(raw) as Session) : null))
      .catch((err) => callback(err));
  }

  compareAndSet(sessionId: string, expectedGeneration: string, session: Session, callback: Callback): void {
    const ttl = ttlSeconds(session, this.fallbackTtlSec);
    this.redis
      .eval(COMPARE_AND_SET_SCRIPT, 1, this.key(sessionId), sessionId, expectedGeneration, JSON.stringify(session), String(ttl))
      .then((result) => {
        if (result === 0) {
          const error = new Error("The session does not exist or has changed") as Error & { code?: string };
          error.code = "ENOENT";
          callback(error);
          return;
        }
        callback();
      })
      .catch(callback);
  }

  destroy(sessionId: string, callback: Callback): void {
    this.redis
      .del(this.key(sessionId))
      .then(() => callback())
      .catch(callback);
  }
}
