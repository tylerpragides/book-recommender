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
      orderBy: {
        readingTime: 'desc', // Prioritize longest books that can be completed
      },
    })

    if (completableBooks.length > 0) {
      // If we have an excludeId, filter out that book and still prioritize longest
      let availableBooks = completableBooks
      if (excludeId) {
        availableBooks = completableBooks.filter(book => book.id !== parseInt(excludeId))
      }
      
      // If no books available after filtering, fall back to all completable books
      if (availableBooks.length === 0) {
        availableBooks = completableBooks
      }
      
      // Return the longest book that can be completed (first in the ordered list)
      const longestBook = availableBooks[0]
      return NextResponse.json({
        ...longestBook,
        canComplete: true,
        pagesReadable: longestBook.pages,
        totalPages: longestBook.pages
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
