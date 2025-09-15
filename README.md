# Book Recommender

A simple web application that recommends books based on how much time you have to read. Built with Next.js, PostgreSQL, and shadcn/ui.

## Features

- Enter a time duration in minutes
- Get a book recommendation that fits your available reading time
- "Find Another" button to get different recommendations
- Beautiful, responsive UI with dark mode support
- Reading time estimates based on average reading speed

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript
- **UI**: shadcn/ui, Tailwind CSS
- **Database**: PostgreSQL with Prisma ORM
- **Styling**: Tailwind CSS with custom gradients

## Getting Started

### Prerequisites

- Node.js 18+ 
- PostgreSQL database
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd book-recommender
```

2. Install dependencies:
```bash
npm install
```

3. Set up your database:
   - Create a PostgreSQL database
   - Update the `DATABASE_URL` in `.env` with your database credentials:
   ```
   DATABASE_URL="postgresql://username:password@localhost:5432/book_recommender?schema=public"
   ```

4. Run database migrations and seed data:
```bash
npx prisma migrate dev --name init
npx prisma db seed
```

5. Start the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. Enter how much time you have to read (in minutes)
2. Click "Find Book" to get a recommendation
3. Use "Find Another Book" to get different recommendations
4. The app will find books that can be read within your time frame (±20% flexibility)

## Database Schema

The app uses a simple `Book` model with the following fields:
- `id`: Primary key
- `title`: Book title
- `author`: Author name
- `pages`: Number of pages
- `readingTime`: Estimated reading time in minutes
- `createdAt`/`updatedAt`: Timestamps

## Reading Time Calculation

Reading time estimates are based on an average reading speed of 1 page per minute (approximately 250-300 words per minute). This provides a good baseline for most readers.

## API Endpoints

- `GET /api/books?time={minutes}&exclude={id}` - Get a book recommendation based on available time

## Contributing

Feel free to submit issues and enhancement requests!

## License

This project is open source and available under the [MIT License](LICENSE).
