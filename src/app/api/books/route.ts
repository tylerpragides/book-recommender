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

    const readingSpeed = speedParam ? parseInt(speedParam) : 250
    if (isNaN(readingSpeed) || readingSpeed < 100 || readingSpeed > 500) {
      return NextResponse.json({ error: 'Invalid reading speed parameter' }, { status: 400 })
    }

    // Get all books and calculate reading times based on custom speed
    const allBooks = await prisma.book.findMany({orderBy: {readingTime: 'desc'}})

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
      // If excludeId exists, return random book from ALL books (for "Feeling Lucky")
      if (excludeId) {
        let availableBooks = booksWithCustomReadingTime.filter(book => book.id !== parseInt(excludeId))
        if (availableBooks.length === 0) {
          availableBooks = booksWithCustomReadingTime
        }
        
        const randomIndex = Math.floor(Math.random() * availableBooks.length)
        const selectedBook = availableBooks[randomIndex]
        const canComplete = selectedBook.readingTime <= time
        
        return NextResponse.json({
          ...selectedBook,
          canComplete: canComplete,
          pagesReadable: canComplete ? selectedBook.pages : Math.floor((time / selectedBook.readingTime) * selectedBook.pages),
          totalPages: selectedBook.pages,
          wordsReadable: canComplete ? selectedBook.wordCount : Math.floor((time / selectedBook.readingTime) * selectedBook.wordCount),
          totalWords: selectedBook.wordCount,
          isLongest: false // Random books are never "longest"
        })
      }
      
      // Otherwise, return longest completable book (for initial "Find Book")
      const selectedBook = allCompletableBooks[0] // Longest book
      const isLongest = true // First recommendation is always longest
      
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

    // If no books can be completed, find the shortest book (for initial) or random (for "Feeling Lucky")
    if (excludeId) {
      // Random book from ALL books for "Feeling Lucky"
      let availableBooks = booksWithCustomReadingTime.filter(book => book.id !== parseInt(excludeId))
      if (availableBooks.length === 0) {
        availableBooks = booksWithCustomReadingTime
      }
      
      const randomIndex = Math.floor(Math.random() * availableBooks.length)
      const shortestBook = availableBooks[randomIndex]
      
      // Calculate how many words can be read in the available time
      const wordsReadable = Math.floor((time / shortestBook.readingTime) * shortestBook.wordCount)
      const pagesReadable = Math.floor((wordsReadable / shortestBook.wordCount) * shortestBook.pages)
      
      return NextResponse.json({
        ...shortestBook,
        canComplete: false,
        pagesReadable: Math.min(pagesReadable, shortestBook.pages),
        totalPages: shortestBook.pages,
        wordsReadable: Math.min(wordsReadable, shortestBook.wordCount),
        totalWords: shortestBook.wordCount,
        isLongest: false // Random books are never "longest"
      })
    }
    
    // Shortest book for initial request
    const shortestBook = booksWithCustomReadingTime[booksWithCustomReadingTime.length - 1]
    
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
