import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const timeMinutes = searchParams.get('time')
    const excludeId = searchParams.get('exclude')

    if (!timeMinutes) {
      return NextResponse.json({ error: 'Time parameter is required' }, { status: 400 })
    }

    const time = parseInt(timeMinutes)
    if (isNaN(time) || time <= 0) {
      return NextResponse.json({ error: 'Invalid time parameter' }, { status: 400 })
    }

    // Find books that can be read within the given time
    // Allow some flexibility (±20% of the time)
    const minTime = Math.max(1, Math.floor(time * 0.8))
    const maxTime = Math.floor(time * 1.2)

    const whereClause: any = {
      readingTime: {
        gte: minTime,
        lte: maxTime,
      },
    }

    // Exclude a specific book if provided (for "Find Another" functionality)
    if (excludeId) {
      whereClause.id = {
        not: parseInt(excludeId),
      }
    }

    const books = await prisma.book.findMany({
      where: whereClause,
    })

    if (books.length === 0) {
      // If no books fit exactly, find the closest one
      const closestBook = await prisma.book.findFirst({
        where: excludeId ? { id: { not: parseInt(excludeId) } } : {},
        orderBy: {
          readingTime: 'asc',
        },
      })
      
      if (closestBook) {
        return NextResponse.json(closestBook)
      }
      
      return NextResponse.json({ error: 'No books found' }, { status: 404 })
    }

    // Return a random book from the matching ones
    const randomBook = books[Math.floor(Math.random() * books.length)]
    return NextResponse.json(randomBook)
  } catch (error) {
    console.error('Error fetching books:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
