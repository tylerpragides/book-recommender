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

    // First, get ALL books that can be completed within the given time (without exclusions)
    const allCompletableBooks = await prisma.book.findMany({
      where: {
        readingTime: {
          lte: time, // Can be completed within the time
        },
      },
      orderBy: {
        readingTime: 'desc', // Prioritize longest books that can be completed
      },
    })

    if (allCompletableBooks.length > 0) {
      // If we have an excludeId, filter out that book
      let availableBooks = allCompletableBooks
      if (excludeId) {
        availableBooks = allCompletableBooks.filter(book => book.id !== parseInt(excludeId))
      }
      
      // If no books available after filtering, fall back to all completable books
      if (availableBooks.length === 0) {
        availableBooks = allCompletableBooks
      }
      
      // Return the longest book from available books
      const selectedBook = availableBooks[0]
      // Only consider it "longest" if it's the actual longest from all completable books
      const isLongest = selectedBook.id === allCompletableBooks[0].id
      
      return NextResponse.json({
        ...selectedBook,
        canComplete: true,
        pagesReadable: selectedBook.pages,
        totalPages: selectedBook.pages,
        wordsReadable: selectedBook.wordCount,
        totalWords: selectedBook.wordCount,
        isLongest: isLongest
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
      // Calculate how many words can be read in the available time
      const wordsReadable = Math.floor((time / shortestBook.readingTime) * shortestBook.wordCount)
      const pagesReadable = Math.floor((wordsReadable / shortestBook.wordCount) * shortestBook.pages)
      
      return NextResponse.json({
        ...shortestBook,
        canComplete: false,
        pagesReadable: Math.min(pagesReadable, shortestBook.pages),
        totalPages: shortestBook.pages,
        wordsReadable: Math.min(wordsReadable, shortestBook.wordCount),
        totalWords: shortestBook.wordCount
      })
    }
    
    return NextResponse.json({ error: 'No books found' }, { status: 404 })
  } catch (error) {
    console.error('Error fetching books:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
