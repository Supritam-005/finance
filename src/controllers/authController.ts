import { Request, Response } from 'express';
import { User, Role } from '../models';
import { generateToken } from '../utils/jwt';
import { UserRole } from '../models/Role';

export const login = async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({ 
      where: { username },
      include: [{ model: Role, as: 'role' }]
    });

    if (!user || !user.comparePassword(password)) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (user.status === 'inactive') {
      return res.status(403).json({ message: 'Account is inactive' });
    }

    const roleName = (user as any).role.name;
    const token = generateToken({
      userId: user.id,
      roleId: user.roleId,
      role: roleName,
    });

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: roleName,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
