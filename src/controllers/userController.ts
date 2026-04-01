import { Request, Response } from 'express';
import { User, Role } from '../models';
import { UserRole } from '../models/Role';

export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const users = await User.findAll({
      include: [{ model: Role, as: 'role' }],
      attributes: { exclude: ['password'] }
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users' });
  }
};

export const createUser = async (req: Request, res: Response) => {
  try {
    const { username, email, password, roleName, status } = req.body;

    const role = await Role.findOne({ where: { name: roleName || UserRole.VIEWER } });
    if (!role) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const newUser = await User.create({
      username,
      email,
      password,
      roleId: role.id,
      status: status || 'active',
    });

    const userResponse = newUser.toJSON();
    delete userResponse.password;

    res.status(201).json({ ...userResponse, role: { name: role.name } });
  } catch (error: any) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ message: 'Username or email already exists' });
    }
    res.status(500).json({ message: 'Error creating user' });
  }
};

export const updateUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { username, email, roleName, status, password } = req.body;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (roleName) {
      const role = await Role.findOne({ where: { name: roleName } });
      if (!role) return res.status(400).json({ message: 'Invalid role' });
      user.roleId = role.id;
    }

    if (username) user.username = username;
    if (email) user.email = email;
    if (status) user.status = status;
    if (password) user.password = password;

    await user.save();

    const updatedUser = await User.findByPk(id, {
      include: [{ model: Role, as: 'role' }],
      attributes: { exclude: ['password'] }
    });

    res.json(updatedUser);
  } catch (error: any) {
    res.status(500).json({ message: 'Error updating user' });
  }
};

export const deleteUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    await user.destroy();
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting user' });
  }
};
