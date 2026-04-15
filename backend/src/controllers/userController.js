const { validationResult } = require('express-validator');
const path = require('path');
const fs = require('fs');
const { User } = require('../models');

const updateProfile = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Dados inválidos', errors: errors.array() });
    }

    const { name, email, password, currentPassword } = req.body;
    const user = req.user;

    // Verificar se o email já está em uso por outro usuário
    if (email && email !== user.email) {
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res.status(409).json({ message: 'E-mail já está em uso' });
      }
    }

    // Se quiser trocar senha, verificar senha atual
    if (password) {
      if (!currentPassword) {
        return res.status(400).json({ message: 'Senha atual é necessária para trocar a senha' });
      }
      const isValid = await user.comparePassword(currentPassword);
      if (!isValid) {
        return res.status(401).json({ message: 'Senha atual incorreta' });
      }
    }

    // Atualizar campos
    if (name) user.name = name;
    if (email) user.email = email;
    if (password) user.password = password;

    // Avatar upload
    if (req.file) {
      // Remover avatar antigo
      if (user.avatar) {
        const oldPath = path.join(process.env.UPLOAD_PATH || './uploads', user.avatar);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      user.avatar = req.file.filename;
    }

    await user.save();

    res.json({
      message: 'Perfil atualizado com sucesso',
      user: user.toJSON(),
    });
  } catch (error) {
    console.error('Erro ao atualizar perfil:', error);
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
};

module.exports = { updateProfile };
