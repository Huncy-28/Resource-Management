import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { authService } from '../services/api'

const Login = ({ onLogin }) => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  })

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token && token !== '' && token !== 'null') {
      navigate('/dashboard')
    }
  }, [navigate])

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value
    })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)

    try {
      const response = await authService.signin(formData)

      if (response.code === 200 && response.jwt) {
        localStorage.setItem('token', response.jwt)
        localStorage.setItem('userName', formData.username.trim())

        try {
          const profileRes = await authService.getProfile()

          if (profileRes.code === 200 && profileRes.data) {
            localStorage.setItem('userRole', String(profileRes.data.role || 1))
            localStorage.setItem('userName', profileRes.data.fullname || formData.username.trim())
            localStorage.setItem('userEmail', profileRes.data.email || '')
            localStorage.setItem('userPhone', profileRes.data.phone || '')
          } else {
            localStorage.setItem('userRole', '1')
          }
        } catch (profileError) {
          localStorage.setItem('userRole', '1')
        }

        toast.success('Signed in')
        onLogin()
        navigate('/dashboard', { replace: true })
      } else {
        toast.error(response.message || 'Invalid username or password')
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <div className="auth-copy">
          <p className="eyebrow">Resource Booking Management</p>
          <h1>Book and manage shared resources</h1>
          <p>Sign in to reserve equipment, rooms, labs, and other shared assets.</p>
          <div className="auth-feature-list">
            <span>Live availability</span>
            <span>Booking history</span>
            <span>Manager approvals</span>
          </div>
        </div>

        <form className="auth-form-panel" onSubmit={handleSubmit}>
          <h2>Sign in</h2>
          <label>
            Username / Email
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              required
              placeholder="Enter your username"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="Enter your password"
            />
          </label>
          <button type="submit" className="btn primary" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
          <div className="auth-helper">
            <span>New user?</span>
            <Link to="/register">Create an account</Link>
          </div>
          <div className="demo-box">
            <strong>Demo credentials</strong>
            <span>User: john_doe / john123</span>
            <span>Admin: admin_user / admin123</span>
          </div>
        </form>
      </section>
    </main>
  )
}

export default Login
