import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { bookingService, resourceService, userService } from '../services/api'

const emptyResource = {
  resource_name: '',
  resource_type: '',
  description: '',
  total_quantity: 1,
  available_quantity: 1
}

const emptyUser = {
  fullname: '',
  email: '',
  password: '',
  phone: '',
  role: 1
}

const tabs = [
  { id: 'resources', label: 'Resources' },
  { id: 'bookings', label: 'Bookings' },
  { id: 'users', label: 'Users' }
]

const getBookingId = (booking) => booking.bookingId || booking.booking_id
const getResourceId = (resource) => resource.resourceId || resource.resource_id
const getUserId = (user) => user?.id ?? user?.userId ?? user?.user_id

const bookingStatus = (status) => {
  if (Number(status) === 1) return 'Confirmed'
  if (Number(status) === 2) return 'Cancelled'
  return 'Completed'
}

const AdminPanel = () => {
  const navigate = useNavigate()
  const { section } = useParams()
  const initialTab = tabs.some((tab) => tab.id === section) ? section : 'resources'
  const [activeTab, setActiveTab] = useState(initialTab)
  const [loading, setLoading] = useState(false)
  const [resources, setResources] = useState([])
  const [users, setUsers] = useState([])
  const [bookings, setBookings] = useState([])
  const [resourceForm, setResourceForm] = useState(emptyResource)
  const [userForm, setUserForm] = useState(emptyUser)

  const userRoleNum = Number(localStorage.getItem('userRole') || 0)

  useEffect(() => {
    if (userRoleNum < 2) {
      toast.error('Manager access required')
      navigate('/dashboard')
      return
    }

    fetchData(activeTab)
  }, [activeTab, navigate, userRoleNum])

  useEffect(() => {
    if (!section) return

    if (tabs.some((tab) => tab.id === section)) {
      setActiveTab(section)
    } else {
      navigate('/admin/resources', { replace: true })
    }
  }, [section, navigate])

  const fetchData = async (tab = activeTab) => {
    setLoading(true)
    try {
      if (tab === 'resources') {
        const response = await resourceService.getAllResources()
        if (response.code === 200) setResources(response.resources || [])
      }

      if (tab === 'bookings') {
        const response = await bookingService.getAllBookings()
        if (response.code === 200) setBookings(response.bookings || [])
      }

      if (tab === 'users') {
        const response = await userService.getAllUsers(1, 100)
        if (response.code === 200) setUsers(response.users || [])
      }
    } catch (error) {
      toast.error('Could not load management data')
    } finally {
      setLoading(false)
    }
  }

  const handleResourceSubmit = async (event) => {
    event.preventDefault()

    if (!resourceForm.resource_name.trim() || !resourceForm.resource_type.trim()) {
      toast.error('Resource name and type are required')
      return
    }

    if (Number(resourceForm.available_quantity) > Number(resourceForm.total_quantity)) {
      toast.error('Available quantity cannot exceed total quantity')
      return
    }

    const response = await resourceService.addResource(resourceForm)
    if (response.code === 200) {
      toast.success('Resource added')
      setResourceForm(emptyResource)
      await fetchData('resources')
    } else {
      toast.error(response.message || 'Resource save failed')
    }
  }

  const deleteResource = async (resource) => {
    if (!window.confirm('Delete this resource?')) return

    const response = await resourceService.deleteResource(getResourceId(resource))
    if (response.code === 200) {
      toast.success('Resource deleted')
      await fetchData('resources')
    } else {
      toast.error(response.message || 'Delete failed')
    }
  }

  const handleUserSubmit = async (event) => {
    event.preventDefault()
    const response = await userService.addUser(userForm)
    if (response.code === 200) {
      toast.success('User added')
      setUserForm(emptyUser)
      await fetchData('users')
    } else {
      toast.error(response.message || 'User save failed')
    }
  }

  const deleteUser = async (user) => {
    if (!window.confirm('Delete this user?')) return

    const response = await userService.deleteUser(getUserId(user))
    if (response.code === 200) {
      toast.success('User deleted')
      await fetchData('users')
    } else {
      toast.error(response.message || 'Delete failed')
    }
  }

  const cancelBooking = async (booking) => {
    if (!window.confirm('Cancel this booking?')) return

    const response = await bookingService.cancelBooking(getBookingId(booking))
    if (response.code === 200) {
      toast.success('Booking cancelled')
      await fetchData('bookings')
    } else {
      toast.error(response.message || 'Cancel failed')
    }
  }

  return (
    <main className="admin-shell">
      <header className="admin-header">
        <div>
          <p className="eyebrow">Resource Booking Management</p>
          <h1>Management panel</h1>
        </div>
        <span className="role-pill">{userRoleNum === 3 ? 'Admin' : 'Manager'}</span>
      </header>

      <nav className="admin-tabs" aria-label="Management sections">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={activeTab === tab.id ? 'active' : ''}
            onClick={() => navigate(`/admin/${tab.id}`)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {loading ? (
        <div className="admin-empty">Loading...</div>
      ) : (
        <>
          {activeTab === 'resources' && (
            <section className="admin-grid">
              <form className="admin-form" onSubmit={handleResourceSubmit}>
                <h2>Add resource</h2>
                <label>Name<input value={resourceForm.resource_name} onChange={(e) => setResourceForm({ ...resourceForm, resource_name: e.target.value })} /></label>
                <label>Type<input value={resourceForm.resource_type} onChange={(e) => setResourceForm({ ...resourceForm, resource_type: e.target.value })} /></label>
                <label>Description<textarea rows="3" value={resourceForm.description} onChange={(e) => setResourceForm({ ...resourceForm, description: e.target.value })} /></label>
                <div className="form-row">
                  <label>Total<input type="number" min="1" value={resourceForm.total_quantity} onChange={(e) => setResourceForm({ ...resourceForm, total_quantity: e.target.value })} /></label>
                  <label>Available<input type="number" min="0" value={resourceForm.available_quantity} onChange={(e) => setResourceForm({ ...resourceForm, available_quantity: e.target.value })} /></label>
                </div>
                <button type="submit" className="btn primary">Add resource</button>
              </form>

              <div className="table-panel">
                <h2>Resources</h2>
                <AdminTable headers={['Name', 'Type', 'Total', 'Available', 'Actions']}>
                  {resources.map((resource) => (
                    <tr key={getResourceId(resource)}>
                      <td>{resource.resourceName || resource.resource_name}</td>
                      <td>{resource.resourceType || resource.resource_type}</td>
                      <td>{resource.totalQuantity ?? resource.total_quantity}</td>
                      <td>{resource.availableQuantity ?? resource.available_quantity}</td>
                      <td className="actions"><button type="button" className="link-button danger" onClick={() => deleteResource(resource)}>Delete</button></td>
                    </tr>
                  ))}
                </AdminTable>
              </div>
            </section>
          )}

          {activeTab === 'bookings' && (
            <section className="table-panel wide">
              <h2>Bookings</h2>
              <AdminTable headers={['ID', 'User', 'Resource', 'Quantity', 'Status', 'Purpose', 'Actions']}>
                {bookings.map((booking) => (
                  <tr key={getBookingId(booking)}>
                    <td>{getBookingId(booking)}</td>
                    <td>{booking.userId || booking.user_id}</td>
                    <td>{booking.resourceId || booking.resource_id}</td>
                    <td>{booking.quantity}</td>
                    <td>{bookingStatus(booking.status)}</td>
                    <td>{booking.purpose || '-'}</td>
                    <td className="actions">
                      {Number(booking.status) === 1 && <button type="button" className="link-button" onClick={() => cancelBooking(booking)}>Cancel</button>}
                    </td>
                  </tr>
                ))}
              </AdminTable>
            </section>
          )}

          {activeTab === 'users' && (
            <section className="admin-grid">
              <form className="admin-form" onSubmit={handleUserSubmit}>
                <h2>Add user</h2>
                <label>Full name<input value={userForm.fullname} onChange={(e) => setUserForm({ ...userForm, fullname: e.target.value })} /></label>
                <label>Email<input type="email" value={userForm.email} onChange={(e) => setUserForm({ ...userForm, email: e.target.value })} /></label>
                <label>Phone<input value={userForm.phone} onChange={(e) => setUserForm({ ...userForm, phone: e.target.value })} /></label>
                <label>Password<input type="password" value={userForm.password} onChange={(e) => setUserForm({ ...userForm, password: e.target.value })} /></label>
                <label>
                  Role
                  <select value={userForm.role} onChange={(e) => setUserForm({ ...userForm, role: Number(e.target.value) })}>
                    <option value="1">User</option>
                    <option value="2">Manager</option>
                    <option value="3">Admin</option>
                  </select>
                </label>
                <button type="submit" className="btn primary">Add user</button>
              </form>

              <div className="table-panel">
                <h2>Users</h2>
                <AdminTable headers={['Name', 'Email', 'Phone', 'Role', 'Actions']}>
                  {users.map((user) => (
                    <tr key={getUserId(user)}>
                      <td>{user.fullname}</td>
                      <td>{user.email}</td>
                      <td>{user.phone}</td>
                      <td>{Number(user.role) === 3 ? 'Admin' : Number(user.role) === 2 ? 'Manager' : 'User'}</td>
                      <td className="actions"><button type="button" className="link-button danger" onClick={() => deleteUser(user)}>Delete</button></td>
                    </tr>
                  ))}
                </AdminTable>
              </div>
            </section>
          )}
        </>
      )}
    </main>
  )
}

const AdminTable = ({ headers, children }) => (
  <div className="admin-table-wrap">
    <table className="admin-table">
      <thead>
        <tr>
          {headers.map((header) => <th key={header}>{header}</th>)}
        </tr>
      </thead>
      <tbody>
        {React.Children.count(children) > 0 ? children : (
          <tr>
            <td colSpan={headers.length} className="empty-cell">No records found</td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
)

export default AdminPanel
