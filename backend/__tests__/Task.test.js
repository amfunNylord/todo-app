jest.mock('../db', () => ({
  pool: { query: jest.fn() },
  initDB: jest.fn(),
}));

const { pool } = require('../db');
const Task = require('../models/Task');

const task = {
  id: 1,
  text: 'Купить молоко',
  category: 'shopping',
  priority: 'medium',
  completed: false,
  created_at: new Date('2026-01-01T12:00:00Z'),
};

beforeEach(() => {
  pool.query.mockReset();
});

describe('Task model', () => {
  test('getAll возвращает все задачи в порядке убывания created_at', async () => {
    pool.query.mockResolvedValueOnce({ rows: [task] });

    const result = await Task.getAll();

    expect(pool.query).toHaveBeenCalledWith(
      'SELECT * FROM tasks ORDER BY created_at DESC'
    );
    expect(result).toEqual([task]);
  });

  test('getById возвращает задачу по id', async () => {
    pool.query.mockResolvedValueOnce({ rows: [task] });

    const result = await Task.getById(1);

    expect(pool.query).toHaveBeenCalledWith('SELECT * FROM tasks WHERE id = $1', [1]);
    expect(result).toEqual(task);
  });

  test('getById возвращает undefined, если задачи нет', async () => {
    pool.query.mockResolvedValueOnce({ rows: [] });

    await expect(Task.getById(999)).resolves.toBeUndefined();
  });

  test('create вставляет задачу и возвращает созданную строку', async () => {
    pool.query.mockResolvedValueOnce({ rows: [task] });

    const result = await Task.create({
      text: 'Купить молоко',
      category: 'shopping',
      priority: 'medium',
    });

    expect(pool.query).toHaveBeenCalledWith(
      'INSERT INTO tasks (text, category, priority) VALUES ($1, $2, $3) RETURNING *',
      ['Купить молоко', 'shopping', 'medium']
    );
    expect(result).toEqual(task);
  });

  test('update обновляет поля задачи по id', async () => {
    const updated = { ...task, text: 'Купить хлеб', priority: 'high' };
    pool.query.mockResolvedValueOnce({ rows: [updated] });

    const result = await Task.update(1, {
      text: 'Купить хлеб',
      category: 'shopping',
      priority: 'high',
    });

    expect(pool.query).toHaveBeenCalledWith(
      'UPDATE tasks SET text = $1, category = $2, priority = $3 WHERE id = $4 RETURNING *',
      ['Купить хлеб', 'shopping', 'high', 1]
    );
    expect(result).toEqual(updated);
  });

  test('toggle инвертирует completed', async () => {
    const toggled = { ...task, completed: true };
    pool.query.mockResolvedValueOnce({ rows: [toggled] });

    const result = await Task.toggle(1);

    expect(pool.query).toHaveBeenCalledWith(
      'UPDATE tasks SET completed = NOT completed WHERE id = $1 RETURNING *',
      [1]
    );
    expect(result).toEqual(toggled);
  });

  test('delete возвращает true при удалённой строке', async () => {
    pool.query.mockResolvedValueOnce({ rowCount: 1 });

    await expect(Task.delete(1)).resolves.toBe(true);
    expect(pool.query).toHaveBeenCalledWith('DELETE FROM tasks WHERE id = $1', [1]);
  });

  test('delete возвращает false, если задача не найдена', async () => {
    pool.query.mockResolvedValueOnce({ rowCount: 0 });

    await expect(Task.delete(999)).resolves.toBe(false);
  });

  test('getStats возвращает агрегированную статистику', async () => {
    const stats = { total: 3, completed: 1, pending: 2, highPriority: 1 };
    pool.query.mockResolvedValueOnce({ rows: [stats] });

    const result = await Task.getStats();

    expect(pool.query.mock.calls[0][0]).toMatch(/COUNT\(\*\) FILTER/);
    expect(pool.query.mock.calls[0][0]).toMatch(/"highPriority"/);
    expect(result).toEqual(stats);
  });

  test('ошибки БД пробрасываются вызывающему коду', async () => {
    pool.query.mockRejectedValueOnce(new Error('connection lost'));

    await expect(Task.getAll()).rejects.toThrow('connection lost');
  });
});
