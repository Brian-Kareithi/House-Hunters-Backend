import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/', authenticate, async (req: Request, res: Response) => {
  try {
    const existing = await prisma.payment.findFirst({
      where: { userId: req.user!.userId, status: 'completed' },
    });

    if (existing) {
      return res.status(400).json({ success: false, error: 'Already paid. You already have access to caretaker contacts.' });
    }

    const payment = await prisma.payment.create({
      data: {
        userId: req.user!.userId,
        amount: 200,
        currency: 'KES',
        status: 'completed',
        reference: `PAY-${Date.now()}-${req.user!.userId.slice(0, 8)}`,
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Payment successful! You now have access to caretaker contact information.',
      data: payment,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, error: 'Failed to process payment' });
  }
});

router.get('/status', authenticate, async (req: Request, res: Response) => {
  try {
    const payment = await prisma.payment.findFirst({
      where: { userId: req.user!.userId, status: 'completed' },
    });

    return res.json({
      success: true,
      data: {
        hasPaid: !!payment,
        payment: payment || null,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, error: 'Failed to check payment status' });
  }
});

export default router;
