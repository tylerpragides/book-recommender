import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const timeMinutes = searchParams.get('time')
    const excludeId = searchParams.get('exclude')
    const speedParam = searchParams.get('speed')

    if (!timeMinutes) {
      return NextResponse.json({ error: 'Time parameter is required' }, { status: 400 })
    }

    const time = parseInt(timeMinutes)
    if (isNaN(time) || time <= 0) {
      return NextResponse.json({ error: 'Invalid time parameter' }, { status: 400 })
    }

    const readingSpeed = speedParam ? parseInt(speedParam) : 275
    if (isNaN(readingSpeed) || readingSpeed < 100 || readingSpeed > 500) {
      return NextResponse.json({ error: 'Invalid reading speed parameter' }, { status: 400 })
    }

    // Get all books and calculate reading times based on custom speed
    const allBooks = await prisma.book.findMany()

    // Calculate reading times based on custom speed
    const booksWithCustomReadingTime = allBooks.map(book => ({
      ...book,
      readingTime: Math.ceil(book.wordCount / readingSpeed)
    }))

    // Filter books that can be completed within the given time
    const allCompletableBooks = booksWithCustomReadingTime.filter(book => 
      book.readingTime <= time
    )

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
      
      // Return a random book from available books
      const randomIndex = Math.floor(Math.random() * availableBooks.length)
      const selectedBook = availableBooks[randomIndex]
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

    // If no books can be completed, return a random book
    let availableBooks = booksWithCustomReadingTime
    if (excludeId) {
      availableBooks = booksWithCustomReadingTime.filter(book => book.id !== parseInt(excludeId))
    }
    
    if (availableBooks.length === 0) {
      availableBooks = booksWithCustomReadingTime
    }
    
    const randomIndex = Math.floor(Math.random() * availableBooks.length)
    const shortestBook = availableBooks[randomIndex] // Random book
    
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
