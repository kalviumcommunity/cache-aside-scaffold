
import { redis } from "../redis.js";

export const invalidate = {
  // Invalidate all feed pages by increasing the version
  onNewPost: async () => {
    await redis.incr("posts:feed:ver");
  },

  // Invalidate only the edited user's profile
  onProfileEdit: async (userId) => {
    await redis.del("user:" + userId);
  },
};
