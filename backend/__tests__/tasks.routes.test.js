jest.mock('../db', () => ({
  pool: { query: jest.fn() },
  initDB: jest.fn(),
}));

const express = require('express');
const request = require('supertest');
const { pool } = require('../db');
const tasksRouter = require('../routes/tasks');

const app = express();
app.use(express.json());
app.use('/api/tasks', tasksRouter);

const task = {
  id: 1,
  text: 'Купить молоко',
  category: 'shopping',
  priority: 'medium',
  completed: false,
  created_at: '2026-01-01T12:00:00.000Z',
};

beforeEach(() => {
  pool.query.mockReset();
});

describe('GET /api/tasks', () => {
  test('возвращает список задач', async () => {
    pool.query.mockResolvedValueOnce({ rows: [task] });

    const res = await request(app).get('/api/tasks');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([task]);
  });

  test('возвращает 500 при ошибке БД', async () => {
    pool.query.mockRejectedValueOnce(new Error('db is down'));

    const res = await request(app).get('/api/tasks');

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: 'db is down' });
  });
});

describe('GET /api/tasks/stats', () => {
  test('возвращает статистику', async () => {
    const stats = { total: 4, completed: 2, pending: 2, highPriority: 1 };
    pool.query.mockResolvedValueOnce({ rows: [stats] });

    const res = await request(app).get('/api/tasks/stats');

    expect(res.status).toBe(200);
    expect(res.body).toEqual(stats);
  });

  test('возвращает 500 при ошибке БД', async () => {
    pool.query.mockRejectedValueOnce(new Error('stats failed'));

    const res = await request(app).get('/api/tasks/stats');

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: 'stats failed' });
  });
});

describe('POST /api/tasks', () => {
  test('создаёт задачу и возвращает 201', async () => {
    pool.query.mockResolvedValueOnce({ rows: [task] });

    const res = await request(app)
      .post('/api/tasks')
      .send({ text: '  Купить молоко  ', category: 'shopping', priority: 'medium' });

    expect(res.status).toBe(201);
    expect(res.body).toEqual(task);
    expect(pool.query.mock.calls[0][1]).toEqual(['Купить молоко', 'shopping', 'medium']);
  });

  test('подставляет значения по умолчанию для category и priority', async () => {
    pool.query.mockResolvedValueOnce({ rows: [{ ...task, category: 'work', priority: 'medium' }] });

    const res = await request(app).post('/api/tasks').send({ text: 'Новая задача' });

    expect(res.status).toBe(201);
    expect(pool.query.mock.calls[0][1]).toEqual(['Новая задача', 'work', 'medium']);
  });

  test.each([{}, { text: '' }, { text: '   ' }])(
    'возвращает 400 при отсутствии текста: %j',
    async (body) => {
      const res = await request(app).post('/api/tasks').send(body);

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ error: 'Text is required' });
      expect(pool.query).not.toHaveBeenCalled();
    }
  );

  test('возвращает 500 при ошибке БД', async () => {
    pool.query.mockRejectedValueOnce(new Error('insert failed'));

    const res = await request(app).post('/api/tasks').send({ text: 'Задача' });

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: 'insert failed' });
  });
});

describe('PUT /api/tasks/:id', () => {
  test('обновляет переданные поля, сохраняя остальные', async () => {
    const updated = { ...task, text: 'Купить хлеб' };
    pool.query
      .mockResolvedValueOnce({ rows: [task] })
      .mockResolvedValueOnce({ rows: [updated] });

    const res = await request(app).put('/api/tasks/1').send({ text: 'Купить хлеб' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual(updated);
    expect(pool.query.mock.calls[1][1]).toEqual(['Купить хлеб', 'shopping', 'medium', '1']);
  });

  test('возвращает 404, если задача не найдена', async () => {
    pool.query.mockResolvedValueOnce({ rows: [] });

    const res = await request(app).put('/api/tasks/999').send({ text: 'Новый текст' });

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Task not found' });
    expect(pool.query).toHaveBeenCalledTimes(1);
  });

  test('возвращает 500 при ошибке обновления', async () => {
    pool.query
      .mockResolvedValueOnce({ rows: [task] })
      .mockRejectedValueOnce(new Error('update failed'));

    const res = await request(app).put('/api/tasks/1').send({ priority: 'high' });

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: 'update failed' });
  });
});

describe('PATCH /api/tasks/:id/toggle', () => {
  test('переключает статус выполнения', async () => {
    const toggled = { ...task, completed: true };
    pool.query
      .mockResolvedValueOnce({ rows: [task] })
      .mockResolvedValueOnce({ rows: [toggled] });

    const res = await request(app).patch('/api/tasks/1/toggle');

    expect(res.status).toBe(200);
    expect(res.body).toEqual(toggled);
    expect(pool.query.mock.calls[1][0]).toMatch(/NOT completed/);
  });

  test('возвращает 404, если задача не найдена', async () => {
    pool.query.mockResolvedValueOnce({ rows: [] });

    const res = await request(app).patch('/api/tasks/999/toggle');

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Task not found' });
    expect(pool.query).toHaveBeenCalledTimes(1);
  });

  test('возвращает 500 при ошибке БД', async () => {
    pool.query
      .mockResolvedValueOnce({ rows: [task] })
      .mockRejectedValueOnce(new Error('toggle failed'));

    const res = await request(app).patch('/api/tasks/1/toggle');

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: 'toggle failed' });
  });
});

describe('DELETE /api/tasks/:id', () => {
  test('удаляет задачу', async () => {
    pool.query
      .mockResolvedValueOnce({ rows: [task] })
      .mockResolvedValueOnce({ rowCount: 1 });

    const res = await request(app).delete('/api/tasks/1');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ success: true });
    expect(pool.query.mock.calls[1][1]).toEqual(['1']);
  });

  test('возвращает 404, если задача не найдена', async () => {
    pool.query.mockResolvedValueOnce({ rows: [] });

    const res = await request(app).delete('/api/tasks/999');

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Task not found' });
    expect(pool.query).toHaveBeenCalledTimes(1);
  });

  test('возвращает 500 при ошибке БД', async () => {
    pool.query
      .mockResolvedValueOnce({ rows: [task] })
      .mockRejectedValueOnce(new Error('delete failed'));

    const res = await request(app).delete('/api/tasks/1');

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: 'delete failed' });
  });
});
