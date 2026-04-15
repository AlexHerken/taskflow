const { validationResult } = require('express-validator');
const { Task } = require('../models');
const { Op } = require('sequelize');

const getTasks = async (req, res) => {
  try {
    const { status, priority, search, page = 1, limit = 50 } = req.query;
    const where = { user_id: req.user.id };

    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (search) {
      where[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
      ];
    }

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { count, rows } = await Task.findAndCountAll({
      where,
      order: [
        ['status', 'ASC'],
        ['created_at', 'DESC'],
      ],
      limit: parseInt(limit),
      offset,
    });

    res.json({
      tasks: rows,
      total: count,
      page: parseInt(page),
      totalPages: Math.ceil(count / parseInt(limit)),
    });
  } catch (error) {
    console.error('Erro ao buscar tarefas:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
};

const createTask = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Dados inválidos', errors: errors.array() });
    }

    const { title, description, priority, dueDate } = req.body;

    const task = await Task.create({
      title,
      description,
      priority: priority || 'medium',
      due_date: dueDate || null,
      user_id: req.user.id,
    });

    res.status(201).json({ message: 'Tarefa criada com sucesso', task });
  } catch (error) {
    console.error('Erro ao criar tarefa:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
};

const updateTask = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Dados inválidos', errors: errors.array() });
    }

    const task = await Task.findOne({
      where: { id: req.params.id, user_id: req.user.id },
    });

    if (!task) {
      return res.status(404).json({ message: 'Tarefa não encontrada' });
    }

    const { title, description, status, priority, timeSpent, dueDate } = req.body;

    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status !== undefined) task.status = status;
    if (priority !== undefined) task.priority = priority;
    if (timeSpent !== undefined) task.time_spent = timeSpent;
    if (dueDate !== undefined) task.due_date = dueDate;

    await task.save();

    res.json({ message: 'Tarefa atualizada com sucesso', task });
  } catch (error) {
    console.error('Erro ao atualizar tarefa:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
};

const deleteTask = async (req, res) => {
  try {
    const task = await Task.findOne({
      where: { id: req.params.id, user_id: req.user.id },
    });

    if (!task) {
      return res.status(404).json({ message: 'Tarefa não encontrada' });
    }

    await task.destroy();

    res.json({ message: 'Tarefa excluída com sucesso' });
  } catch (error) {
    console.error('Erro ao excluir tarefa:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
};

const updateTaskTime = async (req, res) => {
  try {
    const { timeSpent } = req.body;

    if (timeSpent === undefined || timeSpent < 0) {
      return res.status(400).json({ message: 'Tempo inválido' });
    }

    const task = await Task.findOne({
      where: { id: req.params.id, user_id: req.user.id },
    });

    if (!task) {
      return res.status(404).json({ message: 'Tarefa não encontrada' });
    }

    task.time_spent = timeSpent;
    await task.save();

    res.json({ message: 'Tempo atualizado', task });
  } catch (error) {
    console.error('Erro ao atualizar tempo:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
};

module.exports = { getTasks, createTask, updateTask, deleteTask, updateTaskTime };
