'use client'

import { useEffect, useState } from 'react'
import axios from 'axios'
import Link from 'next/link'

type Author = {
  id: string
  name: string
  email: string
  bio?: string
  _count?: {
    books: number
  }
}

export default function Dashboard() {
  const [authors, setAuthors] = useState<Author[]>([])
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [bio, setBio] = useState('')
  const [loading, setLoading] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editData, setEditData] = useState({ name: '', email: '', bio: '' })

  const fetchAuthors = async () => {
    try {
      const res = await axios.get('/api/authors')
      setAuthors(res.data)
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    fetchAuthors()
  }, [])

  const handleCreate = async () => {
    if (!name || !email) return alert('Nombre y email son requeridos')
    setLoading(true)
    try {
      await axios.post('/api/authors', { name, email, bio })
      setName('')
      setEmail('')
      setBio('')
      fetchAuthors()
      alert('Autor creado exitosamente')
    } catch (err) {
      console.error(err)
      alert('Error al crear autor')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar autor? Esto también eliminará sus libros.')) return
    try {
      await axios.delete(`/api/authors/${id}`)
      fetchAuthors()
      alert('Autor eliminado')
    } catch (err) {
      console.error(err)
      alert('Error al eliminar autor')
    }
  }

  const startEdit = (author: Author) => {
    setEditingId(author.id)
    setEditData({
      name: author.name,
      email: author.email,
      bio: author.bio || '',
    })
  }

  const handleEdit = async (id: string) => {
    try {
      await axios.put(`/api/authors/${id}`, editData)
      setEditingId(null)
      fetchAuthors()
      alert('Autor actualizado')
    } catch (err) {
      console.error(err)
      alert('Error al actualizar autor')
    }
  }

  const totalBooks = authors.reduce((sum, author) => sum + (author._count?.books || 0), 0)

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Dashboard de Autores</h1>
          <Link
            href="/books"
            className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg transition"
          >
            Ver Todos los Libros
          </Link>
        </div>

        {/* Estadísticas generales */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-gray-500 text-sm font-medium">Total Autores</h3>
            <p className="text-3xl font-bold text-blue-600 mt-2">{authors.length}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-gray-500 text-sm font-medium">Total Libros</h3>
            <p className="text-3xl font-bold text-green-600 mt-2">{totalBooks}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-gray-500 text-sm font-medium">Promedio Libros/Autor</h3>
            <p className="text-3xl font-bold text-purple-600 mt-2">
              {authors.length > 0 ? (totalBooks / authors.length).toFixed(1) : 0}
            </p>
          </div>
        </div>

        {/* Formulario crear autor */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h2 className="text-xl font-semibold mb-4">Crear Nuevo Autor</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="text"
              placeholder="Nombre *"
              value={name}
              onChange={e => setName(e.target.value)}
              className="border border-gray-300 rounded px-3 py-2"
            />
            <input
              type="email"
              placeholder="Email *"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="border border-gray-300 rounded px-3 py-2"
            />
            <input
              type="text"
              placeholder="Biografía"
              value={bio}
              onChange={e => setBio(e.target.value)}
              className="border border-gray-300 rounded px-3 py-2"
            />
          </div>
          <button
            onClick={handleCreate}
            disabled={loading}
            className="mt-4 bg-pink-600 hover:bg-pink-700 text-white px-6 py-2 rounded-lg transition disabled:opacity-50"
          >
            {loading ? 'Creando...' : 'Crear Autor'}
          </button>
        </div>

        {/* Tabla de autores */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-100 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Nombre
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Biografía
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Libros
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {authors.map(author => (
                <tr key={author.id} className="hover:bg-gray-50">
                  {editingId === author.id ? (
                    <>
                      <td className="px-6 py-4">
                        <input
                          type="text"
                          value={editData.name}
                          onChange={e => setEditData({ ...editData, name: e.target.value })}
                          className="border rounded px-2 py-1 w-full"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <input
                          type="email"
                          value={editData.email}
                          onChange={e => setEditData({ ...editData, email: e.target.value })}
                          className="border rounded px-2 py-1 w-full"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <input
                          type="text"
                          value={editData.bio}
                          onChange={e => setEditData({ ...editData, bio: e.target.value })}
                          className="border rounded px-2 py-1 w-full"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-gray-500">{author._count?.books || 0}</span>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleEdit(author.id)}
                          className="text-green-600 hover:text-green-800 mr-3"
                        >
                          Guardar
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="text-gray-600 hover:text-gray-800"
                        >
                          Cancelar
                        </button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">
                        {author.name}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">{author.email}</td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {author.bio ? (
                          <span className="line-clamp-1">{author.bio}</span>
                        ) : (
                          <span className="text-gray-400">Sin biografía</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">
                          {author._count?.books || 0}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm space-x-2">
                        <Link
                          href={`/authors/${author.id}`}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          Ver Detalle
                        </Link>
                        <button
                          onClick={() => startEdit(author)}
                          className="text-yellow-600 hover:text-yellow-800"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => handleDelete(author.id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          Eliminar
                        </button>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}