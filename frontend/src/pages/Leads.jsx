import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Layout from './Layout';
import TagSelector from './TagSelector';
import LeadFilter from './LeadFilter';

function Leads() {
  const [leads, setLeads] = useState([]);
  const [agentSuggestions, setAgentSuggestions] = useState([]);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    source: '',
    status: 'New',
    tags: [],        
    assignedTo: '', 
  });
  const [editId, setEditId] = useState(null);

  const token = localStorage.getItem('token');

  const fetchLeads = async () => {
    try {
      const res = await axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/leads`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLeads(res.data);
    } catch (error) {
      console.error('Failed to fetch leads:', error);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setForm({
      name: '',
      email: '',
      phone: '',
      source: '',
      status: 'New',
      tags: '',
      assignedTo: '',
    });
    setEditId(null);
  };

  const fetchAgentSuggestions = async (input) => {
    try {
      if (!input) {
        setAgentSuggestions([]);
        return;
      }

      const res = await axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/users/agents?search=${input}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAgentSuggestions(res.data);
    } catch (err) {
      console.error('Failed to fetch agent suggestions:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      ...form,
      assignedTo: typeof form.assignedTo === 'object' ? form.assignedTo._id : form.assignedTo
    };

    try {
      if (editId) {
        await axios.put(`${process.env.REACT_APP_BACKEND_URL}/api/leads/${editId}`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.post(`${process.env.REACT_APP_BACKEND_URL}/api/leads`, payload, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }

      resetForm();
      fetchLeads();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = async (lead) => {
    try {
      let assignedTo = lead.assignedTo;

      if (assignedTo && typeof assignedTo === 'string') {
        const res = await axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/users/agents?search=`);
        const agent = res.data.find(agent => agent._id === assignedTo);
        assignedTo = agent ? { _id: agent._id, name: agent.name } : assignedTo;
      }

      setForm({
        name: lead.name || '',
        email: lead.email || '',
        phone: lead.phone || '',
        source: lead.source || '',
        status: lead.status || 'New',
        tags: Array.isArray(lead.tags) ? lead.tags : [],
        assignedTo,
      });
      setEditId(lead._id);
    } catch (err) {
      console.error('Failed to edit lead:', err);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure?')) {
      await axios.delete(`${process.env.REACT_APP_BACKEND_URL}/api/leads/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchLeads();
    }
  };

  const handleRemoveTag = async (leadId, tagId) => {
    try {
      await axios.put(
        `${process.env.REACT_APP_BACKEND_URL}/api/leads/${leadId}/remove-tag`,
        { tagId },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      fetchLeads();
    } catch (err) {
      console.error('Failed to remove tag:', err);
    }
  };

  const handleFilter = async ({ filterType, value, query }) => {
    try {
      const res = await axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/leads/search`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { filterType, value, query }
      });
      setLeads(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleResetFilter = () => fetchLeads();

  return (
    <div>
      <Layout>
        <div className="container mt-4 min-vh-100" style={{ marginLeft: '10px', paddingTop: '50px' }}>
          <div id="leadManage">
            <h2>Lead Management</h2>
            <form onSubmit={handleSubmit}>
              <input
                name="name"
                className="form-control mb-2"
                placeholder="Name"
                value={form.name}
                onChange={handleChange}
                required
              />
              <input
                name="email"
                type="email"
                className="form-control mb-2"
                placeholder="Email"
                value={form.email}
                onChange={handleChange}
                required
              />
              <input
                name="phone"
                className="form-control mb-2"
                placeholder="Phone"
                value={form.phone}
                onChange={handleChange}
                required
              />
              <input
                name="source"
                className="form-control mb-2"
                placeholder="Source"
                value={form.source}
                onChange={handleChange}
              />
              <select
                name="status"
                className="form-control mb-2"
                value={form.status}
                onChange={handleChange}
              >
                <option>New</option>
                <option>Contacted</option>
                <option>Qualified</option>
                <option>Lost</option>
                <option>Won</option>
              </select>

              <input
                name="assignedTo"
                type="text"
                className="form-control mb-2"
                placeholder="Assign to Agent"
                value={form.assignedTo?.name || form.assignedTo || ''}
                onChange={(e) => {
                  const name = e.target.value;
                  setForm({ ...form, assignedTo: name });
                  fetchAgentSuggestions(name);
                }}
                autoComplete="off"
              />

              {/* Show agent suggestions below input */}
              {agentSuggestions.length > 0 && (
                <ul className="list-group mb-2">
                  {agentSuggestions.map((agent) => (
                    <li
                      key={agent._id}
                      className="list-group-item list-group-item-action"
                      onClick={() => {
                        setForm({ ...form, assignedTo: { _id: agent._id, name: agent.name } });
                        setAgentSuggestions([]);
                      }}
                    >
                      {agent.name}
                    </li>
                  ))}
                </ul>
              )}

              <TagSelector
                selectedTags={form.tags}
                setSelectedTags={(tags) => setForm({ ...form, tags })}
              />
              <br />
              <button className="btn btn-primary">
                {editId ? 'Update Lead' : 'Create Lead'}
              </button>
            </form>
          </div>

          <br /><br />

          <h4>Search for a Lead</h4>
          <LeadFilter onFilter={handleFilter} onReset={handleResetFilter} />
          <table className="table table-bordered">
            <thead>
              <tr>
                <th>Name</th><th>Email</th><th>Phone</th><th>Status</th><th>Assigned To</th><th>Tags</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <tr key={lead._id}>
                  <td>{lead.name}</td>
                  <td>{lead.email}</td>
                  <td>{lead.phone}</td>
                  <td>{lead.status}</td>
                  <td>{lead.assignedTo?.name || 'Unassigned'}</td>
                  <td>
                    {Array.isArray(lead.tags) &&
                      lead.tags.map((tag) => (
                        <span
                          key={typeof tag === 'object' ? tag._id : tag}
                          className="me-1 border badge badge-primary rounded-pill bg-light text-dark"
                        >
                          {typeof tag === 'object' ? tag.name : tag}
                          <button
                            className="border-0 shadow-none"
                            onClick={() => handleRemoveTag(lead._id, typeof tag === 'object' ? tag._id : tag)}
                          >
                            ×
                          </button>
                        </span>
                      ))}
                  </td>
                  <td>
                    <button
                      className="btn btn-sm btn-warning me-2"
                      onClick={() => handleEdit(lead)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDelete(lead._id)}
                    >
                      Delete
                    </button>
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

export default Leads;
