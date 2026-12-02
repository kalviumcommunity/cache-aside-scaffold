
import { redis } from "../redis.js";

export const invalidate = {
  // A new post changes the feed.
  // Incrementing the version makes all old feed cache keys obsolete.
  onNewPost: async () => {
    await redis.incr("posts:feed:ver");
  },

  // A profile edit clears only that user's cached profile.
  onProfileEdit: async (userId) => {
    await redis.del("user:" + userId);
  },
};

