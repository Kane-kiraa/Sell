import express from 'express';
import multer  from 'multer';
import path    from 'path';
import { getPool, sql } from '../config/db.js';
import { authenticate, isAdmin } from '../middleware/auth.js';

const router = express.Router();
const upload = multer({
  storage: multer.diskStorage({
    destination: './uploads/',
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
  })
});

// GET /api/products
router.get('/', async (req, res) => {
  try {
    const { search, size, color } = req.query;
    const pool = await getPool();
    const req2 = pool.request();
    let q = `SELECT DISTINCT p.* FROM products p
             LEFT JOIN product_variants v ON p.id = v.product_id WHERE 1=1`;
    if (search) { q += ' AND p.name LIKE @search'; req2.input('search', sql.NVarChar, `%${search}%`); }
    if (size)   { q += ' AND v.size = @size';       req2.input('size',   sql.NVarChar, size); }
    if (color)  { q += ' AND v.color LIKE @color';  req2.input('color',  sql.NVarChar, `%${color}%`); }
    q += ' ORDER BY p.created_at DESC';
    const r = await req2.query(q);
    res.json(r.recordset);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/products/:id
router.get('/:id', async (req, res) => {
  try {
    const pool = await getPool();
    const p = await pool.request().input('id', sql.Int, req.params.id)
      .query('SELECT * FROM products WHERE id = @id');
    if (!p.recordset.length) return res.status(404).json({ message: 'Not found' });
    const v = await pool.request().input('id', sql.Int, req.params.id)
      .query('SELECT * FROM product_variants WHERE product_id = @id');
    res.json({ ...p.recordset[0], variants: v.recordset });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/products (Admin)
router.post('/', authenticate, isAdmin, upload.single('image'), async (req, res) => {
  try {
    const { name, description, price, variants } = req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : null;
    const pool = await getPool();
    const r = await pool.request()
      .input('name', sql.NVarChar, name)
      .input('description', sql.NVarChar, description)
      .input('price', sql.Decimal, price)
      .input('image_url', sql.NVarChar, image_url)
      .query('INSERT INTO products (name,description,price,image_url) OUTPUT INSERTED.id VALUES (@name,@description,@price,@image_url)');
    const productId = r.recordset[0].id;
    if (variants) {
      for (const v of JSON.parse(variants)) {
        await pool.request()
          .input('product_id', sql.Int, productId)
          .input('size', sql.NVarChar, v.size)
          .input('color', sql.NVarChar, v.color)
          .input('stock', sql.Int, v.stock)
          .query('INSERT INTO product_variants (product_id,size,color,stock) VALUES (@product_id,@size,@color,@stock)');
      }
    }
    res.status(201).json({ message: 'Product created', productId });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PUT /api/products/:id (Admin)
router.put('/:id', authenticate, isAdmin, upload.single('image'), async (req, res) => {
  try {
    const { name, description, price } = req.body;
    const image_url = req.file ? `/uploads/${req.file.filename}` : null;
    const pool = await getPool();
    const req2 = pool.request()
      .input('id', sql.Int, req.params.id)
      .input('name', sql.NVarChar, name)
      .input('description', sql.NVarChar, description)
      .input('price', sql.Decimal, price);
    let q = 'UPDATE products SET name=@name,description=@description,price=@price';
    if (image_url) { q += ',image_url=@image_url'; req2.input('image_url', sql.NVarChar, image_url); }
    await req2.query(q + ' WHERE id=@id');
    res.json({ message: 'Updated' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE /api/products/:id (Admin)
router.delete('/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const pool = await getPool();
    await pool.request().input('id', sql.Int, req.params.id)
      .query('DELETE FROM products WHERE id = @id');
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

export default router;
