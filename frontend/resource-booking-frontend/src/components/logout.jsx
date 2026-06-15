import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

const Logout = () => {
  const navigate = useNavigate()

  useEffect(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('userRole')
    localStorage.removeItem('userName')
    localStorage.removeItem('userEmail')
    localStorage.removeItem('userPhone')
    localStorage.setItem('justLoggedOut', 'true')

    toast.success('Logged out successfully')

    setTimeout(() => {
      navigate('/login')
    }, 500)
  }, [navigate])

  return (
    <main className="auth-page">
      <section className="auth-form-panel logout-panel">
        <div className="logout-mark">RBM</div>
        <h2>Logging out...</h2>
        <p>Please wait while your session is closed.</p>
        <div className="logout-spinner" />
      </section>
    </main>
  )
}

export default Logout
