'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Slider } from '@/components/ui/slider'

interface Book {
  id: number
  title: string
  author: string
  pages: number
  wordCount: number
  readingTime: number
  canComplete: boolean
  pagesReadable: number
  totalPages: number
  wordsReadable: number
  totalWords: number
  isLongest?: boolean
}

export default function Home() {
  const [timeInput, setTimeInput] = useState('')
  const [book, setBook] = useState<Book | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [readingSpeed, setReadingSpeed] = useState([250]) // Default to 250 wpm

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    if (hours > 0) {
      return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`
    }
    return `${mins}m`
  }

  const findBook = async (excludeId?: number) => {
    if (!timeInput.trim()) {
      setError('Please enter a time duration')
      return
    }

    const time = parseInt(timeInput)
    if (isNaN(time) || time <= 0) {
      setError('Please enter a valid time duration')
      return
    }

    setLoading(true)
    setError('')

    try {
      const params = new URLSearchParams({ 
        time: time.toString(),
        speed: readingSpeed[0].toString()
      })
      if (excludeId) {
        params.append('exclude', excludeId.toString())
      }

      // Add minimum loading time to prevent flickering
      const [response] = await Promise.all([
        fetch(`/api/books?${params}`),
        new Promise(resolve => setTimeout(resolve, 300)) // Minimum 300ms loading
      ])
      
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch book')
      }

      setBook(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    findBook()
  }

  const handleFindAnother = () => {
    if (book) {
      findBook(book.id)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
              Book Recommender
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-300">
              Enter how much time you have to read, and we&apos;ll recommend a perfect book for you!
            </p>
          </div>

          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Reading Speed</CardTitle>
              <CardDescription>
                Adjust your reading speed (words per minute)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="px-2">
                  <Slider
                    value={readingSpeed}
                    onValueChange={setReadingSpeed}
                    max={400}
                    min={100}
                    step={5}
                    className="w-full"
                  />
                  <div className="flex justify-between text-sm text-gray-500 mt-2">
                    <span>100 wpm</span>
                    <span className="font-semibold text-gray-700 dark:text-gray-300">
                      {readingSpeed[0]} wpm
                    </span>
                    <span>400 wpm</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="mb-8">
            <CardHeader>
              <CardTitle>How much time do you have?</CardTitle>
              <CardDescription>
                Enter the duration in minutes (e.g., 120 for 2 hours)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div className="flex gap-4">
                  <Input
                    type="number"
                    placeholder="Enter time in minutes..."
                    value={timeInput}
                    onChange={(e) => setTimeInput(e.target.value)}
                    className="flex-1"
                    min="1"
                  />
                  <Button
                    type="submit"
                    disabled={loading}
                    onClick={() => {
                      // Scroll to the book recommendation after a delay to allow results to render
                      setTimeout(() => {
                        document.getElementById('book-recommendation')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                      }, 500)
                    }}
                  >
                    {loading ? 'Finding...' : 'Find the Perfect Book'}
                  </Button>
                </div>
                {error && (
                  <p className="text-red-500 text-sm">{error}</p>
                )}
              </form>
            </CardContent>
          </Card>

          {book && (
            <Card id="book-recommendation" className="mb-8">
              <CardHeader>
                <CardTitle className="text-2xl">{book.title}</CardTitle>
                <CardDescription className="text-lg">
                  by {book.author}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-semibold">Pages:</span> {book.pages}
                  </div>
                  <div>
                    <span className="font-semibold">Words:</span> {book.wordCount.toLocaleString()}
                  </div>
                  <div>
                    <span className="font-semibold">Reading Time:</span> {formatTime(book.readingTime)}
                  </div>
                  <div>
                    <span className="font-semibold">Reading Speed:</span> {readingSpeed[0]} wpm
                  </div>
                </div>
                
                {!book.canComplete && (
                  <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-yellow-600 dark:text-yellow-400 font-semibold">📖 Reading Progress</span>
                    </div>
                    <p className="text-sm text-yellow-700 dark:text-yellow-300">
                      You can read <span className="font-semibold">{book.pagesReadable} / {book.totalPages}</span> pages 
                      ({book.wordsReadable.toLocaleString()} / {book.totalWords.toLocaleString()} words) in your available time.
                    </p>
                    <div className="mt-2 bg-yellow-200 dark:bg-yellow-800 rounded-full h-2">
                      <div 
                        className="bg-yellow-500 dark:bg-yellow-400 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${(book.pagesReadable / book.totalPages) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                )}
                
                {book.canComplete && book.isLongest && (
                  <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg p-4">
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold">🏆 Perfect Match!</span>
                    </div>
                    <p className="text-sm text-emerald-700 dark:text-emerald-300">
                      This is the longest book you can finish!
                    </p>
                  </div>
                )}
                
                {book.canComplete && !book.isLongest && (
                  <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                    <div className="flex items-center gap-2">
                      <span className="text-green-600 dark:text-green-400 font-semibold">✅  Excellent Match!</span>
                    </div>
                    <p className="text-sm text-green-700 dark:text-green-300">
                      You can complete this entire book in your available time.
                    </p>
                  </div>
                )}
                
                <Button 
                  onClick={handleFindAnother} 
                  variant="outline" 
                  className="w-full"
                  disabled={loading}
                >
                  {loading ? 'Feeling Lucky...' : '🎲 Feeling Lucky'}
                </Button>
              </CardContent>
            </Card>
          )}

          <div className="text-center text-sm text-gray-500 dark:text-gray-400">
            <p>Suggestions are from a curated list of classic books. Feel free to contact me to suggest your own!</p>
          </div>
        </div>
      </div>
    </div>
  )
}
