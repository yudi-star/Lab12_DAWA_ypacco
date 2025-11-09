import { NextResponse } from 'next/server'
import { prisma } from '~/lib/prisma'

export async function GET(request: Request) {
  try {
    const searchParams = new URL(request.url).searchParams

    const search = searchParams.get('search') || ''
    const genre = searchParams.get('genre')
    const authorName = searchParams.get('authorName') || ''
    const page = Math.max(parseInt(searchParams.get('page') || '1'), 1)
    const limit = Math.min(parseInt(searchParams.get('limit') || '10'), 50)
    const sortBy = (searchParams.get('sortBy') || 'createdAt') as 'title' | 'publishedYear' | 'createdAt'
    const order = (searchParams.get('order') || 'desc') as 'asc' | 'desc'

   
    const where: any = {
      title: { contains: search, mode: 'insensitive' },
      ...(genre && { genre }),
      ...(authorName && {
        author: { name: { contains: authorName, mode: 'insensitive' } },
      }),
    }

    const total = await prisma.book.count({ where })
    const totalPages = Math.ceil(total / limit)
    const books = await prisma.book.findMany({
      where,
      include: {
        author: { select: { id: true, name: true } },
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { [sortBy]: order },
    })

    return NextResponse.json({
      data: books,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    })
  } catch (error) {
    console.error('Error GET /books/search', error)
    return NextResponse.json({ error: 'Error al buscar libros' }, { status: 500 })
  }
}
