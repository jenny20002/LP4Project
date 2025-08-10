import { useEffect, useState } from 'react'
import { auth } from '../firebase'
import axios from 'axios'

export default function useTheme() {
  const [theme, setTheme] = useState('light')

  useEffect(() => {
    // Determina el tema inicial (localStorage o media query)
    const stored = localStorage.getItem('theme')
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const initialTheme = stored || (prefersDark ? 'dark' : 'light')

    setTheme(initialTheme)
    document.documentElement.classList.toggle('dark', initialTheme === 'dark')
  }, [])

  const toggleTheme = async () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark'
    setTheme(newTheme)
    document.documentElement.classList.toggle('dark', newTheme === 'dark')
    localStorage.setItem('theme', newTheme)

    const user = auth.currentUser
    if (!user) return

    try {
      const token = await user.getIdToken()
      await axios.put(
        `http://localhost:5000/api/users/preferences`,
        { theme: newTheme },
        { headers: { Authorization: `Bearer ${token}` } }
      )
    } catch (error) {
      console.error('❌ Error al guardar preferencia de tema:', error)
    }
  }

  return { theme, toggleTheme }
}
