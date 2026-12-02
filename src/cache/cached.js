
import { redis } from "../redis.js";

export async function cached(key, ttl, fetcher) {
  // Step 1: Check Redis cache first
  const cachedValue = await redis.get(key);

  if (cachedValue !== null) {
    return JSON.parse(cachedValue);
  }

  // Step 2: Try to acquire a lock
  const got = await redis.set("lock:" + key, "1", "NX", "EX", 5);

  if (got) {
    try {
      // Step 3: Only the lock owner fetches from the database
      const data = await fetcher();

      // Step 4: Store the result in Redis with the given TTL
      await redis.set(key, JSON.stringify(data), "EX", ttl);

      return data;
    } finally {
      // Step 5: Always release the lock
      await redis.del("lock:" + key);
    }
  }

  // Step 6: Another request has the lock. Wait and check again.
  await new Promise((resolve) => setTimeout(resolve, 50));

  const valueAfterWait = await redis.get(key);

  if (valueAfterWait !== null) {
    return JSON.parse(valueAfterWait);
  }

  // Step 7: If the cache is still empty, fetch as a fallback
  return fetcher();
}
