import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  fetchTasks,
  fetchStats,
  createTask,
  updateTask,
  toggleTask,
  deleteTask,
} from './api';

const originalFetch = global.fetch;

function mockResponse(data, ok = true) {
  return { ok, json: vi.fn().mockResolvedValue(data) };
}

beforeEach(() => {
  global.fetch = vi.fn();
});

afterEach(() => {
  global.fetch = originalFetch;
});

describe('api', () => {
  it('fetchTasks загружает список задач', async () => {
    const tasks = [{ id: 1, text: 'Задача' }];
    global.fetch.mockResolvedValueOnce(mockResponse(tasks));

    await expect(fetchTasks()).resolves.toEqual(tasks);
    expect(global.fetch).toHaveBeenCalledWith('/api/tasks');
  });

  it('fetchTasks бросает ошибку при неуспешном ответе', async () => {
    global.fetch.mockResolvedValueOnce(mockResponse({}, false));

    await expect(fetchTasks()).rejects.toThrow('Failed to fetch tasks');
  });

  it('fetchStats загружает статистику', async () => {
    const stats = { total: 1, completed: 0, pending: 1, highPriority: 0 };
    global.fetch.mockResolvedValueOnce(mockResponse(stats));

    await expect(fetchStats()).resolves.toEqual(stats);
    expect(global.fetch).toHaveBeenCalledWith('/api/tasks/stats');
  });

  it('fetchStats бросает ошибку при неуспешном ответе', async () => {
    global.fetch.mockResolvedValueOnce(mockResponse({}, false));

    await expect(fetchStats()).rejects.toThrow('Failed to fetch stats');
  });

  it('createTask отправляет POST с телом задачи', async () => {
    const created = { id: 1, text: 'Новая задача' };
    global.fetch.mockResolvedValueOnce(mockResponse(created));

    const task = { text: 'Новая задача', category: 'work', priority: 'high' };
    await expect(createTask(task)).resolves.toEqual(created);
    expect(global.fetch).toHaveBeenCalledWith('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(task),
    });
  });

  it('createTask бросает ошибку при неуспешном ответе', async () => {
    global.fetch.mockResolvedValueOnce(mockResponse({}, false));

    await expect(createTask({ text: 'x' })).rejects.toThrow('Failed to create task');
  });

  it('updateTask отправляет PUT с обновлёнными полями', async () => {
    const updated = { id: 1, text: 'Обновлённая' };
    global.fetch.mockResolvedValueOnce(mockResponse(updated));

    await expect(updateTask(1, { text: 'Обновлённая' })).resolves.toEqual(updated);
    expect(global.fetch).toHaveBeenCalledWith('/api/tasks/1', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Обновлённая' }),
    });
  });

  it('updateTask бросает ошибку при неуспешном ответе', async () => {
    global.fetch.mockResolvedValueOnce(mockResponse({}, false));

    await expect(updateTask(1, { text: 'x' })).rejects.toThrow('Failed to update task');
  });

  it('toggleTask отправляет PATCH на /toggle', async () => {
    const toggled = { id: 1, completed: true };
    global.fetch.mockResolvedValueOnce(mockResponse(toggled));

    await expect(toggleTask(1)).resolves.toEqual(toggled);
    expect(global.fetch).toHaveBeenCalledWith('/api/tasks/1/toggle', { method: 'PATCH' });
  });

  it('toggleTask бросает ошибку при неуспешном ответе', async () => {
    global.fetch.mockResolvedValueOnce(mockResponse({}, false));

    await expect(toggleTask(1)).rejects.toThrow('Failed to toggle task');
  });

  it('deleteTask отправляет DELETE по id', async () => {
    global.fetch.mockResolvedValueOnce(mockResponse({ success: true }));

    await expect(deleteTask(7)).resolves.toEqual({ success: true });
    expect(global.fetch).toHaveBeenCalledWith('/api/tasks/7', { method: 'DELETE' });
  });

  it('deleteTask бросает ошибку при неуспешном ответе', async () => {
    global.fetch.mockResolvedValueOnce(mockResponse({}, false));

    await expect(deleteTask(7)).rejects.toThrow('Failed to delete task');
  });
});
