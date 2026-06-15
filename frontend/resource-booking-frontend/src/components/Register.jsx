import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { authService } from '../services/api'

const Register = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    fullname: '',
    email: '',
    password: '',
    phone: ''
  })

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
      const response = await authService.signup(formData)

      if (response.code === 200) {
        toast.success('Account created successfully. Please sign in.')
        setTimeout(() => navigate('/login'), 1200)
      } else {
        toast.error(response.message || 'Registration failed')
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <div className="auth-copy">
          <p className="eyebrow">Resource Booking Management</p>
          <h1>Create your booking account</h1>
          <p>Use one account to request resources, monitor reservations, and coordinate shared availability.</p>
          <div className="auth-feature-list">
            <span>Simple requests</span>
            <span>Clear status</span>
            <span>Secure access</span>
          </div>
        </div>

        <form className="auth-form-panel" onSubmit={handleSubmit}>
          <h2>Create account</h2>
          <label>
            Full name
            <input
              type="text"
              name="fullname"
              value={formData.fullname}
              onChange={handleChange}
              required
              placeholder="John Doe"
            />
          </label>
          <label>
            Email address
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="you@example.com"
            />
          </label>
          <label>
            Phone number
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              required
              placeholder="+1 555 000 0000"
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
              placeholder="Create a strong password"
            />
          </label>
          <button type="submit" className="btn primary" disabled={loading}>
            {loading ? 'Creating account...' : 'Create account'}
          </button>
          <div className="auth-helper">
            <span>Already have an account?</span>
            <Link to="/login">Sign in</Link>
          </div>
        </form>
      </section>
    </main>
  )
}

export default Register
