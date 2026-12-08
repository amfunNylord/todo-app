import React from 'react';

export default function StatsBar({ stats }) {
  return (
    <div className="stats-bar">
      <div className="stat-card">
        <div className="number">{stats.total}</div>
        <div className="label">Всего задач</div>
      </div>
      <div className="stat-card">
        <div className="number">{stats.completed}</div>
        <div className="label">Выполнено</div>
      </div>
      <div className="stat-card">
        <div className="number">{stats.pending}</div>
        <div className="label">Осталось</div>
      </div>
      <div className="stat-card">
        <div className="number">{stats.highPriority}</div>
        <div className="label">Важных</div>
      </div>
    </div>
  );
}
