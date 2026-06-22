import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { authenticate } from '../middleware/auth';
import { Prisma } from '@prisma/client';

const router = Router();

const typeMap: Record<string, string> = {
  house: 'house',
  apartment: 'apartment',
  condo: 'condo',
  townhouse: 'townhouse',
};

const statusMap: Record<string, string> = {
  'for-sale': 'for_sale',
  'for-rent': 'for_rent',
  sold: 'sold',
};

const reverseStatusMap: Record<string, string> = {
  for_sale: 'for-sale',
  for_rent: 'for-rent',
  sold: 'sold',
};

const createPropertySchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().min(1),
  price: z.number().positive(),
  location: z.string().min(1),
  address: z.string().min(1),
  bedrooms: z.number().int().min(0),
  bathrooms: z.number().min(0),
  sqft: z.number().int().positive(),
  units: z.number().int().positive().default(1),
  type: z.enum(['house', 'apartment', 'condo', 'townhouse']),
  status: z.enum(['for-sale', 'for-rent', 'sold']).default('for-sale'),
  images: z.array(z.string()).default([]),
  amenities: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  postedDate: z.string().optional(),
});

function formatProperty(p: any) {
  return {
    ...p,
    status: reverseStatusMap[p.status] || p.status,
    postedBy: p.postedBy ? { name: p.postedBy.name, avatar: p.postedBy.avatar, verified: p.postedBy.verified } : undefined,
  };
}

router.get('/', async (req: Request, res: Response) => {
  try {
    const { type, minPrice, maxPrice, location, bedrooms } = req.query;

    const where: Prisma.PropertyWhereInput = {};

    if (type && typeMap[type as string]) {
      where.type = typeMap[type as string] as any;
    }
    if (minPrice) {
      where.price = { ...(where.price as any || {}), gte: Number(minPrice) };
    }
    if (maxPrice) {
      where.price = { ...(where.price as any || {}), lte: Number(maxPrice) };
    }
    if (location) {
      where.location = { contains: location as string, mode: 'insensitive' };
    }
    if (bedrooms) {
      where.bedrooms = { gte: Number(bedrooms) };
    }

    const properties = await prisma.property.findMany({
      where,
      include: { postedBy: { select: { name: true, avatar: true, verified: true } } },
      orderBy: { createdAt: 'desc' },
    });

    return res.json({
      success: true,
      count: properties.length,
      data: properties.map(formatProperty),
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, error: 'Failed to fetch properties' });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const property = await prisma.property.findUnique({
      where: { id },
      include: { postedBy: { select: { name: true, avatar: true, verified: true } } },
    });

    if (!property) {
      return res.status(404).json({ success: false, error: 'Property not found' });
    }

    return res.json({ success: true, data: formatProperty(property) });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, error: 'Failed to fetch property' });
  }
});

router.post('/', authenticate, async (req: Request, res: Response) => {
  try {
    const body = createPropertySchema.parse(req.body);

    const property = await prisma.property.create({
      data: {
        title: body.title,
        description: body.description,
        price: body.price,
        location: body.location,
        address: body.address,
        bedrooms: body.bedrooms,
        bathrooms: body.bathrooms,
        sqft: body.sqft,
        units: body.units,
        type: typeMap[body.type] as any,
        status: (statusMap[body.status] || 'for_sale') as any,
        images: body.images,
        amenities: body.amenities,
        featured: body.featured,
        postedById: req.user!.userId,
        postedDate: body.postedDate ? new Date(body.postedDate) : new Date(),
      },
      include: { postedBy: { select: { name: true, avatar: true, verified: true } } },
    });

    return res.status(201).json({ success: true, data: formatProperty(property) });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ success: false, error: err.errors[0].message });
    }
    console.error(err);
    return res.status(500).json({ success: false, error: 'Failed to create property' });
  }
});

router.put('/:id', authenticate, async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const existing = await prisma.property.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Property not found' });
    }
    if (existing.postedById !== req.user!.userId) {
      return res.status(403).json({ success: false, error: 'Not authorized to update this property' });
    }

    const body = createPropertySchema.partial().parse(req.body);

    const data: any = {};
    if (body.title !== undefined) data.title = body.title;
    if (body.description !== undefined) data.description = body.description;
    if (body.price !== undefined) data.price = body.price;
    if (body.location !== undefined) data.location = body.location;
    if (body.address !== undefined) data.address = body.address;
    if (body.bedrooms !== undefined) data.bedrooms = body.bedrooms;
    if (body.bathrooms !== undefined) data.bathrooms = body.bathrooms;
    if (body.sqft !== undefined) data.sqft = body.sqft;
    if (body.units !== undefined) data.units = body.units;
    if (body.type !== undefined) data.type = typeMap[body.type];
    if (body.status !== undefined) data.status = statusMap[body.status];
    if (body.images !== undefined) data.images = body.images;
    if (body.amenities !== undefined) data.amenities = body.amenities;
    if (body.featured !== undefined) data.featured = body.featured;

    const property = await prisma.property.update({
      where: { id },
      data,
      include: { postedBy: { select: { name: true, avatar: true, verified: true } } },
    });

    return res.json({ success: true, data: formatProperty(property) });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ success: false, error: err.errors[0].message });
    }
    console.error(err);
    return res.status(500).json({ success: false, error: 'Failed to update property' });
  }
});

router.delete('/:id', authenticate, async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const existing = await prisma.property.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Property not found' });
    }
    if (existing.postedById !== req.user!.userId) {
      return res.status(403).json({ success: false, error: 'Not authorized to delete this property' });
    }

    await prisma.property.delete({ where: { id } });

    return res.json({ success: true, data: { id } });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, error: 'Failed to delete property' });
  }
});

export default router;
