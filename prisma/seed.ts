import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Average reading speed: 200-250 words per minute
// Average words per page: 250-300 words
// So roughly 1 page per minute for average readers
const books = [
  {
    title: "The Great Gatsby",
    author: "F. Scott Fitzgerald",
    pages: 180,
    readingTime: 180, // 3 hours
  },
  {
    title: "To Kill a Mockingbird",
    author: "Harper Lee",
    pages: 281,
    readingTime: 281, // ~4.7 hours
  },
  {
    title: "1984",
    author: "George Orwell",
    pages: 328,
    readingTime: 328, // ~5.5 hours
  },
  {
    title: "Pride and Prejudice",
    author: "Jane Austen",
    pages: 432,
    readingTime: 432, // ~7.2 hours
  },
  {
    title: "The Catcher in the Rye",
    author: "J.D. Salinger",
    pages: 214,
    readingTime: 214, // ~3.6 hours
  },
  {
    title: "The Hobbit",
    author: "J.R.R. Tolkien",
    pages: 310,
    readingTime: 310, // ~5.2 hours
  },
  {
    title: "Animal Farm",
    author: "George Orwell",
    pages: 112,
    readingTime: 112, // ~1.9 hours
  },
  {
    title: "The Old Man and the Sea",
    author: "Ernest Hemingway",
    pages: 127,
    readingTime: 127, // ~2.1 hours
  },
  {
    title: "The Alchemist",
    author: "Paulo Coelho",
    pages: 163,
    readingTime: 163, // ~2.7 hours
  },
  {
    title: "The Little Prince",
    author: "Antoine de Saint-Exupéry",
    pages: 96,
    readingTime: 96, // ~1.6 hours
  },
  {
    title: "Siddhartha",
    author: "Hermann Hesse",
    pages: 152,
    readingTime: 152, // ~2.5 hours
  },
  {
    title: "The Metamorphosis",
    author: "Franz Kafka",
    pages: 55,
    readingTime: 55, // ~1 hour
  },
  {
    title: "The Stranger",
    author: "Albert Camus",
    pages: 123,
    readingTime: 123, // ~2 hours
  },
  {
    title: "The Picture of Dorian Gray",
    author: "Oscar Wilde",
    pages: 254,
    readingTime: 254, // ~4.2 hours
  },
  {
    title: "Frankenstein",
    author: "Mary Shelley",
    pages: 280,
    readingTime: 280, // ~4.7 hours
  },
  {
    title: "Dracula",
    author: "Bram Stoker",
    pages: 418,
    readingTime: 418, // ~7 hours
  },
  {
    title: "The Time Machine",
    author: "H.G. Wells",
    pages: 118,
    readingTime: 118, // ~2 hours
  },
  {
    title: "The War of the Worlds",
    author: "H.G. Wells",
    pages: 192,
    readingTime: 192, // ~3.2 hours
  },
  {
    title: "The Invisible Man",
    author: "H.G. Wells",
    pages: 180,
    readingTime: 180, // ~3 hours
  },
  {
    title: "The Island of Dr. Moreau",
    author: "H.G. Wells",
    pages: 160,
    readingTime: 160, // ~2.7 hours
  },
]

async function main() {
  console.log('Seeding database...')
  
  // Clear existing books
  await prisma.book.deleteMany()
  
  // Insert new books
  for (const book of books) {
    await prisma.book.create({
      data: book,
    })
  }
  
  console.log('Database seeded successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
