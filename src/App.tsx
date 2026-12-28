import { useState } from 'react'
import { AuthScreen } from './features/auth/AuthScreen'
import type { User } from './features/auth/authService'
import { Dashboard } from './layout/Dashboard'

export default function App() {
  const [user, setUser] = useState<User | null>(null)
  return user ? <Dashboard user={user} onLogout={() => setUser(null)} /> : <AuthScreen onAuthenticated={setUser} />
}
