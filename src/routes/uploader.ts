import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.get('/dashboard', authenticate, authorize('uploader', 'admin'), async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;

    const properties = await prisma.property.findMany({
      where: { postedById: userId },
      orderBy: { createdAt: 'desc' },
    });

    const totalProperties = properties.length;
    const totalViews = 0;
    const activeListings = properties.filter((p) => p.status === 'for_rent' || p.status === 'for_sale').length;

    return res.json({
      success: true,
      data: {
        stats: {
          totalProperties,
          activeListings,
          totalViews,
        },
        properties,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, error: 'Failed to fetch uploader dashboard' });
  }
});

router.get('/properties', authenticate, authorize('uploader', 'admin'), async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const properties = await prisma.property.findMany({
      where: { postedById: userId },
      include: { postedBy: { select: { id: true, name: true, avatar: true, verified: true } } },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({ success: true, count: properties.length, data: properties });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, error: 'Failed to fetch properties' });
  }
});

export default router;
