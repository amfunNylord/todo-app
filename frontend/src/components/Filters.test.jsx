import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Filters from './Filters';

const onFilterChange = vi.fn();
const onSearchChange = vi.fn();

function ControlledFilters({ initialFilter = 'all', initialSearch = '' }) {
  const [filter, setFilter] = useState(initialFilter);
  const [search, setSearch] = useState(initialSearch);

  return (
    <Filters
      filter={filter}
      onFilterChange={(value) => {
        setFilter(value);
        onFilterChange(value);
      }}
      search={search}
      onSearchChange={(value) => {
        setSearch(value);
        onSearchChange(value);
      }}
    />
  );
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('Filters', () => {
  it('подсвечивает активный фильтр и передаёт выбранное значение', async () => {
    const user = userEvent.setup();
    render(<ControlledFilters initialFilter="active" />);

    expect(screen.getByRole('button', { name: 'Активные' })).toHaveClass('active');
    expect(screen.getByRole('button', { name: 'Все' })).not.toHaveClass('active');

    await user.click(screen.getByRole('button', { name: 'Выполненные' }));
    expect(onFilterChange).toHaveBeenCalledWith('completed');
    expect(screen.getByRole('button', { name: 'Выполненные' })).toHaveClass('active');

    await user.click(screen.getByRole('button', { name: 'Все' }));
    expect(onFilterChange).toHaveBeenCalledWith('all');
  });

  it('передаёт текст поиска при вводе', async () => {
    const user = userEvent.setup();
    render(<ControlledFilters />);

    const searchInput = screen.getByPlaceholderText('Поиск задач...');
    await user.type(searchInput, 'молоко');

    expect(searchInput).toHaveValue('молоко');
    expect(onSearchChange).toHaveBeenLastCalledWith('молоко');
  });
});
