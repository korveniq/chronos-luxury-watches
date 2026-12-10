import { Router } from 'express';
import { pool } from '../db';
import { redis } from '../redis';
import { requireAdmin } from '../middleware/auth';
import { wrap } from '../middleware/wrap';

const router = Router();

router.get(
  '/',
  requireAdmin,
  wrap(async (_req, res) => {
    const key = 'stats:dashboard';
    const hit = await redis.get(key);
    if (hit) return res.json(JSON.parse(hit));

    const totals = await pool.query(`
      SELECT
        (SELECT COALESCE(SUM(total) FILTER (WHERE status <> 'Cancelled'), 0)::float8 FROM orders) AS revenue,
        (SELECT COUNT(*)::int FROM orders) AS orders,
        (SELECT COUNT(*)::int FROM orders WHERE status = 'Pending') AS pending,
        (SELECT COUNT(*)::int FROM watches) AS watches,
        (SELECT COUNT(*)::int FROM watches WHERE stock <= 2) AS low_stock`);
    const recent = await pool.query(
      `SELECT id, customer_name, total::float8 AS total, status, created_at FROM orders ORDER BY created_at DESC LIMIT 6`
    );
    const daily = await pool.query(`
      SELECT to_char(d::date, 'Mon DD') AS day, COALESCE(SUM(o.total), 0)::float8 AS sales
      FROM generate_series(CURRENT_DATE - INTERVAL '6 days', CURRENT_DATE, INTERVAL '1 day') d
      LEFT JOIN orders o ON o.created_at::date = d::date AND o.status <> 'Cancelled'
      GROUP BY d ORDER BY d`);
    const brands = await pool.query(`
      SELECT w.brand, COALESCE(SUM(i.quantity * i.price), 0)::float8 AS revenue
      FROM order_items i JOIN watches w ON w.id = i.watch_id
      GROUP BY w.brand ORDER BY revenue DESC LIMIT 5`);

    const data = { totals: totals.rows[0], recent: recent.rows, daily: daily.rows, topBrands: brands.rows };
    await redis.set(key, JSON.stringify(data), 'EX', 30);
    res.json(data);
  })
);

export default router;
