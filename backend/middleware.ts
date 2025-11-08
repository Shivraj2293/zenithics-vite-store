import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client'; // Import PrismaClient

const JWT_SECRET = 'XlNJGwDyOrqEeIFgURRKnvgiWDK8jQEmgiHydjapizg'; // Must match index.ts

// We need to tell TypeScript that our 'req' object will have 'user' and 'prisma'
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
      };
      prisma?: PrismaClient;
    }
  }
}

export const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (token == null) {
    return res.status(401).json({ error: 'No token provided' });
  }

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) {
      return res.status(403).json({ error: 'Token is invalid' });
    }
    req.user = user as { userId: string };
    next();
  });
};

export const isAdmin = async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  
  const userId = req.user.userId;
  const prisma = (req as any).prisma as PrismaClient; // Get prisma from the request
  
  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    
    if (user && user.role === 'ADMIN') {
      next(); // User is an admin, proceed
    } else {
      res.status(403).json({ error: 'Forbidden: Requires admin access' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
};