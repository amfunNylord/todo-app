import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import StatsBar from './StatsBar';

describe('StatsBar', () => {
  it('отображает все показатели статистики', () => {
    render(
      <StatsBar stats={{ total: 10, completed: 4, pending: 6, highPriority: 2 }} />
    );

    expect(screen.getByText('10')).toBeInTheDocument();
    expect(screen.getByText('Всего задач')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByText('Выполнено')).toBeInTheDocument();
    expect(screen.getByText('6')).toBeInTheDocument();
    expect(screen.getByText('Осталось')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('Важных')).toBeInTheDocument();
  });
});
