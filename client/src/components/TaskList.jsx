import React, { useState } from 'react';
import { toggleTask, deleteTask, updateTask } from '../api';

const CATEGORY_LABELS = {
  work: '💼 Работа',
  personal: '🏠 Личное',
  shopping: '🛒 Покупки',
  health: '❤️ Здоровье',
};

const PRIORITY_LABELS = {
  high: '🔴 Высокий',
  medium: '🟡 Средний',
  low: '🟢 Низкий',
};

export default function TaskList({ tasks, onTasksChanged }) {
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');

  const handleToggle = async (id) => {
    try {
      await toggleTask(id);
      onTasksChanged();
    } catch (err) {
      alert('Ошибка при обновлении задачи');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Удалить задачу?')) return;
    try {
      await deleteTask(id);
      onTasksChanged();
    } catch (err) {
      alert('Ошибка при удалении задачи');
    }
  };

  const startEdit = (task) => {
    setEditingId(task.id);
    setEditText(task.text);
  };

  const saveEdit = async (id) => {
    if (!editText.trim()) return;
    try {
      await updateTask(id, { text: editText.trim() });
      setEditingId(null);
      onTasksChanged();
    } catch (err) {
      alert('Ошибка при сохранении');
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText('');
  };

  if (tasks.length === 0) {
    return (
      <div className="empty-state">
        <div className="icon">🎉</div>
        <p>Задач нет! Добавьте первую задачу выше.</p>
      </div>
    );
  }

  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <li key={task.id} className={`task-item ${task.completed ? 'completed' : ''}`}>
          <input
            type="checkbox"
            className="task-checkbox"
            checked={!!task.completed}
            onChange={() => handleToggle(task.id)}
          />
          <div className="task-content">
            {editingId === task.id ? (
              <>
                <input
                  type="text"
                  className="edit-input"
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') saveEdit(task.id);
                    if (e.key === 'Escape') cancelEdit();
                  }}
                  autoFocus
                />
                <div className="edit-actions">
                  <button className="btn btn-primary" onClick={() => saveEdit(task.id)}>
                    💾 Сохранить
                  </button>
                  <button className="btn btn-secondary" onClick={cancelEdit}>
                    Отмена
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="task-text">{task.text}</div>
                <div className="task-meta">
                  <span className={`task-category category-${task.category}`}>
                    {CATEGORY_LABELS[task.category]}
                  </span>
                  <span className={`task-priority priority-${task.priority}`}>
                    {PRIORITY_LABELS[task.priority]}
                  </span>
                </div>
              </>
            )}
          </div>
          <div className="task-actions">
            <button onClick={() => startEdit(task)} title="Редактировать">
              ✏️
            </button>
            <button onClick={() => handleDelete(task.id)} title="Удалить">
              🗑️
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
