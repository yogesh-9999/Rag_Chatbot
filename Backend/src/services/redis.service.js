import { createClient } from "redis";

const redisClient = createClient({
  url: process.env.REDIS_URL,
});

redisClient.on("connect", () => {
  console.log("✅ Redis Connected Successfully");
});

redisClient.on("error", (error) => {
  console.error("❌ Redis Error Encountered:", error);
});

/**
 * Initialize Redis connection
 */
export async function connectRedis() {
  if (!redisClient.isOpen) {
    await redisClient.connect();
    console.log("⚡ Primary Redis connection pipeline established.");
  }
}

/**
 * Generate cache key
 */
export function generateQueryCacheKey(userId, query) {
  return `query:${userId}:${query.trim().toLowerCase()}`;
}

/**
 * Get cached query response
 */
export async function getCachedQuery(userId, query) {
  const key = generateQueryCacheKey(userId, query);
  const cachedData = await redisClient.get(key);

  if (cachedData) {
    console.log(`💾 Cache HIT: Retrieved data successfully for key [${key}]`);
    return JSON.parse(cachedData);
  }

  console.log(`🔍 Cache MISS: No record found for key [${key}]`);
  return null;
}

/**
 * Save query response with TTL
 */
export async function cacheQueryResponse({ userId, query, answer }) {
  const key = generateQueryCacheKey(userId, query);

  await redisClient.set(
    key,
    JSON.stringify({
      userId,
      query,
      answer,
      cachedAt: new Date(),
    }),
    {
      EX: 3600, // 1 hour
    }
  );

  console.log(`📝 Cache WRITE: Successfully saved response for key [${key}] (TTL: 1 hour)`);
}

/**
 * Delete specific cache
 */
export async function clearCachedQuery(userId, query) {
  const key = generateQueryCacheKey(userId, query);
  await redisClient.del(key);
  
  console.log(`🗑️ Cache PURGE: Single key evicted [${key}]`);
}

/**
 * Clear all cache for a user
 */
export async function clearUserCache(userId) {
  const pattern = `query:${userId}:*`;
  const keys = await redisClient.keys(pattern);

  if (keys.length) {
    await redisClient.del(keys);
    console.log(`🧹 Cache FLUSH: Cleared ${keys.length} cache keys matching pattern [${pattern}]`);
  } else {
    console.log(`🧹 Cache FLUSH: No keys found to clear for pattern [${pattern}]`);
  }
}

export default redisClient;