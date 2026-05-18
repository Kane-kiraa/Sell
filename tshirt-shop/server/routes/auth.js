import express from 'express';
import bcrypt  from 'bcryptjs';
import jwt     from 'jsonwebtoken';
import { getPool, sql } from '../config/db.js';

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const pool = await getPool();
    const exists = await pool.request()
      .input('email', sql.NVarChar, email)
      .query('SELECT id FROM users WHERE email = @email');
    if (exists.recordset.length > 0)
      return res.status(400).json({ message: 'Email already exists' });
    const hash = await bcrypt.hash(password, 10);
    const r = await pool.request()
      .input('name',     sql.NVarChar, name)
      .input('email',    sql.NVarChar, email)
      .input('password', sql.NVarChar, hash)
      .query('INSERT INTO users (name,email,password) OUTPUT INSERTED.id VALUES (@name,@email,@password)');
    res.status(201).json({ message: 'User created', userId: r.recordset[0].id });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const pool = await getPool();
    const r = await pool.request()
      .input('email', sql.NVarChar, email)
      .query('SELECT * FROM users WHERE email = @email');
    if (r.recordset.length === 0)
      return res.status(400).json({ message: 'Invalid credentials' });
    const user = r.recordset[0];
    if (!await bcrypt.compare(password, user.password))
      return res.status(400).json({ message: 'Invalid credentials' });
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

export default router;
