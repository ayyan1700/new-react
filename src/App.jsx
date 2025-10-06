import React, { useState, useEffect } from 'react'
import { supabase } from './supabaseClient' // apne supabase client ka path check karo

export default function App() {
  const [users, setUsers] = useState([])
  const [form, setForm] = useState({ name: '', tasks: '', subject: '' })
  const [editingId, setEditingId] = useState(null)

  // Users fetch karne ka function
  const fetchUsers = async () => {
    const { data, error } = await supabase.from('users').select('*')
    if (error) {
      console.error('Error fetching:', error)
    } else {
      console.log('Users fetched:', data) // Debugging ke liye
      setUsers(data)
    }
  }

  // Component load hote hi fetch karlo
  useEffect(() => {
    fetchUsers()
  }, [])

  // Form input change handle karo
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  // Submit karo (Add ya Update dono)
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (editingId) {
      // Update query
      const { error } = await supabase
        .from('users')
        .update(form)
        .eq('id', editingId)

      if (error) {
        console.error('Update error:', error)
      } else {
        setEditingId(null)
        setForm({ name: '', tasks: '', subject: '' })
        fetchUsers()
      }
    } else {
      // Insert query (naya row add karna)
      const { data, error } = await supabase
        .from('users')
        .insert([form])
        .select() // inserted data return karne ke liye

      if (error) {
        console.error('Insert error:', error)
      } else {
        console.log('Inserted user:', data)
        setForm({ name: '', tasks: '', subject: '' })
        fetchUsers()
      }
    }
  }

  // Edit button pe click - form me data set karo
  const handleEdit = (user) => {
    setEditingId(user.id)
    setForm({
      name: user.name,
      tasks: user.tasks,
      subject: user.subject,
    })
  }

  // Delete karo task by id
  const handleDelete = async (id) => {
    const { error } = await supabase.from('users').delete().eq('id', id)
    if (error) {
      console.error('Delete error:', error)
    } else {
      fetchUsers()
    }
  }

  // Cancel editing
  const handleCancel = () => {
    setEditingId(null)
    setForm({ name: '', tasks: '', subject: '' })
  }

  return (
    <div style={{ maxWidth: 600, margin: 'auto', padding: 20 }}>
      <h1>Todo App</h1>

      <form onSubmit={handleSubmit} style={{ marginBottom: 20 }}>
        <input
          name="name"
          placeholder="Name"
          value={form.name}
          onChange={handleChange}
          required
          style={{ width: '100%', marginBottom: 8, padding: 8 }}
        />
        <input
          name="tasks"
          placeholder="Tasks"
          value={form.tasks}
          onChange={handleChange}
          required
          style={{ width: '100%', marginBottom: 8, padding: 8 }}
        />
        <input
          name="subject"
          placeholder="Subject"
          value={form.subject}
          onChange={handleChange}
          required
          style={{ width: '100%', marginBottom: 8, padding: 8 }}
        />

        <button type="submit" style={{ padding: '8px 16px' }}>
          {editingId ? 'Update Task' : 'Add Task'}
        </button>

        {editingId && (
          <button
            type="button"
            onClick={handleCancel}
            style={{ marginLeft: 10, padding: '8px 16px' }}
          >
            Cancel
          </button>
        )}
      </form>

      <ul style={{ listStyle: 'none', padding: 0 }}>
        {users.map((user) => (
          <li
            key={user.id}
            style={{
              border: '1px solid #ccc',
              marginBottom: 8,
              padding: 10,
              borderRadius: 4,
            }}
          >
            <strong>Name:</strong> {user.name} <br />
            <strong>Tasks:</strong> {user.tasks} <br />
            <strong>Subject:</strong> {user.subject} <br />
            <button onClick={() => handleEdit(user)} style={{ marginRight: 8 }}>
              Edit
            </button>
            <button onClick={() => handleDelete(user.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  )
}
