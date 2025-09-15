'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface Book {
  id: number
  title: string
  author: string
  pages: number
  readingTime: number
}

export default function Home() {
  const [timeInput, setTimeInput] = useState('')
  const [book, setBook] = useState<Book | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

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
      const params = new URLSearchParams({ time: time.toString() })
      if (excludeId) {
        params.append('exclude', excludeId.toString())
      }

      const response = await fetch(`/api/books?${params}`)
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
              Enter how much time you have to read, and we'll recommend a perfect book for you!
            </p>
          </div>

          <Card className="mb-8">
            <CardHeader>
              <CardTitle>How much time do you have?</CardTitle>
              <CardDescription>
                Enter the duration in minutes (e.g., 120 for 2 hours)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex gap-4">
                  <Input
                    type="number"
                    placeholder="Enter time in minutes..."
                    value={timeInput}
                    onChange={(e) => setTimeInput(e.target.value)}
                    className="flex-1"
                    min="1"
                  />
                  <Button type="submit" disabled={loading}>
                    {loading ? 'Finding...' : 'Find Book'}
                  </Button>
                </div>
                {error && (
                  <p className="text-red-500 text-sm">{error}</p>
                )}
              </form>
            </CardContent>
          </Card>

          {book && (
            <Card className="mb-8">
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
                    <span className="font-semibold">Reading Time:</span> {formatTime(book.readingTime)}
                  </div>
                </div>
                <Button 
                  onClick={handleFindAnother} 
                  variant="outline" 
                  className="w-full"
                  disabled={loading}
                >
                  {loading ? 'Finding Another...' : 'Find Another Book'}
                </Button>
              </CardContent>
            </Card>
          )}

          <div className="text-center text-sm text-gray-500 dark:text-gray-400">
            <p>Reading time estimates are based on average reading speed of 1 page per minute.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
