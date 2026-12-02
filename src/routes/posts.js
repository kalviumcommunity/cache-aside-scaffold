
import { Router } from "express";
import { prisma, slowQuery } from "../db.js";
import { cached } from "../cache/cached.js";
import { invalidate } from "../cache/invalidation.js";
import { redis } from "../redis.js";

const router = Router();

// READ: GET /posts/feed?page=1&sort=new|hot
router.get("/posts/feed", async (req, res) => {
  const page = Number(req.query.page ?? 1);
  const sort = req.query.sort === "hot" ? "hot" : "new";

  // Get the current feed version
  const version = await redis.get("posts:feed:ver") ?? "0";

  // Include version, page, and sort in the cache key
  const key = `posts:feed:v${version}:page:${page}:sort:${sort}`;

  const feed = await cached(key, 60, async () => {
    await slowQuery();

    return prisma.post.findMany({
      orderBy: sort === "hot" ? { likes: "desc" } : { createdAt: "desc" },
      skip: (page - 1) * 20,
      take: 20,
      include: { author: true },
    });
  });

  res.json(feed);
});

// WRITE: POST /posts
router.post("/posts", async (req, res) => {
  const post = await prisma.post.create({ data: req.body });

  // Invalidate the feed after creating a post
  await invalidate.onNewPost();

  res.status(201).json(post);
});

export default router;
