import React, { useState, useEffect, useCallback } from 'react';
import TaskList from './components/TaskList';
import TaskForm from './components/TaskForm';
import StatsBar from './components/StatsBar';
import Filters from './components/Filters';
import { fetchTasks, fetchStats } from './api';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0, highPriority: 0 });
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [tasksData, statsData] = await Promise.all([fetchTasks(), fetchStats()]);
      setTasks(tasksData);
      setStats(statsData);
    } catch (err) {
      setError('Не удалось загрузить данные. Убедитесь, что сервер запущен.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredTasks = tasks.filter((task) => {
    if (filter === 'active' && task.completed) return false;
    if (filter === 'completed' && !task.completed) return false;
    if (search && !task.text.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <>
      <header>
        <h1>📋 TaskFlow</h1>
        <p>Управляйте задачами эффективно</p>
      </header>

      <StatsBar stats={stats} />

      <div className="main-card">
        {error && <div className="error">{error}</div>}

        <TaskForm onTaskAdded={loadData} />

        <Filters filter={filter} onFilterChange={setFilter} search={search} onSearchChange={setSearch} />

        {loading ? (
          <div className="loading">⏳ Загрузка...</div>
        ) : (
          <TaskList tasks={filteredTasks} onTasksChanged={loadData} />
        )}
      </div>
    </>
  );
}
