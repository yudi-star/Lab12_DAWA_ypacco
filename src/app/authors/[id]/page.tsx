'use client'

import { useEffect, useState } from 'react'
import axios from 'axios'
import { useParams } from 'next/navigation'

type Book = {
  id: string
  title: string
  publishedYear?: number
  pages?: number
  genre?: string
}

type Author = {
  id: string
  name: string
  email: string
  bio?: string
  books: Book[]
}

type AuthorStats = {
  authorId: string
  authorName: string
  totalBooks: number
  firstBook: { title: string; year?: number } | null
  latestBook: { title: string; year?: number } | null
  averagePages: number
  genres: string[]
  longestBook: { title: string; pages?: number } | null
  shortestBook: { title: string; pages?: number } | null
}

export default function AuthorPage() {
  const params = useParams()
  const authorId = params.id

  const [author, setAuthor] = useState<Author | null>(null)
  const [stats, setStats] = useState<AuthorStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [editName, setEditName] = useState('')
  const [editEmail, setEditEmail] = useState('')
  const [editBio, setEditBio] = useState('')

  // Obtener autor y sus libros
  const fetchAuthor = async () => {
    try {
      const res = await axios.get(`/api/authors/${authorId}`)
      setAuthor(res.data)
      setEditName(res.data.name)
      setEditEmail(res.data.email)
      setEditBio(res.data.bio || '')
    } catch (err) {
      console.error(err)
    }
  }

  // Obtener estadísticas
  const fetchStats = async () => {
    try {
      const res = await axios.get(`/api/authors/${authorId}/stats`)
      setStats(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAuthor()
    fetchStats()
  }, [authorId])

  // Editar autor
  const handleEdit = async () => {
    try {
      await axios.put(`/api/authors/${authorId}`, {
        name: editName,
        email: editEmail,
        bio: editBio,
      })
      fetchAuthor()
      alert('Autor actualizado')
    } catch (err) {
      console.error(err)
      alert('Error al actualizar autor')
    }
  }

  // Agregar libro
  const handleAddBook = async () => {
    const title = prompt('Título del libro')
    if (!title) return
    try {
      await axios.post('/api/books', { title, authorId })
      fetchAuthor()
      fetchStats()
    } catch (err) {
      console.error(err)
      alert('Error al agregar libro')
    }
  }

  if (loading) return <div className="p-6">Cargando...</div>
  if (!author) return <div className="p-6">Autor no encontrado</div>

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Detalle de Autor</h1>

      <div className="mb-6 border p-4 rounded">
        <h2 className="text-xl font-semibold mb-2">Información</h2>
        <input
          type="text"
          value={editName}
          onChange={(e) => setEditName(e.target.value)}
          className="border p-2 mb-2 w-full"
          placeholder="Nombre"
        />
        <input
          type="email"
          value={editEmail}
          onChange={(e) => setEditEmail(e.target.value)}
          className="border p-2 mb-2 w-full"
          placeholder="Email"
        />
        <textarea
          value={editBio}
          onChange={(e) => setEditBio(e.target.value)}
          className="border p-2 mb-2 w-full"
          placeholder="Bio"
        />
        <button onClick={handleEdit} className="bg-blue-500 text-white p-2">
          Guardar Cambios
        </button>
      </div>

      {stats && (
        <div className="mb-6 border p-4 rounded">
          <h2 className="text-xl font-semibold mb-2">Estadísticas</h2>
          <p>Total de libros: {stats.totalBooks}</p>
          <p>
            Primer libro: {stats.firstBook ? `${stats.firstBook.title} (${stats.firstBook.year})` : 'N/A'}
          </p>
          <p>
            Último libro: {stats.latestBook ? `${stats.latestBook.title} (${stats.latestBook.year})` : 'N/A'}
          </p>
          <p>Promedio de páginas: {stats.averagePages}</p>
          <p>Géneros: {stats.genres.join(', ') || 'N/A'}</p>
          <p>
            Libro más largo: {stats.longestBook ? `${stats.longestBook.title} (${stats.longestBook.pages} páginas)` : 'N/A'}
          </p>
          <p>
            Libro más corto: {stats.shortestBook ? `${stats.shortestBook.title} (${stats.shortestBook.pages} páginas)` : 'N/A'}
          </p>
        </div>
      )}

      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Libros del autor</h2>
        <button
          onClick={handleAddBook}
          className="bg-green-500 text-white p-2 mb-4"
        >
          Agregar Libro
        </button>
        <ul>
          {author.books.map((book) => (
            <li key={book.id} className="mb-2 border p-2 rounded">
              {book.title} {book.publishedYear ? `(${book.publishedYear})` : ''}
              {book.pages ? ` - ${book.pages} páginas` : ''}
              {book.genre ? ` - ${book.genre}` : ''}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
