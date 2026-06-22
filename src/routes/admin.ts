import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.use(authenticate, authorize('admin'));

router.get('/users', async (_req: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, phone: true, verified: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({ success: true, count: users.length, data: users });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, error: 'Failed to fetch users' });
  }
});

router.put('/users/:id/role', async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const { role } = req.body;

    if (!['user', 'uploader', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, error: 'Invalid role' });
    }

    const user = await prisma.user.update({
      where: { id },
      data: { role },
      select: { id: true, name: true, email: true, role: true },
    });

    return res.json({ success: true, data: user });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, error: 'Failed to update user role' });
  }
});

router.get('/properties', async (_req: Request, res: Response) => {
  try {
    const properties = await prisma.property.findMany({
      include: { postedBy: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({ success: true, count: properties.length, data: properties });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, error: 'Failed to fetch properties' });
  }
});

router.get('/payments', async (_req: Request, res: Response) => {
  try {
    const payments = await prisma.payment.findMany({
      include: { user: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    });

    const totalRevenue = payments.reduce((sum, p) => sum + p.amount, 0);

    return res.json({
      success: true,
      count: payments.length,
      totalRevenue,
      data: payments,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, error: 'Failed to fetch payments' });
  }
});

router.get('/stats', async (_req: Request, res: Response) => {
  try {
    const [totalUsers, totalUploaders, totalProperties, totalPayments] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: 'uploader' } }),
      prisma.property.count(),
      prisma.payment.count({ where: { status: 'completed' } }),
    ]);

    const revenueAgg = await prisma.payment.aggregate({
      where: { status: 'completed' },
      _sum: { amount: true },
    });

    return res.json({
      success: true,
      data: {
        totalUsers,
        totalUploaders,
        totalProperties,
        totalPayments,
        totalRevenue: revenueAgg._sum.amount || 0,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, error: 'Failed to fetch stats' });
  }
});

export default router;
