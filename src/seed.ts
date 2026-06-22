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
        role: 'uploader',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
        verified: true,
      },
    }),
    prisma.user.create({
      data: {
        name: 'Sarah Properties',
        email: 'sarah@property.com',
        password: '$2a$10$dummy',
        role: 'uploader',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
        verified: true,
      },
    }),
    prisma.user.create({
      data: {
        name: 'Austin Homes',
        email: 'austin@homes.com',
        password: '$2a$10$dummy',
        role: 'uploader',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Austin',
        verified: false,
      },
    }),
    prisma.user.create({
      data: {
        name: 'Admin User',
        email: 'admin@househunters.com',
        password: '$2a$10$dummy',
        role: 'admin',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin',
        verified: true,
      },
    }),
  ]);

  const [john, sarah, austin, admin] = users;

  await prisma.property.createMany({
    data: [
      {
        title: 'Modern Mansion with Garden',
        description: 'Stunning modern mansion with panoramic views, located in the heart of Karen. Features include infinity pool, smart home system, and private garden.',
        price: 350000,
        location: 'Karen, Nairobi',
        address: '123 Miotoni Lane',
        caretakerName: 'John Kamau',
        caretakerPhone: '+254 712 345 678',
        bedrooms: 5,
        bathrooms: 4,
        sqft: 4500,
        units: 1,
        type: 'mansion',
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
        description: 'Brand new luxury apartment in Westlands with floor-to-ceiling windows, concierge service, and premium finishes.',
        price: 85000,
        location: 'Westlands, Nairobi',
        address: '456 Mpaka Road',
        caretakerName: 'Grace Wanjiku',
        caretakerPhone: '+254 723 456 789',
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
        title: 'Spacious Two Bedroom in South B',
        description: 'Modern two bedroom unit with spacious rooms, perfect for a small family. Close to schools and shopping centers.',
        price: 35000,
        location: 'South B, Nairobi',
        address: '789 Makindu Road',
        caretakerName: 'Peter Ochieng',
        caretakerPhone: '+254 734 567 890',
        bedrooms: 2,
        bathrooms: 1,
        sqft: 800,
        units: 4,
        type: 'two_bedroom',
        status: 'for_rent',
        images: ['https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=800'],
        amenities: ['Parking', 'Water Tank', 'Security', 'Community Area'],
        postedById: austin.id,
        postedDate: new Date('2024-01-18'),
        featured: false,
      },
      {
        title: 'Single Room in Kasarani',
        description: 'Affordable single room in a quiet neighborhood with good access to public transport and shopping.',
        price: 8000,
        location: 'Kasarani, Nairobi',
        address: '101 Mwiki Road',
        caretakerName: 'Mary Akinyi',
        caretakerPhone: '+254 745 678 901',
        bedrooms: 1,
        bathrooms: 1,
        sqft: 200,
        units: 10,
        type: 'single_room',
        status: 'for_rent',
        images: ['https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800'],
        amenities: ['Water', 'Electricity', 'Security'],
        postedById: admin.id,
        postedDate: new Date('2024-01-22'),
        featured: true,
      },
      {
        title: "Servants' Quarter in Lavington",
        description: 'Well-maintained servants quarter with separate entrance, ideal for domestic staff accommodation.',
        price: 5000,
        location: 'Lavington, Nairobi',
        address: '55 James Gichuru Road',
        caretakerName: 'David Mwangi',
        caretakerPhone: '+254 756 789 012',
        bedrooms: 1,
        bathrooms: 1,
        sqft: 150,
        units: 3,
        type: 'servants_quarter',
        status: 'for_rent',
        images: ['https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=800'],
        amenities: ['Water', 'Electricity'],
        postedById: admin.id,
        postedDate: new Date('2024-01-25'),
        featured: false,
      },
      {
        title: 'Studio Apartment in Kilimani',
        description: 'Modern studio apartment with kitchenette and ensuite bathroom. Perfect for a single professional.',
        price: 18000,
        location: 'Kilimani, Nairobi',
        address: '22 Argwings Kodhek Road',
        caretakerName: 'Susan Nyambura',
        caretakerPhone: '+254 767 890 123',
        bedrooms: 1,
        bathrooms: 1,
        sqft: 350,
        units: 6,
        type: 'studio',
        status: 'for_rent',
        images: ['https://images.unsplash.com/photo-1536376072261-38c75010e6c9?auto=format&fit=crop&w=800'],
        amenities: ['Security', 'Parking', 'Water'],
        postedById: john.id,
        postedDate: new Date('2024-02-01'),
        featured: false,
      },
      {
        title: 'One Bedroom in Kileleshwa',
        description: 'Beautiful one bedroom unit with a balcony, fitted kitchen, and ample closet space.',
        price: 25000,
        location: 'Kileleshwa, Nairobi',
        address: '44 Matumbato Road',
        caretakerName: 'James Kariuki',
        caretakerPhone: '+254 778 901 234',
        bedrooms: 1,
        bathrooms: 1,
        sqft: 500,
        units: 8,
        type: 'one_bedroom',
        status: 'for_rent',
        images: ['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800'],
        amenities: ['Security', 'Parking', 'Water', 'Gym'],
        postedById: sarah.id,
        postedDate: new Date('2024-02-05'),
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
