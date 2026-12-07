const { pool } = require('../db');

class Task {
  static async getAll() {
    const result = await pool.query(
      'SELECT * FROM tasks ORDER BY created_at DESC'
    );
    return result.rows;
  }

  static async getById(id) {
    const result = await pool.query(
      'SELECT * FROM tasks WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }

  static async create({ text, category, priority }) {
    const result = await pool.query(
      'INSERT INTO tasks (text, category, priority) VALUES ($1, $2, $3) RETURNING *',
      [text, category, priority]
    );
    return result.rows[0];
  }

  static async update(id, { text, category, priority }) {
    const result = await pool.query(
      'UPDATE tasks SET text = $1, category = $2, priority = $3 WHERE id = $4 RETURNING *',
      [text, category, priority, id]
    );
    return result.rows[0];
  }

  static async toggle(id) {
    const result = await pool.query(
      'UPDATE tasks SET completed = NOT completed WHERE id = $1 RETURNING *',
      [id]
    );
    return result.rows[0];
  }

  static async delete(id) {
    const result = await pool.query(
      'DELETE FROM tasks WHERE id = $1',
      [id]
    );
    return result.rowCount > 0;
  }

  static async getStats() {
    const result = await pool.query(`
      SELECT
        COUNT(*)::int as total,
        COUNT(*) FILTER (WHERE completed = TRUE)::int as completed,
        COUNT(*) FILTER (WHERE completed = FALSE)::int as pending,
        COUNT(*) FILTER (WHERE priority = 'high' AND completed = FALSE)::int as "highPriority"
      FROM tasks
    `);
    return result.rows[0];
  }
}

module.exports = Task;
