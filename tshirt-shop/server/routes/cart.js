import express from 'express';
import { getPool, sql } from '../config/db.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request().input('user_id', sql.Int, req.user.id).query(`
      SELECT ci.id, ci.quantity, p.name, p.price, p.image_url, v.size, v.color, v.stock
      FROM cart_items ci
      JOIN products p         ON ci.product_id = p.id
      JOIN product_variants v ON ci.variant_id  = v.id
      WHERE ci.user_id = @user_id
    `);
    res.json(r.recordset);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/', authenticate, async (req, res) => {
  try {
    const { productId, variantId, quantity } = req.body;
    const pool = await getPool();
    const exists = await pool.request()
      .input('user_id', sql.Int, req.user.id)
      .input('variant_id', sql.Int, variantId)
      .query('SELECT id FROM cart_items WHERE user_id=@user_id AND variant_id=@variant_id');
    if (exists.recordset.length > 0) {
      await pool.request()
        .input('quantity', sql.Int, quantity)
        .input('id', sql.Int, exists.recordset[0].id)
        .query('UPDATE cart_items SET quantity=quantity+@quantity WHERE id=@id');
    } else {
      await pool.request()
        .input('user_id', sql.Int, req.user.id)
        .input('product_id', sql.Int, productId)
        .input('variant_id', sql.Int, variantId)
        .input('quantity', sql.Int, quantity)
        .query('INSERT INTO cart_items (user_id,product_id,variant_id,quantity) VALUES (@user_id,@product_id,@variant_id,@quantity)');
    }
    res.status(201).json({ message: 'Added to cart' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.put('/:id', authenticate, async (req, res) => {
  try {
    const pool = await getPool();
    await pool.request()
      .input('quantity', sql.Int, req.body.quantity)
      .input('id', sql.Int, req.params.id)
      .input('user_id', sql.Int, req.user.id)
      .query('UPDATE cart_items SET quantity=@quantity WHERE id=@id AND user_id=@user_id');
    res.json({ message: 'Updated' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.delete('/:id', authenticate, async (req, res) => {
  try {
    const pool = await getPool();
    await pool.request()
      .input('id', sql.Int, req.params.id)
      .input('user_id', sql.Int, req.user.id)
      .query('DELETE FROM cart_items WHERE id=@id AND user_id=@user_id');
    res.json({ message: 'Removed' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

export default router;
