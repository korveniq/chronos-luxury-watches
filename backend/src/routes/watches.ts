import { Router } from 'express';
import { pool } from '../db';
import { invalidate, redis } from '../redis';
import { requireAdmin } from '../middleware/auth';
import { HttpError, wrap } from '../middleware/wrap';

const router = Router();
const CACHE_TTL = 60;

const COLS = `id, brand, name, description, price::float8 AS price, movement, material,
  diameter_mm, water_resistance_m, image_url, stock, featured, created_at`;

const MOVEMENTS = ['Automatic', 'Manual', 'Quartz'];
const MATERIALS = ['Gold', 'Steel', 'Titanium', 'Platinum'];

function validate(body: any, partial = false) {
  const out: Record<string, unknown> = {};
  const fields: Array<[string, string]> = [
    ['brand', 'string'], ['name', 'string'], ['description', 'string'], ['price', 'number'],
    ['movement', 'string'], ['material', 'string'], ['diameter_mm', 'number'],
    ['water_resistance_m', 'number'], ['image_url', 'string'], ['stock', 'number'], ['featured', 'boolean'],
  ];
  for (const [key, type] of fields) {
    let v = body?.[key];
    if (v === undefined || v === null || v === '') {
      if (!partial && ['brand', 'name', 'price', 'movement', 'material'].includes(key)) {
        throw new HttpError(400, `Field "${key}" is required`);
      }
      continue;
    }
    if (type === 'number') v = Number(v);
    if (type === 'number' && Number.isNaN(v)) throw new HttpError(400, `Field "${key}" must be a number`);
    out[key] = v;
  }
  if (out.movement && !MOVEMENTS.includes(out.movement as string)) throw new HttpError(400, 'Invalid movement');
  if (out.material && !MATERIALS.includes(out.material as string)) throw new HttpError(400, 'Invalid material');
  if (typeof out.price === 'number' && out.price < 0) throw new HttpError(400, 'Price must be >= 0');
  if (typeof out.stock === 'number' && out.stock < 0) throw new HttpError(400, 'Stock must be >= 0');
  return out;
}

router.get(
  '/meta',
  wrap(async (_req, res) => {
    const key = 'watches:meta';
    const hit = await redis.get(key);
    if (hit) return res.json(JSON.parse(hit));
    const brands = await pool.query('SELECT DISTINCT brand FROM watches ORDER BY brand');
    const range = await pool.query('SELECT COALESCE(MIN(price),0)::float8 AS min, COALESCE(MAX(price),0)::float8 AS max FROM watches');
    const data = { brands: brands.rows.map((r) => r.brand), movements: MOVEMENTS, materials: MATERIALS, price: range.rows[0] };
    await redis.set(key, JSON.stringify(data), 'EX', CACHE_TTL);
    res.json(data);
  })
);

router.get(
  '/',
  wrap(async (req, res) => {
    const key = 'watches:list:' + JSON.stringify(req.query);
    const hit = await redis.get(key);
    if (hit) {
      res.setHeader('X-Cache', 'HIT');
      return res.json(JSON.parse(hit));
    }
    const q = req.query as unknown as Record<string, string | undefined>;
    const page = Math.max(1, Number(q.page) || 1);
    const limit = Math.min(48, Math.max(1, Number(q.limit) || 12));
    const where: string[] = [];
    const params: unknown[] = [];
    const add = (sql: string, value: unknown) => {
      params.push(value);
      where.push(sql.replace(/\?/g, '$' + params.length));
    };
    if (q.brand) add('brand = ?', q.brand);
    if (q.movement) add('movement = ?', q.movement);
    if (q.material) add('material = ?', q.material);
    if (q.minPrice) add('price >= ?', Number(q.minPrice));
    if (q.maxPrice) add('price <= ?', Number(q.maxPrice));
    if (q.featured === 'true') where.push('featured = TRUE');
    if (q.q) add('(name ILIKE ? OR brand ILIKE ?)', `%${q.q}%`);
    const whereSql = where.length ? 'WHERE ' + where.join(' AND ') : '';
    const orderSql =
      q.sort === 'price_asc' ? 'ORDER BY price ASC' : q.sort === 'price_desc' ? 'ORDER BY price DESC' : 'ORDER BY created_at DESC, id DESC';

    const count = await pool.query(`SELECT COUNT(*)::int AS total FROM watches ${whereSql}`, params);
    const total: number = count.rows[0].total;
    const rows = await pool.query(
      `SELECT ${COLS} FROM watches ${whereSql} ${orderSql} LIMIT ${limit} OFFSET ${(page - 1) * limit}`,
      params
    );
    const data = { items: rows.rows, total, page, pages: Math.max(1, Math.ceil(total / limit)) };
    await redis.set(key, JSON.stringify(data), 'EX', CACHE_TTL);
    res.setHeader('X-Cache', 'MISS');
    res.json(data);
  })
);

router.get(
  '/:id',
  wrap(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) throw new HttpError(400, 'Invalid id');
    const { rows } = await pool.query(`SELECT ${COLS} FROM watches WHERE id = $1`, [id]);
    if (!rows[0]) throw new HttpError(404, 'Watch not found');
    res.json(rows[0]);
  })
);

router.post(
  '/',
  requireAdmin,
  wrap(async (req, res) => {
    const d = validate(req.body);
    const keys = Object.keys(d);
    const { rows } = await pool.query(
      `INSERT INTO watches (${keys.join(',')}) VALUES (${keys.map((_, i) => '$' + (i + 1)).join(',')}) RETURNING ${COLS}`,
      keys.map((k) => d[k])
    );
    await invalidate('watches:*');
    res.status(201).json(rows[0]);
  })
);

router.put(
  '/:id',
  requireAdmin,
  wrap(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) throw new HttpError(400, 'Invalid id');
    const d = validate(req.body, true);
    const keys = Object.keys(d);
    if (!keys.length) throw new HttpError(400, 'Nothing to update');
    const { rows } = await pool.query(
      `UPDATE watches SET ${keys.map((k, i) => `${k} = $${i + 1}`).join(', ')} WHERE id = $${keys.length + 1} RETURNING ${COLS}`,
      [...keys.map((k) => d[k]), id]
    );
    if (!rows[0]) throw new HttpError(404, 'Watch not found');
    await invalidate('watches:*');
    res.json(rows[0]);
  })
);

router.delete(
  '/:id',
  requireAdmin,
  wrap(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) throw new HttpError(400, 'Invalid id');
    const result = await pool.query('DELETE FROM watches WHERE id = $1', [id]);
    if (!result.rowCount) throw new HttpError(404, 'Watch not found');
    await invalidate('watches:*');
    res.status(204).end();
  })
);

export default router;
