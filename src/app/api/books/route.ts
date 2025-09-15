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

    // First, try to find books that can be completed within the given time
    const completableWhereClause: any = {
      readingTime: {
        lte: time, // Can be completed within the time
      },
    }

    // Exclude a specific book if provided (for "Find Another" functionality)
    if (excludeId) {
      completableWhereClause.id = {
        not: parseInt(excludeId),
      }
    }

    const completableBooks = await prisma.book.findMany({
      where: completableWhereClause,
    })

    if (completableBooks.length > 0) {
      // Return a random book that can be completed
      const randomBook = completableBooks[Math.floor(Math.random() * completableBooks.length)]
      return NextResponse.json({
        ...randomBook,
        canComplete: true,
        pagesReadable: randomBook.pages,
        totalPages: randomBook.pages
      })
    }

    // If no books can be completed, find the shortest book
    const shortestBook = await prisma.book.findFirst({
      where: excludeId ? { id: { not: parseInt(excludeId) } } : {},
      orderBy: {
        readingTime: 'asc',
      },
    })
    
    if (shortestBook) {
      // Calculate how many pages can be read in the available time
      const pagesReadable = Math.floor((time / shortestBook.readingTime) * shortestBook.pages)
      
      return NextResponse.json({
        ...shortestBook,
        canComplete: false,
        pagesReadable: Math.min(pagesReadable, shortestBook.pages),
        totalPages: shortestBook.pages
      })
    }
    
    return NextResponse.json({ error: 'No books found' }, { status: 404 })
  } catch (error) {
    console.error('Error fetching books:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
