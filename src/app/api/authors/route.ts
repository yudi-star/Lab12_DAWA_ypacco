import { NextResponse } from 'next/server'
import { prisma } from '~/lib/prisma'

// GET - Obtener todos los autores
export async function GET() {
  try {
    const authors = await prisma.author.findMany({
      include: {
        _count: { select: { books: true } },
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    return NextResponse.json(authors)
  } catch (error) {
    console.error('Error GET /authors', error)
    return NextResponse.json({ error: 'Error al obtener autores' }, { status: 500 })
  }
}

// POST - Crear un nuevo autor
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, email, bio, nationality, birthYear } = body

    if (!name || !email) {
      return NextResponse.json({ error: 'Nombre y email son requeridos' }, { status: 400 })
    }

    if (email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(email)) {
        return NextResponse.json({ error: 'Email inválido' }, { status: 400 })
      }
    }

    const author = await prisma.author.create({
      data: {
        name,
        email,
        bio,
        nationality,
        birthYear: birthYear ? parseInt(birthYear) : null,
      },
    })

    return NextResponse.json(author, { status: 201 })
  } catch (error: any) {
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'El email ya está registrado' }, { status: 409 })
    }
    console.error('Error POST /authors', error)
    return NextResponse.json({ error: 'Error al crear autor' }, { status: 500 })
  }
}