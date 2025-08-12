import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Layout from './Layout';

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'subadmin' });
  const [editId, setEditId] = useState(null);
  const token = localStorage.getItem('token');

  const fetchUsers = async () => {
    try {
      const res = await axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(res.data);
    } catch (err) {
      alert('Failed to fetch users');
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await axios.put(`${process.env.REACT_APP_BACKEND_URL}/api/users/${editId}`, form, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setEditId(null);
      } else {
        await axios.post(`${process.env.REACT_APP_BACKEND_URL}/api/users`, form, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      setForm({ name: '', email: '', password: '', role: 'subadmin' });
      fetchUsers();
    } catch (err) {
      alert('Error saving user');
    }
  };

  const handleEdit = (user) => {
    setForm({ name: user.name, email: user.email, password: '', role: user.role });
    setEditId(user._id);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure?")) {
      try {
        await axios.delete(`${process.env.REACT_APP_BACKEND_URL}/api/users/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchUsers();
      } catch {
        alert("Delete failed");
      }
    }
  };

  return (
    <div>
      <Layout>
        <div className="container mt-4 min-vh-100" style={{ marginLeft: '10px', paddingTop: '50px'}}>
          <h2>Manage Users</h2>
          <form onSubmit={handleSubmit} className="mb-3">
            <input name="name" className="form-control mb-2" placeholder="Name" value={form.name} onChange={handleChange} required />
            <input name="email" className="form-control mb-2" placeholder="Email" value={form.email} onChange={handleChange} required />
            <input name="password" className="form-control mb-2" placeholder="Password" value={form.password} onChange={handleChange} type="password" required={!editId} />
            <select name="role" className="form-control mb-2" value={form.role} onChange={handleChange}>
              <option value="subadmin">Sub Admin</option>
              <option value="agent">Support Agent</option>
            </select>
            <button className="btn btn-primary">{editId ? 'Update' : 'Create'}</button>
          </form>

          <table className="table table-bordered">
            <thead>
              <tr><th>Name</th><th>Email</th><th>Role</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {users.map(user => (
                <tr key={user._id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.role}</td>
                  <td>
                    <button onClick={() => handleEdit(user)} className="btn btn-sm btn-warning me-2">Edit</button>
                    <button onClick={() => handleDelete(user._id)} className="btn btn-sm btn-danger">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Layout>
    </div>
  );
}

export default AdminUsers;
