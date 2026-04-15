const express = require('express');
const { body } = require('express-validator');
const {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  updateTaskTime,
} = require('../controllers/taskController');
const { authenticate } = require('../middlewares/auth');

const router = express.Router();

/**
 * @swagger
 * /api/tasks:
 *   get:
 *     summary: Listar tarefas do usuário
 *     tags: [Tarefas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, in_progress, paused, completed]
 *         description: Filtrar por status
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *           enum: [low, medium, high]
 *         description: Filtrar por prioridade
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Pesquisar por título ou descrição
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *     responses:
 *       200:
 *         description: Lista de tarefas
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 tasks:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Task'
 *                 total:
 *                   type: integer
 *                 page:
 *                   type: integer
 *                 totalPages:
 *                   type: integer
 */
router.get('/', authenticate, getTasks);

/**
 * @swagger
 * /api/tasks:
 *   post:
 *     summary: Criar nova tarefa
 *     tags: [Tarefas]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title]
 *             properties:
 *               title:
 *                 type: string
 *                 example: Estudar Node.js
 *               description:
 *                 type: string
 *                 example: Aprender Express e Sequelize
 *               priority:
 *                 type: string
 *                 enum: [low, medium, high]
 *                 default: medium
 *               dueDate:
 *                 type: string
 *                 format: date
 *                 example: '2024-12-31'
 *     responses:
 *       201:
 *         description: Tarefa criada com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message: { type: string }
 *                 task:
 *                   $ref: '#/components/schemas/Task'
 *       400:
 *         description: Dados inválidos
 */
router.post(
  '/',
  authenticate,
  [
    body('title').trim().notEmpty().withMessage('Título é obrigatório').isLength({ max: 200 }),
    body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Prioridade inválida'),
    body('dueDate').optional().isDate().withMessage('Data inválida'),
  ],
  createTask
);

/**
 * @swagger
 * /api/tasks/{id}:
 *   put:
 *     summary: Atualizar tarefa
 *     tags: [Tarefas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID da tarefa
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [pending, in_progress, paused, completed]
 *               priority:
 *                 type: string
 *                 enum: [low, medium, high]
 *               timeSpent:
 *                 type: integer
 *                 description: Tempo em segundos
 *               dueDate:
 *                 type: string
 *                 format: date
 *     responses:
 *       200:
 *         description: Tarefa atualizada
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message: { type: string }
 *                 task:
 *                   $ref: '#/components/schemas/Task'
 *       404:
 *         description: Tarefa não encontrada
 */
router.put(
  '/:id',
  authenticate,
  [
    body('title').optional().trim().notEmpty().isLength({ max: 200 }),
    body('status').optional().isIn(['pending', 'in_progress', 'paused', 'completed']),
    body('priority').optional().isIn(['low', 'medium', 'high']),
    body('timeSpent').optional().isInt({ min: 0 }),
    body('dueDate').optional({ nullable: true }).isDate(),
  ],
  updateTask
);

/**
 * @swagger
 * /api/tasks/{id}/time:
 *   patch:
 *     summary: Atualizar tempo gasto na tarefa (timer)
 *     tags: [Tarefas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [timeSpent]
 *             properties:
 *               timeSpent:
 *                 type: integer
 *                 description: Total de segundos gastos na tarefa
 *                 example: 3600
 *     responses:
 *       200:
 *         description: Tempo atualizado
 *       404:
 *         description: Tarefa não encontrada
 */
router.patch('/:id/time', authenticate, updateTaskTime);

/**
 * @swagger
 * /api/tasks/{id}:
 *   delete:
 *     summary: Excluir tarefa
 *     tags: [Tarefas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Tarefa excluída
 *       404:
 *         description: Tarefa não encontrada
 */
router.delete('/:id', authenticate, deleteTask);

module.exports = router;
