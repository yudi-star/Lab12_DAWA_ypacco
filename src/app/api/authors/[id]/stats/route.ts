import { NextResponse } from 'next/server'
import { prisma } from '~/lib/prisma'


type BookType = {
  id: string
  title: string
  description: string | null
  isbn: string | null
  publishedYear: number | null
  genre: string | null
  pages: number | null
  authorId: string
  createdAt: Date
  updatedAt: Date
}

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params

    const author = await prisma.author.findUnique({
      where: { id },
      include: { books: true },
    })

    if (!author) {
      return NextResponse.json(
        { error: 'Autor no encontrado' }, 
        { status: 404 }
      )
    }

    const totalBooks = author.books.length

   
    if (totalBooks === 0) {
      return NextResponse.json({
        authorId: author.id,
        authorName: author.name,
        totalBooks: 0,
        firstBook: null,
        latestBook: null,
        averagePages: 0,
        genres: [],
        longestBook: null,
        shortestBook: null,
      })
    }

    // Libro más antiguo 
    const sortedByYearAsc = [...author.books].sort(
      (a: BookType, b: BookType) => (a.publishedYear || Infinity) - (b.publishedYear || Infinity)
    )
    const firstBook = sortedByYearAsc[0]

    //  Libro más reciente 
    const sortedByYearDesc = [...author.books].sort(
      (a: BookType, b: BookType) => (b.publishedYear || -Infinity) - (a.publishedYear || -Infinity)
    )
    const latestBook = sortedByYearDesc[0]

    //  Promedio de páginas
    const averagePages = Math.round(
      author.books.reduce((sum: number, book: BookType) => sum + (book.pages || 0), 0) / totalBooks
    )

    // Géneros únicos
    const genres = Array.from(
      new Set(
        author.books
          .map((book: BookType) => book.genre)
          .filter((genre: string | null): genre is string => genre !== null)
      )
    )

    //  Libros con páginas definidas
    const booksWithPages = author.books.filter(
      (book: BookType): book is BookType & { pages: number } => book.pages !== null
    )

    //  Libro más largo
    const longestBook = booksWithPages.length > 0
      ? booksWithPages.reduce((max: BookType & { pages: number }, book: BookType & { pages: number }) => 
          book.pages > max.pages ? book : max
        )
      : null

    // Libro más corto
    const shortestBook = booksWithPages.length > 0
      ? booksWithPages.reduce((min: BookType & { pages: number }, book: BookType & { pages: number }) => 
          book.pages < min.pages ? book : min
        )
      : null

    // Respuesta
    return NextResponse.json({
      authorId: author.id,
      authorName: author.name,
      totalBooks,
      firstBook: firstBook
        ? { title: firstBook.title, year: firstBook.publishedYear }
        : null,
      latestBook: latestBook
        ? { title: latestBook.title, year: latestBook.publishedYear }
        : null,
      averagePages,
      genres,
      longestBook: longestBook
        ? { title: longestBook.title, pages: longestBook.pages }
        : null,
      shortestBook: shortestBook
        ? { title: shortestBook.title, pages: shortestBook.pages }
        : null,
    })
  } catch (error) {
    console.error('Error GET /authors/:id/stats', error)
    return NextResponse.json(
      { error: 'Error al obtener estadísticas' },
      { status: 500 }
    )
  }
}