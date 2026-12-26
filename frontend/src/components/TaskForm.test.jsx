import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TaskForm from './TaskForm';
import { createTask } from '../api';

vi.mock('../api', () => ({ createTask: vi.fn() }));

const onTaskAdded = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(window, 'alert').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('TaskForm', () => {
  it('кнопка добавления неактивна при пустом тексте', () => {
    render(<TaskForm onTaskAdded={onTaskAdded} />);

    expect(screen.getByRole('button', { name: 'Добавить' })).toBeDisabled();
  });

  it('создаёт задачу с обрезанным текстом и выбранными category/priority', async () => {
    const user = userEvent.setup();
    createTask.mockResolvedValueOnce({ id: 1 });
    render(<TaskForm onTaskAdded={onTaskAdded} />);

    await user.type(screen.getByPlaceholderText('Что нужно сделать?'), '  Купить молоко  ');
    const [categorySelect, prioritySelect] = screen.getAllByRole('combobox');
    await user.selectOptions(categorySelect, 'personal');
    await user.selectOptions(prioritySelect, 'high');
    await user.click(screen.getByRole('button', { name: 'Добавить' }));

    expect(createTask).toHaveBeenCalledWith({
      text: 'Купить молоко',
      category: 'personal',
      priority: 'high',
    });
    expect(screen.getByPlaceholderText('Что нужно сделать?')).toHaveValue('');
    expect(onTaskAdded).toHaveBeenCalledTimes(1);
  });

  it('не отправляет форму с пробелами', async () => {
    const user = userEvent.setup();
    render(<TaskForm onTaskAdded={onTaskAdded} />);

    await user.type(screen.getByPlaceholderText('Что нужно сделать?'), '   ');

    expect(screen.getByRole('button', { name: 'Добавить' })).toBeDisabled();
    expect(createTask).not.toHaveBeenCalled();
  });

  it('показывает alert при ошибке создания и не очищает поле', async () => {
    const user = userEvent.setup();
    createTask.mockRejectedValueOnce(new Error('network error'));
    render(<TaskForm onTaskAdded={onTaskAdded} />);

    await user.type(screen.getByPlaceholderText('Что нужно сделать?'), 'Задача');
    await user.click(screen.getByRole('button', { name: 'Добавить' }));

    expect(window.alert).toHaveBeenCalledWith('Ошибка при создании задачи');
    expect(screen.getByPlaceholderText('Что нужно сделать?')).toHaveValue('Задача');
    expect(onTaskAdded).not.toHaveBeenCalled();
  });
});
