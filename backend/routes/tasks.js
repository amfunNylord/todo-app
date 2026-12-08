const express = require('express');
const router = express.Router();
const Task = require('../models/Task');

// Получить все задачи
router.get('/', async (req, res) => {
  try {
    const tasks = await Task.getAll();
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Получить статистику
router.get('/stats', async (req, res) => {
  try {
    const stats = await Task.getStats();
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Создать задачу
router.post('/', async (req, res) => {
  try {
    const { text, category, priority } = req.body;
    
    if (!text || !text.trim()) {
      return res.status(400).json({ error: 'Text is required' });
    }

    const task = await Task.create({
      text: text.trim(),
      category: category || 'work',
      priority: priority || 'medium'
    });

    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Обновить задачу
router.put('/:id', async (req, res) => {
  try {
    const { text, category, priority } = req.body;
    const task = await Task.getById(req.params.id);

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const updated = await Task.update(req.params.id, {
      text: text || task.text,
      category: category || task.category,
      priority: priority || task.priority
    });

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Переключить статус
router.patch('/:id/toggle', async (req, res) => {
  try {
    const task = await Task.getById(req.params.id);

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const updated = await Task.toggle(req.params.id);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Удалить задачу
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.getById(req.params.id);

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    await Task.delete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
