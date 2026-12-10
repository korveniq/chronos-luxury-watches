import bcrypt from 'bcryptjs';
import { pool } from './db';
import { invalidate } from './redis';

const IMG = [
  'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=900&q=80',
  'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=900&q=80',
  'https://images.unsplash.com/photo-1587836374828-4dbafa94cf0e?w=900&q=80',
  'https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=900&q=80',
  'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=900&q=80',
  'https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?w=900&q=80',
];

type Seed = [string, string, string, number, string, string, number, number, number, boolean];
// brand, name, description, price, movement, material, diameter, water resistance, stock, featured
const WATCHES: Seed[] = [
  ['Rolex', 'Submariner Date', 'The icon of dive watches with a ceramic bezel and Oyster bracelet.', 14500, 'Automatic', 'Steel', 41, 300, 5, true],
  ['Rolex', 'Day-Date 40', 'The presidents watch in 18 ct yellow gold with a fluted bezel.', 42800, 'Automatic', 'Gold', 40, 100, 2, true],
  ['Patek Philippe', 'Nautilus 5711', 'Integrated bracelet sports elegance with a blue gradient dial.', 128000, 'Automatic', 'Steel', 40, 120, 1, true],
  ['Patek Philippe', 'Calatrava 6119', 'Pure dress watch with a hand-wound movement and a clean dial.', 31500, 'Manual', 'Gold', 39, 30, 3, false],
  ['Audemars Piguet', 'Royal Oak 15500', 'Octagonal bezel and tapisserie dial, the original luxury sports watch.', 36900, 'Automatic', 'Steel', 41, 50, 3, true],
  ['Audemars Piguet', 'Royal Oak Offshore', 'Bold chronograph with a rubber strap and a titanium case.', 29800, 'Automatic', 'Titanium', 43, 100, 2, false],
  ['Omega', 'Speedmaster Moonwatch', 'The watch that went to the Moon, with a hand-wound chronograph.', 7200, 'Manual', 'Steel', 42, 50, 8, true],
  ['Omega', 'Seamaster Diver 300M', 'Wave-pattern dial and a ceramic bezel for professional diving.', 5900, 'Automatic', 'Steel', 42, 300, 10, false],
  ['Omega', 'Constellation Quartz', 'Refined everyday elegance with a precise quartz movement.', 3400, 'Quartz', 'Steel', 28, 50, 12, false],
  ['Cartier', 'Santos de Cartier', 'Square case with exposed screws, a pioneer of the wristwatch.', 8450, 'Automatic', 'Steel', 39, 100, 6, true],
  ['Cartier', 'Tank Louis Cartier', 'Rectangular classic in rose gold with a hand-wound movement.', 17900, 'Manual', 'Gold', 33, 30, 4, false],
  ['Cartier', 'Ballon Bleu Quartz', 'Rounded case and a sapphire-set crown.', 3150, 'Quartz', 'Steel', 33, 30, 9, false],
  ['Vacheron Constantin', 'Overseas 4500V', 'Maltese cross bezel with an interchangeable strap system.', 27500, 'Automatic', 'Steel', 41, 150, 2, true],
  ['Vacheron Constantin', 'Patrimony', 'Minimalist dress watch in platinum with a silver dial.', 58000, 'Manual', 'Platinum', 40, 30, 1, false],
  ['Rolex', 'Daytona Platinum', 'Chronograph in 950 platinum with an ice-blue dial.', 76500, 'Automatic', 'Platinum', 40, 100, 1, false],
  ['Omega', 'Speedmaster Titanium', 'Lightweight grade 2 titanium chronograph.', 9800, 'Automatic', 'Titanium', 44, 100, 4, false],
];

export async function seed(force = false) {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@chronos.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin12345';
  const hash = await bcrypt.hash(adminPassword, 10);
  await pool.query(
    `INSERT INTO users (email, password_hash, role) VALUES ($1, $2, 'admin')
     ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash`,
    [adminEmail, hash]
  );

  const { rows } = await pool.query('SELECT COUNT(*)::int AS n FROM watches');
  if (rows[0].n > 0 && !force) return;
  if (force) await pool.query('TRUNCATE order_items, orders, watches RESTART IDENTITY CASCADE');

  for (let i = 0; i < WATCHES.length; i++) {
    const [brand, name, description, price, movement, material, diameter, water, stock, featured] = WATCHES[i];
    await pool.query(
      `INSERT INTO watches (brand, name, description, price, movement, material, diameter_mm, water_resistance_m, image_url, stock, featured)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
      [brand, name, description, price, movement, material, diameter, water, IMG[i % IMG.length], stock, featured]
    );
  }
  await invalidate('watches:*');
  console.log(`[seed] ${WATCHES.length} watches inserted, admin: ${adminEmail}`);
}

if (require.main === module) {
  seed(true)
    .then(() => process.exit(0))
    .catch((e) => {
      console.error(e);
      process.exit(1);
    });
}
