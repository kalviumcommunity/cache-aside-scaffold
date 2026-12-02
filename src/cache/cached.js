
import { redis } from "../redis.js";

const sleep = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

export async function cached(key, ttl, fetcher) {
  // 1. Check Redis cache
  const cachedData = await redis.get(key);

  if (cachedData) {
    return JSON.parse(cachedData);
  }

  // 2. Try to acquire the stampede lock
  const lockKey = "lock:" + key;

  const got = await redis.set(
    lockKey,
    "1",
    "NX",
    "EX",
    5
  );

  // 3. If lock acquired, fetch data
  if (got) {
    try {
      const data = await fetcher();

      // Store data with TTL
      await redis.set(
        key,
        JSON.stringify(data),
        "EX",
        ttl
      );

      return data;
    } finally {
      await redis.del(lockKey);
    }
  }

  // 4. Another request has the lock; wait and retry cache
  await sleep(50);

  const data = await redis.get(key);

  if (data) {
    return JSON.parse(data);
  }

  // 5. Fallback if cache is still empty
  return fetcher();
}
