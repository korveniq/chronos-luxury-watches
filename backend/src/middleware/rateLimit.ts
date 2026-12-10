import { NextFunction, Request, Response } from 'express';
import { redis } from '../redis';

const LIMIT = 300;
const WINDOW_SECONDS = 60;

export async function rateLimit(req: Request, res: Response, next: NextFunction) {
  try {
    const key = `rl:${req.ip}`;
    const count = await redis.incr(key);
    if (count === 1) await redis.expire(key, WINDOW_SECONDS);
    if (count > LIMIT) return res.status(429).json({ error: 'Too many requests' });
  } catch {
    // Redis unavailable: do not block requests
  }
  next();
}
