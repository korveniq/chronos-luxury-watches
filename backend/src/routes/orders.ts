import { Router } from 'express';
import { pool } from '../db';
import { invalidate } from '../redis';
import { requireAdmin } from '../middleware/auth';
import { HttpError, wrap } from '../middleware/wrap';

const router = Router();
const STATUSES = ['Pending', 'Shipped', 'Delivered', 'Cancelled'];

router.post(
  '/',
  wrap(async (req, res) => {
    const { customerName, customerEmail, address, items } = req.body || {};
    if (!customerName || !customerEmail || !address) throw new HttpError(400, 'Name, email and address are required');
    if (!Array.isArray(items) || !items.length) throw new HttpError(400, 'Cart is empty');

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      let total = 0;
      const lines: Array<{ watchId: number; quantity: number; price: number }> = [];
      for (const item of items) {
        const watchId = Number(item.watchId);
        const quantity = Number(item.quantity);
        if (!Number.isInteger(watchId) || !Number.isInteger(quantity) || quantity < 1) {
          throw new HttpError(400, 'Invalid cart item');
        }
        const r = await client.query('SELECT price::float8 AS price, stock, brand, name FROM watches WHERE id = $1 FOR UPDATE', [watchId]);
        const w = r.rows[0];
        if (!w) throw new HttpError(404, `Watch ${watchId} not found`);
        if (w.stock < quantity) throw new HttpError(409, `Not enough stock for ${w.brand} ${w.name}`);
        await client.query('UPDATE watches SET stock = stock - $1 WHERE id = $2', [quantity, watchId]);
        total += w.price * quantity;
        lines.push({ watchId, quantity, price: w.price });
      }
      const order = await client.query(
        `INSERT INTO orders (customer_name, customer_email, address, total) VALUES ($1,$2,$3,$4)
         RETURNING id, status, total::float8 AS total, created_at`,
        [customerName, customerEmail, address, total]
      );
      for (const l of lines) {
        await client.query('INSERT INTO order_items (order_id, watch_id, quantity, price) VALUES ($1,$2,$3,$4)', [
          order.rows[0].id, l.watchId, l.quantity, l.price,
        ]);
      }
      await client.query('COMMIT');
      await invalidate('watches:*');
      res.status(201).json(order.rows[0]);
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  })
);

router.get(
  '/',
  requireAdmin,
  wrap(async (_req, res) => {
    const { rows } = await pool.query(`
      SELECT o.id, o.customer_name, o.customer_email, o.address, o.total::float8 AS total, o.status, o.created_at,
        COALESCE(json_agg(json_build_object('watchId', i.watch_id, 'name', w.brand || ' ' || w.name,
          'quantity', i.quantity, 'price', i.price::float8)) FILTER (WHERE i.id IS NOT NULL), '[]') AS items
      FROM orders o
      LEFT JOIN order_items i ON i.order_id = o.id
      LEFT JOIN watches w ON w.id = i.watch_id
      GROUP BY o.id
      ORDER BY o.created_at DESC
      LIMIT 200`);
    res.json(rows);
  })
);

router.patch(
  '/:id/status',
  requireAdmin,
  wrap(async (req, res) => {
    const id = Number(req.params.id);
    const { status } = req.body || {};
    if (!Number.isInteger(id)) throw new HttpError(400, 'Invalid id');
    if (!STATUSES.includes(status)) throw new HttpError(400, 'Invalid status');
    const { rows } = await pool.query('UPDATE orders SET status = $1 WHERE id = $2 RETURNING id, status', [status, id]);
    if (!rows[0]) throw new HttpError(404, 'Order not found');
    await invalidate('stats:*');
    res.json(rows[0]);
  })
);

export default router;
