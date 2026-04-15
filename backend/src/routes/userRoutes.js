const express = require('express');
const { body } = require('express-validator');
const { updateProfile } = require('../controllers/userController');
const { authenticate } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

const router = express.Router();

/**
 * @swagger
 * /api/users/profile:
 *   put:
 *     summary: Atualizar perfil do usuário
 *     tags: [Usuários]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: João Silva Atualizado
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 minLength: 6
 *                 description: Nova senha (requer currentPassword)
 *               currentPassword:
 *                 type: string
 *                 description: Senha atual (obrigatória para trocar a senha)
 *               avatar:
 *                 type: string
 *                 format: binary
 *                 description: Imagem de perfil (JPEG, PNG ou WebP, máx 5MB)
 *     responses:
 *       200:
 *         description: Perfil atualizado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message: { type: string }
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *       400:
 *         description: Dados inválidos
 *       401:
 *         description: Não autorizado ou senha incorreta
 *       409:
 *         description: E-mail já em uso
 */
router.put(
  '/profile',
  authenticate,
  upload.single('avatar'),
  [
    body('name').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Nome deve ter entre 2 e 100 caracteres'),
    body('email').optional().isEmail().normalizeEmail().withMessage('E-mail inválido'),
    body('password').optional().isLength({ min: 6 }).withMessage('Senha deve ter pelo menos 6 caracteres'),
  ],
  updateProfile
);

module.exports = router;
