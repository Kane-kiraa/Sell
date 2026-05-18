import express from 'express';
import { getPool, sql } from '../config/db.js';
import { authenticate, isAdmin } from '../middleware/auth.js';

const router = express.Router();

router.post('/', authenticate, async (req, res) => {
  const pool = await getPool();
  const transaction = new sql.Transaction(pool);
  try {
    await transaction.begin();
    const { shippingAddress, phone } = req.body;
    const cartR = await new sql.Request(transaction)
      .input('user_id', sql.Int, req.user.id)
      .query(`SELECT ci.*, p.price, v.stock FROM cart_items ci
              JOIN products p ON ci.product_id=p.id
              JOIN product_variants v ON ci.variant_id=v.id
              WHERE ci.user_id=@user_id`);
    const items = cartR.recordset;
    if (!items.length) { await transaction.rollback(); return res.status(400).json({ message: 'Cart empty' }); }
    const total = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const oR = await new sql.Request(transaction)
      .input('user_id', sql.Int, req.user.id)
      .input('total_amount', sql.Decimal, total)
      .input('shipping_address', sql.NVarChar, shippingAddress)
      .input('phone', sql.NVarChar, phone)
      .query('INSERT INTO orders (user_id,total_amount,shipping_address,phone) OUTPUT INSERTED.id VALUES (@user_id,@total_amount,@shipping_address,@phone)');
    const orderId = oR.recordset[0].id;
    for (const item of items) {
      if (item.stock < item.quantity) { await transaction.rollback(); return res.status(400).json({ message: 'Not enough stock' }); }
      await new sql.Request(transaction)
        .input('order_id', sql.Int, orderId).input('product_id', sql.Int, item.product_id)
        .input('variant_id', sql.Int, item.variant_id).input('quantity', sql.Int, item.quantity)
        .input('price', sql.Decimal, item.price)
        .query('INSERT INTO order_items (order_id,product_id,variant_id,quantity,price) VALUES (@order_id,@product_id,@variant_id,@quantity,@price)');
      await new sql.Request(transaction)
        .input('quantity', sql.Int, item.quantity).input('variant_id', sql.Int, item.variant_id)
        .query('UPDATE product_variants SET stock=stock-@quantity WHERE id=@variant_id');
    }
    await new sql.Request(transaction).input('user_id', sql.Int, req.user.id)
      .query('DELETE FROM cart_items WHERE user_id=@user_id');
    await transaction.commit();
    res.status(201).json({ message: 'Order placed', orderId });
  } catch (err) { await transaction.rollback(); res.status(500).json({ message: err.message }); }
});

router.get('/my', authenticate, async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request().input('user_id', sql.Int, req.user.id)
      .query('SELECT * FROM orders WHERE user_id=@user_id ORDER BY created_at DESC');
    res.json(r.recordset);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/', authenticate, isAdmin, async (req, res) => {
  try {
    const pool = await getPool();
    const r = await pool.request().query(`
      SELECT o.*, u.name AS customer_name, u.email
      FROM orders o JOIN users u ON o.user_id=u.id
      ORDER BY o.created_at DESC`);
    res.json(r.recordset);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.put('/:id/status', authenticate, isAdmin, async (req, res) => {
  try {
    const { status, paymentStatus } = req.body;
    const pool = await getPool();
    await pool.request()
      .input('status', sql.NVarChar, status)
      .input('payment_status', sql.NVarChar, paymentStatus)
      .input('id', sql.Int, req.params.id)
      .query('UPDATE orders SET status=@status, payment_status=@payment_status WHERE id=@id');
    res.json({ message: 'Order updated' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

export default router;
