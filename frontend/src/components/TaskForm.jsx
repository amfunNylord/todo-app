import React, { useState } from 'react';
import { createTask } from '../api';

export default function TaskForm({ onTaskAdded }) {
  const [text, setText] = useState('');
  const [category, setCategory] = useState('work');
  const [priority, setPriority] = useState('medium');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    try {
      setSubmitting(true);
      await createTask({ text: text.trim(), category, priority });
      setText('');
      onTaskAdded();
    } catch (err) {
      alert('Ошибка при создании задачи');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="input-section" onSubmit={handleSubmit}>
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Что нужно сделать?"
        maxLength={200}
      />
      <select value={category} onChange={(e) => setCategory(e.target.value)}>
        <option value="work">💼 Работа</option>
        <option value="personal">🏠 Личное</option>
        <option value="shopping">🛒 Покупки</option>
        <option value="health">❤️ Здоровье</option>
      </select>
      <select value={priority} onChange={(e) => setPriority(e.target.value)}>
        <option value="high">🔴 Высокий</option>
        <option value="medium">🟡 Средний</option>
        <option value="low">🟢 Низкий</option>
      </select>
      <button type="submit" className="btn btn-primary" disabled={submitting || !text.trim()}>
        {submitting ? 'Добавление...' : 'Добавить'}
      </button>
    </form>
  );
}
