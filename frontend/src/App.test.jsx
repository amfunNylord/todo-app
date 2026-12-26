import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import {
  fetchTasks,
  fetchStats,
  createTask,
  toggleTask,
} from './api';

vi.mock('./api', () => ({
  fetchTasks: vi.fn(),
  fetchStats: vi.fn(),
  createTask: vi.fn(),
  updateTask: vi.fn(),
  toggleTask: vi.fn(),
  deleteTask: vi.fn(),
}));

const stats = { total: 2, completed: 1, pending: 1, highPriority: 1 };

const tasks = [
  {
    id: 1,
    text: 'Купить молоко',
    category: 'shopping',
    priority: 'high',
    completed: false,
  },
  {
    id: 2,
    text: 'Сделать отчёт',
    category: 'work',
    priority: 'medium',
    completed: true,
  },
];

beforeEach(() => {
  vi.clearAllMocks();
  fetchTasks.mockResolvedValue(tasks);
  fetchStats.mockResolvedValue(stats);
  vi.spyOn(window, 'alert').mockImplementation(() => {});
});

describe('App', () => {
  it('загружает и отображает задачи и статистику', async () => {
    render(<App />);

    expect(screen.getByText(/Загрузка/)).toBeInTheDocument();
    expect(await screen.findByText('Купить молоко')).toBeInTheDocument();
    expect(screen.getByText('Сделать отчёт')).toBeInTheDocument();
    expect(fetchTasks).toHaveBeenCalledTimes(1);
    expect(fetchStats).toHaveBeenCalledTimes(1);

    const statValue = (label) =>
      within(screen.getByText(label).parentElement).getByText(/^\d+$/).textContent;
    expect(statValue('Всего задач')).toBe('2');
    expect(statValue('Выполнено')).toBe('1');
    expect(statValue('Осталось')).toBe('1');
    expect(statValue('Важных')).toBe('1');
  });

  it('фильтрует задачи по статусу и поиску без учёта регистра', async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByText('Купить молоко');

    await user.click(screen.getByRole('button', { name: 'Активные' }));
    expect(screen.getByText('Купить молоко')).toBeInTheDocument();
    expect(screen.queryByText('Сделать отчёт')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Выполненные' }));
    expect(screen.queryByText('Купить молоко')).not.toBeInTheDocument();
    expect(screen.getByText('Сделать отчёт')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Все' }));
    await user.type(screen.getByPlaceholderText('Поиск задач...'), 'ОТЧЁТ');
    expect(screen.queryByText('Купить молоко')).not.toBeInTheDocument();
    expect(screen.getByText('Сделать отчёт')).toBeInTheDocument();
  });

  it('создаёт задачу и перезагружает данные', async () => {
    const user = userEvent.setup();
    createTask.mockResolvedValueOnce({ id: 3, text: 'Новая задача' });
    render(<App />);
    await screen.findByText('Купить молоко');

    await user.type(screen.getByPlaceholderText('Что нужно сделать?'), 'Новая задача');
    await user.click(screen.getByRole('button', { name: 'Добавить' }));

    await waitFor(() => expect(fetchTasks).toHaveBeenCalledTimes(2));
    expect(createTask).toHaveBeenCalledWith({
      text: 'Новая задача',
      category: 'work',
      priority: 'medium',
    });
    expect(fetchStats).toHaveBeenCalledTimes(2);
  });

  it('перезагружает данные после переключения статуса', async () => {
    const user = userEvent.setup();
    toggleTask.mockResolvedValueOnce({ ...tasks[0], completed: true });
    render(<App />);
    await screen.findByText('Купить молоко');

    await user.click(screen.getAllByRole('checkbox')[0]);

    await waitFor(() => expect(fetchTasks).toHaveBeenCalledTimes(2));
    expect(toggleTask).toHaveBeenCalledWith(1);
  });

  it('показывает сообщение об ошибке при сбое загрузки', async () => {
    fetchTasks.mockRejectedValueOnce(new Error('network'));
    render(<App />);

    expect(
      await screen.findByText('Не удалось загрузить данные. Убедитесь, что сервер запущен.')
    ).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Что нужно сделать?')).toBeInTheDocument();
    expect(screen.getByText(/Задач нет/)).toBeInTheDocument();
  });
});
