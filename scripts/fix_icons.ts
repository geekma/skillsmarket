
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  // Fix Spider -> Globe (Spider doesn't exist in Lucide)
  await prisma.category.updateMany({
    where: { icon: 'Spider' },
    data: { icon: 'Globe' }
  });

  // Maybe change 'Development' from 'Code' to 'Terminal' for a better look if preferred, 
  // but 'Code' is fine.
  
  // 'Social Media' - 'Share' is okay, but 'Hashtag' or 'Users' might be better.
  // I'll leave 'Share' as it's fine.

  console.log('Final icon fixes applied.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
