const express = require('express');
const { Pool } = require('pg');

const app = express();
const port = 3000;

app.use(express.json());

// ==========================
// KONEKSI DATABASE
// ==========================
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'task_manager',
  password: 'password', // ganti sesuai postgres kamu
  port: 5432,
});

// ==========================
// MIDDLEWARE LOGGING
// ==========================
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// ==========================
// GET ALL TASKS
// ==========================
app.get('/tasks', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM tasks ORDER BY id ASC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================
// GET TASK BY ID
// ==========================
app.get('/tasks/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const result = await pool.query('SELECT * FROM tasks WHERE id=$1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Task tidak ditemukan' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================
// POST TASK (VALIDASI)
// ==========================
app.post('/tasks', async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title || title.trim() === '') {
      return res.status(400).json({
        message: 'Title tidak boleh kosong',
      });
    }

    const result = await pool.query(
      'INSERT INTO tasks (title, description) VALUES ($1, $2) RETURNING *',
      [title, description]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================
// UPDATE TASK
// ==========================
app.put('/tasks/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const { title, description, is_completed } = req.body;

    const check = await pool.query('SELECT * FROM tasks WHERE id=$1', [id]);

    if (check.rows.length === 0) {
      return res.status(404).json({ message: 'Task tidak ditemukan' });
    }

    const result = await pool.query(
      `UPDATE tasks 
       SET title=$1, description=$2, is_completed=$3
       WHERE id=$4 RETURNING *`,
      [title, description, is_completed, id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================
// DELETE TASK
// ==========================
app.delete('/tasks/:id', async (req, res) => {
  try {
    const id = req.params.id;

    const check = await pool.query('SELECT * FROM tasks WHERE id=$1', [id]);

    if (check.rows.length === 0) {
      return res.status(404).json({ message: 'Task tidak ditemukan' });
    }

    await pool.query('DELETE FROM tasks WHERE id=$1', [id]);

    res.json({ message: 'Task berhasil dihapus' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================
// RUN SERVER
// ==========================
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});