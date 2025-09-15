import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Average reading speed: 275 words per minute (middle of 250-300 range)
// Reading time calculated as: wordCount / 275

const books = [
  {
    title: "The Great Gatsby",
    author: "F. Scott Fitzgerald",
    pages: 180,
    wordCount: 47000,
    readingTime: Math.ceil(47000 / 275), // ~171 minutes (2.8 hours)
  },
  {
    title: "To Kill a Mockingbird",
    author: "Harper Lee",
    pages: 281,
    wordCount: 99000,
    readingTime: Math.ceil(99000 / 275), // ~360 minutes (6 hours)
  },
  {
    title: "1984",
    author: "George Orwell",
    pages: 328,
    wordCount: 89000,
    readingTime: Math.ceil(89000 / 275), // ~324 minutes (5.4 hours)
  },
  {
    title: "Pride and Prejudice",
    author: "Jane Austen",
    pages: 432,
    wordCount: 122000,
    readingTime: Math.ceil(122000 / 275), // ~444 minutes (7.4 hours)
  },
  {
    title: "The Catcher in the Rye",
    author: "J.D. Salinger",
    pages: 214,
    wordCount: 73000,
    readingTime: Math.ceil(73000 / 275), // ~266 minutes (4.4 hours)
  },
  {
    title: "The Hobbit",
    author: "J.R.R. Tolkien",
    pages: 310,
    wordCount: 95000,
    readingTime: Math.ceil(95000 / 275), // ~346 minutes (5.8 hours)
  },
  {
    title: "Animal Farm",
    author: "George Orwell",
    pages: 112,
    wordCount: 30000,
    readingTime: Math.ceil(30000 / 275), // ~109 minutes (1.8 hours)
  },
  {
    title: "The Old Man and the Sea",
    author: "Ernest Hemingway",
    pages: 127,
    wordCount: 27000,
    readingTime: Math.ceil(27000 / 275), // ~98 minutes (1.6 hours)
  },
  {
    title: "The Alchemist",
    author: "Paulo Coelho",
    pages: 163,
    wordCount: 35000,
    readingTime: Math.ceil(35000 / 275), // ~127 minutes (2.1 hours)
  },
  {
    title: "The Little Prince",
    author: "Antoine de Saint-Exupéry",
    pages: 96,
    wordCount: 16000,
    readingTime: Math.ceil(16000 / 275), // ~58 minutes (1 hour)
  },
  {
    title: "Siddhartha",
    author: "Hermann Hesse",
    pages: 152,
    wordCount: 32000,
    readingTime: Math.ceil(32000 / 275), // ~116 minutes (1.9 hours)
  },
  {
    title: "The Metamorphosis",
    author: "Franz Kafka",
    pages: 55,
    wordCount: 12000,
    readingTime: Math.ceil(12000 / 275), // ~44 minutes (0.7 hours)
  },
  {
    title: "The Stranger",
    author: "Albert Camus",
    pages: 123,
    wordCount: 36000,
    readingTime: Math.ceil(36000 / 275), // ~131 minutes (2.2 hours)
  },
  {
    title: "The Picture of Dorian Gray",
    author: "Oscar Wilde",
    pages: 254,
    wordCount: 78000,
    readingTime: Math.ceil(78000 / 275), // ~284 minutes (4.7 hours)
  },
  {
    title: "Frankenstein",
    author: "Mary Shelley",
    pages: 280,
    wordCount: 75000,
    readingTime: Math.ceil(75000 / 275), // ~273 minutes (4.5 hours)
  },
  {
    title: "Dracula",
    author: "Bram Stoker",
    pages: 418,
    wordCount: 160000,
    readingTime: Math.ceil(160000 / 275), // ~582 minutes (9.7 hours)
  },
  {
    title: "The Time Machine",
    author: "H.G. Wells",
    pages: 118,
    wordCount: 32000,
    readingTime: Math.ceil(32000 / 275), // ~116 minutes (1.9 hours)
  },
  {
    title: "The War of the Worlds",
    author: "H.G. Wells",
    pages: 192,
    wordCount: 59000,
    readingTime: Math.ceil(59000 / 275), // ~215 minutes (3.6 hours)
  },
  {
    title: "The Invisible Man",
    author: "H.G. Wells",
    pages: 180,
    wordCount: 52000,
    readingTime: Math.ceil(52000 / 275), // ~189 minutes (3.2 hours)
  },
  {
    title: "The Island of Dr. Moreau",
    author: "H.G. Wells",
    pages: 160,
    wordCount: 40000,
    readingTime: Math.ceil(40000 / 275), // ~146 minutes (2.4 hours)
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
