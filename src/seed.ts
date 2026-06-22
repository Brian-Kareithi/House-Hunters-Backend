import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  const existingUsers = await prisma.user.findMany();
  if (existingUsers.length > 0) {
    console.log('Database already seeded, skipping.');
    return;
  }

  const users = await Promise.all([
    prisma.user.create({
      data: {
        name: 'John Realty',
        email: 'john@realty.com',
        password: '$2a$10$dummy',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
        verified: true,
      },
    }),
    prisma.user.create({
      data: {
        name: 'Sarah Properties',
        email: 'sarah@property.com',
        password: '$2a$10$dummy',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
        verified: true,
      },
    }),
    prisma.user.create({
      data: {
        name: 'Austin Homes',
        email: 'austin@homes.com',
        password: '$2a$10$dummy',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Austin',
        verified: false,
      },
    }),
    prisma.user.create({
      data: {
        name: 'Chicago Properties',
        email: 'chicago@property.com',
        password: '$2a$10$dummy',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Chicago',
        verified: true,
      },
    }),
  ]);

  const [john, sarah, austin, chicago] = users;

  await prisma.property.createMany({
    data: [
      {
        title: 'Modern Villa with Ocean View',
        description: 'Stunning modern villa with panoramic ocean views, located in the heart of Malibu. Features include infinity pool, smart home system, and private beach access.',
        price: 3500000,
        location: 'Malibu, CA',
        address: '123 Ocean View Drive',
        bedrooms: 5,
        bathrooms: 4,
        sqft: 4500,
        units: 1,
        type: 'house',
        status: 'for_sale',
        images: [
          'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=800',
          'https://images.unsplash.com/photo-1613977257592-4871e5fcd7c4?auto=format&fit=crop&w=800',
          'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=800',
        ],
        amenities: ['Pool', 'Gym', 'Garage', 'Garden', 'Smart Home'],
        postedById: john.id,
        postedDate: new Date('2024-01-15'),
        featured: true,
      },
      {
        title: 'Downtown Luxury Apartment',
        description: 'Brand new luxury apartment in downtown with floor-to-ceiling windows, concierge service, and premium finishes.',
        price: 2500,
        location: 'New York, NY',
        address: '456 Manhattan Ave',
        bedrooms: 2,
        bathrooms: 2,
        sqft: 1200,
        units: 12,
        type: 'apartment',
        status: 'for_rent',
        images: ['https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800'],
        amenities: ['Concierge', 'Gym', 'Rooftop', 'Parking', 'Security'],
        postedById: sarah.id,
        postedDate: new Date('2024-01-20'),
        featured: true,
      },
      {
        title: 'Family Townhouse Complex',
        description: 'Modern townhouse complex with 8 units, perfect for families. Each unit comes with private backyard and garage.',
        price: 850000,
        location: 'Austin, TX',
        address: '789 Hill Country Rd',
        bedrooms: 3,
        bathrooms: 2.5,
        sqft: 1800,
        units: 8,
        type: 'townhouse',
        status: 'for_sale',
        images: ['https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=800'],
        amenities: ['Pool', 'Playground', 'Garage', 'Community Center'],
        postedById: austin.id,
        postedDate: new Date('2024-01-18'),
        featured: false,
      },
      {
        title: 'City Center Condo',
        description: 'Modern condo in the city center with excellent amenities and convenient location.',
        price: 550000,
        location: 'Chicago, IL',
        address: '101 Downtown Blvd',
        bedrooms: 2,
        bathrooms: 2,
        sqft: 1200,
        units: 1,
        type: 'condo',
        status: 'for_sale',
        images: ['https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800'],
        amenities: ['Pool', 'Gym', 'Parking', 'Security'],
        postedById: chicago.id,
        postedDate: new Date('2024-01-22'),
        featured: true,
      },
    ],
  });

  console.log('Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
