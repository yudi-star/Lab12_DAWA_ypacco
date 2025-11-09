'use client'

import { useEffect, useState } from 'react'
import axios from 'axios'

type Author = {
  id: string
  name: string
}

type Book = {
  id: string
  title: string
  description?: string
  isbn?: string
  publishedYear?: number
  genre?: string
  pages?: number
  author: Author
  createdAt: string
}

type Pagination = {
  page: number
  limit: number
  total: number
  totalPages: number
  hasNext: boolean
  hasPrev: boolean
}

export default function BooksPage() {
  // Estados para los libros y paginación
  const [books, setBooks] = useState<Book[]>([])
  const [pagination, setPagination] = useState<Pagination | null>(null)
  const [loading, setLoading] = useState(false)

  // Estados para filtros
  const [search, setSearch] = useState('')
  const [genre, setGenre] = useState('')
  const [authorName, setAuthorName] = useState('')
  const [sortBy, setSortBy] = useState<'title' | 'publishedYear' | 'createdAt'>('createdAt')
  const [order, setOrder] = useState<'asc' | 'desc'>('desc')
  const [page, setPage] = useState(1)

  // Estados para crear libro
  const [authors, setAuthors] = useState<Author[]>([])
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newBook, setNewBook] = useState({
    title: '',
    description: '',
    isbn: '',
    publishedYear: '',
    genre: '',
    pages: '',
    authorId: '',
  })

  // Estados para editar libro
  const [editingBook, setEditingBook] = useState<Book | null>(null)
  const [editData, setEditData] = useState({
    title: '',
    description: '',
    isbn: '',
    publishedYear: '',
    genre: '',
    pages: '',
  })


  // Lista de géneros disponibles
  const genres = ['Novela', 'Cuento', 'Ensayo', 'Poesía', 'Teatro', 'Biografía', 'Ciencia Ficción', 'Fantasía', 'Terror', 'Romance']

  // Obtener autores para el selector
  const fetchAuthors = async () => {
    try {
      const res = await axios.get('/api/authors')
      setAuthors(res.data)
    } catch (error) {
      console.error('Error al obtener autores:', error)
    }
  }

  // Buscar libros con filtros
  const fetchBooks = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.append('search', search)
      if (genre) params.append('genre', genre)
      if (authorName) params.append('authorName', authorName)
      params.append('page', page.toString())
      params.append('limit', '10')
      params.append('sortBy', sortBy)
      params.append('order', order)

      const res = await axios.get(`/api/books/search?${params.toString()}`)
      setBooks(res.data.data)
      setPagination(res.data.pagination)
    } catch (error) {
      console.error('Error al buscar libros:', error)
      alert('Error al buscar libros')
    } finally {
      setLoading(false)
    }
  }

  // Crear libro
  const handleCreateBook = async () => {
    if (!newBook.title || !newBook.authorId) {
      alert('Título y autor son requeridos')
      return
    }

    try {
      await axios.post('/api/books', {
        ...newBook,
        publishedYear: newBook.publishedYear ? parseInt(newBook.publishedYear) : null,
        pages: newBook.pages ? parseInt(newBook.pages) : null,
      })
      setNewBook({
        title: '',
        description: '',
        isbn: '',
        publishedYear: '',
        genre: '',
        pages: '',
        authorId: '',
      })
      setShowCreateForm(false)
      fetchBooks()
      alert('Libro creado exitosamente')
    } catch (error) {
      console.error('Error al crear libro:', error)
      alert('Error al crear libro')
    }
  }

  // Eliminar libro
  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar libro?')) return
    try {
      await axios.delete(`/api/books/${id}`)
      fetchBooks()
      alert('Libro eliminado')
    } catch (error) {
      console.error('Error al eliminar libro:', error)
      alert('Error al eliminar libro')
    }
  }

  // Iniciar edición
  const startEdit = (book: Book) => {
    setEditingBook(book)
    setEditData({
      title: book.title,
      description: book.description || '',
      isbn: book.isbn || '',
      publishedYear: book.publishedYear?.toString() || '',
      genre: book.genre || '',
      pages: book.pages?.toString() || '',
    })
  }

  // Guardar edición
  const handleEdit = async () => {
    if (!editingBook) return
    
    try {
      await axios.put(`/api/books/${editingBook.id}`, {
        ...editData,
        publishedYear: editData.publishedYear ? parseInt(editData.publishedYear) : null,
        pages: editData.pages ? parseInt(editData.pages) : null,
      })
      setEditingBook(null)
      fetchBooks()
      alert('Libro actualizado')
    } catch (error) {
      console.error('Error al actualizar libro:', error)
      alert('Error al actualizar libro')
    }
  }

  // Cargar datos iniciales
  useEffect(() => {
    fetchAuthors()
  }, [])

  // Buscar cuando cambien los filtros
  useEffect(() => {
    fetchBooks()
  }, [search, genre, authorName, sortBy, order, page])

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Búsqueda de Libros</h1>
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg transition"
          >
            {showCreateForm ? 'Cancelar' : '+ Nuevo Libro'}
          </button>
        </div>

        {/* Formulario de crear libro */}
        {showCreateForm && (
          <div className="bg-white p-6 rounded-lg shadow-md mb-6">
            <h2 className="text-xl font-semibold mb-4">Crear Nuevo Libro</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Título *"
                value={newBook.title}
                onChange={e => setNewBook({ ...newBook, title: e.target.value })}
                className="border border-gray-300 rounded px-3 py-2"
              />
              <select
                value={newBook.authorId}
                onChange={e => setNewBook({ ...newBook, authorId: e.target.value })}
                className="border border-gray-300 rounded px-3 py-2"
              >
                <option value="">Seleccionar Autor *</option>
                {authors.map(author => (
                  <option key={author.id} value={author.id}>
                    {author.name}
                  </option>
                ))}
              </select>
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
              <input
                type="number"
                placeholder="Páginas"
                value={newBook.pages}
                onChange={e => setNewBook({ ...newBook, pages: e.target.value })}
                className="border border-gray-300 rounded px-3 py-2"
              />
              <textarea
                placeholder="Descripción"
                value={newBook.description}
                onChange={e => setNewBook({ ...newBook, description: e.target.value })}
                className="border border-gray-300 rounded px-3 py-2 md:col-span-2"
                rows={3}
              />
            </div>
            <button
              onClick={handleCreateBook}
              className="mt-4 bg-pink-500 hover:bg-pink-700 text-white px-6 py-2 rounded-lg transition"
            >
              Crear Libro
            </button>
          </div>
        )}

        {/* Filtros de búsqueda */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h2 className="text-xl font-semibold mb-4">Filtros de Búsqueda</h2>
          <div  className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            <input
              type="text"
              placeholder="Buscar por título..."
              value={search}
              onChange={e => {
                setSearch(e.target.value)
                setPage(1)
              }}
              className="border border-gray-300 rounded px-3 py-2"
            />
            <input
              type="text"
              placeholder="Buscar por autor..."
              value={authorName}
              onChange={e => {
                setAuthorName(e.target.value)
                setPage(1)
              }}
              className="border border-gray-300 rounded px-3 py-2"
            />
            <select
              value={genre}
              onChange={e => {
                setGenre(e.target.value)
                setPage(1)
              }}
              className="border border-gray-300 rounded px-3 py-2 "
            >
              <option value="">Todos los géneros</option>
              {genres.map(g => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
            <div className="col-span-1 md:col-span-2 lg:col-span-1 flex gap-2">
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as any)}
                className="border border-gray-300 rounded px-3 py-2 flex-1"
              >
                <option value="createdAt">Fecha de creación</option>
                <option value="title">Título</option>
                <option value="publishedYear">Año de publicación</option>
              </select>
              <select
                value={order}
                onChange={e => setOrder(e.target.value as any)}
                className="border border-gray-300 rounded px-3 py-2 w-36"
              >
                <option value="desc">Descendente</option>
                <option value="asc">Ascendente</option>
              </select>
            </div>
          </div>
        </div>

        {/* Modal de editar libro */}
        {editingBook && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-semibold mb-4">Editar Libro</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Título *"
                  value={editData.title}
                  onChange={e => setEditData({ ...editData, title: e.target.value })}
                  className="border border-gray-300 rounded px-3 py-2"
                />
                <input
                  type="text"
                  placeholder="ISBN"
                  value={editData.isbn}
                  onChange={e => setEditData({ ...editData, isbn: e.target.value })}
                  className="border border-gray-300 rounded px-3 py-2"
                />
                <input
                  type="number"
                  placeholder="Año de publicación"
                  value={editData.publishedYear}
                  onChange={e => setEditData({ ...editData, publishedYear: e.target.value })}
                  className="border border-gray-300 rounded px-3 py-2"
                />
                <input
                  type="number"
                  placeholder="Páginas"
                  value={editData.pages}
                  onChange={e => setEditData({ ...editData, pages: e.target.value })}
                  className="border border-gray-300 rounded px-3 py-2"
                />
                <select
                  value={editData.genre}
                  onChange={e => setEditData({ ...editData, genre: e.target.value })}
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
                  value={editData.description}
                  onChange={e => setEditData({ ...editData, description: e.target.value })}
                  className="border border-gray-300 rounded px-3 py-2 md:col-span-2"
                  rows={3}
                />
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  onClick={handleEdit}
                  className="flex-1 bg-pink-500 hover:bg-pink-700 text-white px-6 py-2 rounded-lg transition"
                >
                  Guardar Cambios
                </button>
                <button
                  onClick={() => setEditingBook(null)}
                  className="flex-1 bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded-lg transition"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Resultados */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
            <p className="mt-4 text-gray-600">Cargando libros...</p>
          </div>
        ) : (
          <>
            {pagination && (
              <p className="text-gray-600 mb-4">
                Mostrando {books.length} de {pagination.total} resultados
              </p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
              {books.map(book => (
                <div key={book.id} className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition">
                  <h3 className="text-xl font-bold text-gray-800 mb-2">{book.title}</h3>
                  <p className="text-sm text-gray-600 mb-2">
                    Por: <span className="font-semibold">{book.author.name}</span>
                  </p>
                  {book.genre && (
                    <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded mb-2">
                      {book.genre}
                    </span>
                  )}
                  <div className="text-sm text-gray-500 space-y-1 mb-4">
                    {book.publishedYear && <p>Año: {book.publishedYear}</p>}
                    {book.pages && <p>Páginas: {book.pages}</p>}
                    {book.isbn && <p>ISBN: {book.isbn}</p>}
                  </div>
                  {book.description && (
                    <p className="text-sm text-gray-600 mb-4 line-clamp-3">{book.description}</p>
                  )}
                  <div className="flex gap-2">
                    <button
                      onClick={() => startEdit(book)}
                      className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-2 rounded transition text-sm"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(book.id)}
                      className="flex-1 bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded transition text-sm"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Paginación */}
            {pagination && pagination.totalPages > 1 && (
              <div className="flex justify-center items-center gap-2">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={!pagination.hasPrev}
                  className="px-4 py-2 bg-blue-600 text-white rounded disabled:bg-gray-300 disabled:cursor-not-allowed hover:bg-blue-700 transition"
                >
                  Anterior
                </button>
                <span className="px-4 py-2 text-gray-700">
                  Página {pagination.page} de {pagination.totalPages}
                </span>
                <button
                  onClick={() => setPage(p => p + 1)}
                  disabled={!pagination.hasNext}
                  className="px-4 py-2 bg-blue-600 text-white rounded disabled:bg-gray-300 disabled:cursor-not-allowed hover:bg-blue-700 transition"
                >
                  Siguiente
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}