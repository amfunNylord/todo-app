import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TaskList from './TaskList';
import { toggleTask, deleteTask, updateTask } from '../api';

vi.mock('../api', () => ({
  toggleTask: vi.fn(),
  deleteTask: vi.fn(),
  updateTask: vi.fn(),
}));

const onTasksChanged = vi.fn();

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
  vi.spyOn(window, 'alert').mockImplementation(() => {});
  vi.spyOn(window, 'confirm').mockReturnValue(true);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('TaskList', () => {
  it('показывает пустое состояние', () => {
    render(<TaskList tasks={[]} onTasksChanged={onTasksChanged} />);

    expect(screen.getByText(/Задач нет/)).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('отображает задачи, метки категории/приоритета и статус выполнения', () => {
    const { container } = render(<TaskList tasks={tasks} onTasksChanged={onTasksChanged} />);

    expect(screen.getByText('Купить молоко')).toBeInTheDocument();
    expect(screen.getByText('🛒 Покупки')).toBeInTheDocument();
    expect(screen.getByText('🔴 Высокий')).toBeInTheDocument();
    expect(screen.getByText('Сделать отчёт')).toBeInTheDocument();
    expect(screen.getByText('💼 Работа')).toBeInTheDocument();
    expect(screen.getByText('🟡 Средний')).toBeInTheDocument();
    expect(container.querySelectorAll('.task-item.completed')).toHaveLength(1);
    expect(screen.getAllByRole('checkbox')[1]).toBeChecked();
  });

  it('переключает статус задачи', async () => {
    const user = userEvent.setup();
    toggleTask.mockResolvedValueOnce({ ...tasks[0], completed: true });
    render(<TaskList tasks={tasks} onTasksChanged={onTasksChanged} />);

    await user.click(screen.getAllByRole('checkbox')[0]);

    expect(toggleTask).toHaveBeenCalledWith(1);
    expect(onTasksChanged).toHaveBeenCalledTimes(1);
  });

  it('удаляет задачу после подтверждения', async () => {
    const user = userEvent.setup();
    deleteTask.mockResolvedValueOnce({ success: true });
    render(<TaskList tasks={tasks} onTasksChanged={onTasksChanged} />);

    await user.click(screen.getAllByTitle('Удалить')[0]);

    expect(window.confirm).toHaveBeenCalledWith('Удалить задачу?');
    expect(deleteTask).toHaveBeenCalledWith(1);
    expect(onTasksChanged).toHaveBeenCalledTimes(1);
  });

  it('не удаляет задачу при отмене подтверждения', async () => {
    const user = userEvent.setup();
    window.confirm.mockReturnValueOnce(false);
    render(<TaskList tasks={tasks} onTasksChanged={onTasksChanged} />);

    await user.click(screen.getAllByTitle('Удалить')[0]);

    expect(deleteTask).not.toHaveBeenCalled();
    expect(onTasksChanged).not.toHaveBeenCalled();
  });

  it('сохраняет отредактированный текст по кнопке', async () => {
    const user = userEvent.setup();
    updateTask.mockResolvedValueOnce({ ...tasks[0], text: 'Купить хлеб' });
    render(<TaskList tasks={tasks} onTasksChanged={onTasksChanged} />);

    await user.click(screen.getAllByTitle('Редактировать')[0]);
    const editInput = screen.getByDisplayValue('Купить молоко');
    expect(editInput).toHaveFocus();

    await user.clear(editInput);
    await user.type(editInput, '  Купить хлеб  ');
    await user.click(screen.getByRole('button', { name: '💾 Сохранить' }));

    expect(updateTask).toHaveBeenCalledWith(1, { text: 'Купить хлеб' });
    expect(onTasksChanged).toHaveBeenCalledTimes(1);
  });

  it('сохраняет редактирование по Enter и отменяет по Escape', async () => {
    const user = userEvent.setup();
    updateTask.mockResolvedValueOnce({ ...tasks[0], text: 'Новый текст' });
    render(<TaskList tasks={tasks} onTasksChanged={onTasksChanged} />);

    await user.click(screen.getAllByTitle('Редактировать')[0]);
    const editInput = screen.getByDisplayValue('Купить молоко');
    await user.clear(editInput);
    await user.type(editInput, 'Новый текст{Enter}');
    expect(updateTask).toHaveBeenCalledWith(1, { text: 'Новый текст' });

    await user.click(screen.getAllByTitle('Редактировать')[0]);
    await user.type(screen.getByDisplayValue('Купить молоко'), '{Escape}');
    expect(screen.queryByRole('button', { name: '💾 Сохранить' })).not.toBeInTheDocument();
  });

  it('отменяет редактирование по кнопке «Отмена»', async () => {
    const user = userEvent.setup();
    render(<TaskList tasks={tasks} onTasksChanged={onTasksChanged} />);

    await user.click(screen.getAllByTitle('Редактировать')[0]);
    await user.click(screen.getByRole('button', { name: 'Отмена' }));

    expect(screen.getByText('Купить молоко')).toBeInTheDocument();
    expect(updateTask).not.toHaveBeenCalled();
  });

  it('не сохраняет пустой текст при редактировании', async () => {
    const user = userEvent.setup();
    render(<TaskList tasks={tasks} onTasksChanged={onTasksChanged} />);

    await user.click(screen.getAllByTitle('Редактировать')[0]);
    await user.clear(screen.getByDisplayValue('Купить молоко'));
    await user.click(screen.getByRole('button', { name: '💾 Сохранить' }));

    expect(updateTask).not.toHaveBeenCalled();
    expect(onTasksChanged).not.toHaveBeenCalled();
  });

  it('показывает alert при ошибках API', async () => {
    const user = userEvent.setup();
    toggleTask.mockRejectedValueOnce(new Error('network'));
    deleteTask.mockRejectedValueOnce(new Error('network'));
    updateTask.mockRejectedValueOnce(new Error('network'));
    render(<TaskList tasks={tasks} onTasksChanged={onTasksChanged} />);

    await user.click(screen.getAllByRole('checkbox')[0]);
    await user.click(screen.getAllByTitle('Удалить')[0]);
    await user.click(screen.getAllByTitle('Редактировать')[0]);
    await user.click(screen.getByRole('button', { name: '💾 Сохранить' }));

    expect(window.alert).toHaveBeenNthCalledWith(1, 'Ошибка при обновлении задачи');
    expect(window.alert).toHaveBeenNthCalledWith(2, 'Ошибка при удалении задачи');
    expect(window.alert).toHaveBeenNthCalledWith(3, 'Ошибка при сохранении');
    expect(onTasksChanged).not.toHaveBeenCalled();
  });
});
