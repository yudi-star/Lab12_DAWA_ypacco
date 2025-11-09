'use client'

import { useEffect, useState } from 'react'
import axios from 'axios'
import { useParams } from 'next/navigation'
import Link from 'next/link'

type Book = {
  id: string
  title: string
  publishedYear?: number
  pages?: number
  genre?: string
  description?: string
  isbn?: string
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
  const authorId = params.id as string

  const [author, setAuthor] = useState<Author | null>(null)
  const [stats, setStats] = useState<AuthorStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [editName, setEditName] = useState('')
  const [editEmail, setEditEmail] = useState('')
  const [editBio, setEditBio] = useState('')
  const [showAddBookForm, setShowAddBookForm] = useState(false)
  
  // Estados para agregar libro completo
  const [newBook, setNewBook] = useState({
    title: '',
    description: '',
    isbn: '',
    publishedYear: '',
    genre: '',
    pages: '',
  })

  const genres = ['Novela', 'Cuento', 'Ensayo', 'Poesía', 'Teatro', 'Biografía', 'Ciencia Ficción', 'Fantasía', 'Terror', 'Romance']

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

  // Agregar libro completo
  const handleAddBook = async () => {
    if (!newBook.title) {
      alert('El título es requerido')
      return
    }

    try {
      await axios.post('/api/books', {
        ...newBook,
        publishedYear: newBook.publishedYear ? parseInt(newBook.publishedYear) : null,
        pages: newBook.pages ? parseInt(newBook.pages) : null,
        authorId,
      })
      
      // Resetear formulario
      setNewBook({
        title: '',
        description: '',
        isbn: '',
        publishedYear: '',
        genre: '',
        pages: '',
      })
      setShowAddBookForm(false)
      fetchAuthor()
      fetchStats()
      alert('Libro agregado exitosamente')
    } catch (err) {
      console.error(err)
      alert('Error al agregar libro')
    }
  }

  if (loading) return <div className="p-6">Cargando...</div>
  if (!author) return <div className="p-6">Autor no encontrado</div>

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Detalle de Autor</h1>
          <Link
            href="/"
            className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition"
          >
            Volver al Dashboard
          </Link>
        </div>

        {/* Información del autor */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h2 className="text-xl font-semibold mb-4">Información</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="border border-gray-300 rounded px-3 py-2"
              placeholder="Nombre"
            />
            <input
              type="email"
              value={editEmail}
              onChange={(e) => setEditEmail(e.target.value)}
              className="border border-gray-300 rounded px-3 py-2"
              placeholder="Email"
            />
          </div>
          <textarea
            value={editBio}
            onChange={(e) => setEditBio(e.target.value)}
            className="mt-4 border border-gray-300 rounded px-3 py-2 w-full"
            placeholder="Bio"
            rows={3}
          />
          <button 
            onClick={handleEdit} 
            className="mt-4 bg-pink-500 hover:bg-pink-700 text-white px-6 py-2 rounded-lg transition"
          >
            Guardar Cambios
          </button>
        </div>

        {/* Estadísticas */}
        {stats && (
          <div className="bg-white p-6 rounded-lg shadow-md mb-6">
            <h2 className="text-xl font-semibold mb-4">Estadísticas</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-gray-500">Total de libros</p>
                <p className="text-2xl font-bold text-blue-600">{stats.totalBooks}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Primer libro</p>
                <p className="text-lg font-semibold">
                  {stats.firstBook ? `${stats.firstBook.title} (${stats.firstBook.year})` : 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Último libro</p>
                <p className="text-lg font-semibold">
                  {stats.latestBook ? `${stats.latestBook.title} (${stats.latestBook.year})` : 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Promedio de páginas</p>
                <p className="text-2xl font-bold text-green-600">{stats.averagePages}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Géneros</p>
                <p className="text-sm">{stats.genres.join(', ') || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Libro más largo</p>
                <p className="text-sm font-semibold">
                  {stats.longestBook ? `${stats.longestBook.title} (${stats.longestBook.pages} pág.)` : 'N/A'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Formulario agregar libro */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Libros del autor</h2>
            <button
              onClick={() => setShowAddBookForm(!showAddBookForm)}
              className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg transition"
            >
              {showAddBookForm ? 'Cancelar' : 'Agregar Libro'}
            </button>
          </div>

          {showAddBookForm && (
            <div className="border-t pt-4 mb-4">
              <h3 className="font-semibold mb-3">Nuevo Libro</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Título *"
                  value={newBook.title}
                  onChange={e => setNewBook({ ...newBook, title: e.target.value })}
                  className="border border-gray-300 rounded px-3 py-2"
                />
                <input
                  type="text"
                  placeholder="ISBN"
                  value={newBook.isbn}
                  onChange={e => setNewBook({ ...newBook, isbn: e.target.value })}
                  className="border border-gray-300 rounded px-3 py-2"
                />
                <input
                  type="number"
                  placeholder="Año de publicación"
                  value={newBook.publishedYear}
                  onChange={e => setNewBook({ ...newBook, publishedYear: e.target.value })}
                  className="border border-gray-300 rounded px-3 py-2"
                />
                <input
                  type="number"
                  placeholder="Páginas"
                  value={newBook.pages}
                  onChange={e => setNewBook({ ...newBook, pages: e.target.value })}
                  className="border border-gray-300 rounded px-3 py-2"
                />
                <select
                  value={newBook.genre}
                  onChange={e => setNewBook({ ...newBook, genre: e.target.value })}
                  className="border border-gray-300 rounded px-3 py-2"
                >
                  <option value="">Seleccionar Género</option>
                  {genres.map(g => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
                <textarea
                  placeholder="Descripción"
                  value={newBook.description}
                  onChange={e => setNewBook({ ...newBook, description: e.target.value })}
                  className="border border-gray-300 rounded px-3 py-2 md:col-span-2"
                  rows={3}
                />
              </div>
              <button
                onClick={handleAddBook}
                className="mt-4 bg-pink-600 hover:bg-pink-700 text-white px-6 py-2 rounded-lg transition"
              >
                Crear Libro
              </button>
            </div>
          )}

          {/* Lista de libros */}
          <div className="space-y-3">
            {author.books.map((book) => (
              <div key={book.id} className="border border-gray-200 p-4 rounded-lg hover:shadow-md transition">
                <h3 className="font-bold text-lg mb-1">{book.title}</h3>
                <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                  {book.publishedYear && <span>Año: {book.publishedYear}</span>}
                  {book.pages && <span>Páginas: {book.pages}</span>}
                  {book.genre && <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">{book.genre}</span>}
                  {book.isbn && <span>ISBN: {book.isbn}</span>}
                </div>
                {book.description && (
                  <p className="text-sm text-gray-500 mt-2">{book.description}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}