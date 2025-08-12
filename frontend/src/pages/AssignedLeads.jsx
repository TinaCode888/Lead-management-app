import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Navbar from './Navbar';

const AssignedLeads = () => {
  const [leads, setLeads] = useState([]);
  const [editingLead, setEditingLead] = useState(null);
  const [formData, setFormData] = useState({});

  const fetchAssignedLeads = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/leads/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setLeads(res.data);
    } catch (error) {
      console.error('Error fetching leads:', error);
    }
  };

  useEffect(() => {
    fetchAssignedLeads();
  }, []);

  const handleEditClick = (lead) => {
    setEditingLead(lead._id);
    setFormData({ ...lead });
  };

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleUpdate = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${process.env.REACT_APP_BACKEND_URL}/api/leads/${editingLead}`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert('Lead updated');
      setEditingLead(null);
      fetchAssignedLeads(); 
    } catch (error) {
      console.error('Update failed:', error);
      alert('Update failed');
    }
  };

  return (
    <div>
      <Navbar />
      <div className="container mt-4" style={{ paddingTop: '50px' }}>
        <h2 className="text-xl font-bold mb-4">My Assigned Leads</h2>
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-200">
              <th className="border py-2 px-5">Name</th>
              <th className="border py-2 px-5">Email</th>
              <th className="border py-2 px-5">Phone</th>
              <th className="border py-2 px-5">Status</th>
              <th className="border py-2 px-5">Actions</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => (
              <tr key={lead._id}>
                <td className="border p-2">
                  {editingLead === lead._id ? (
                    <input name="name" value={formData.name} onChange={handleChange} />
                  ) : (
                    lead.name
                  )}
                </td>
                <td className="border p-2">
                  {editingLead === lead._id ? (
                    <input name="email" value={formData.email} onChange={handleChange} />
                  ) : (
                    lead.email
                  )}
                </td>
                <td className="border p-2">
                  {editingLead === lead._id ? (
                    <input name="phone" value={formData.phone} onChange={handleChange} />
                  ) : (
                    lead.phone
                  )}
                </td>
                <td className="border p-2">
                  {editingLead === lead._id ? (
                    <select name="status" value={formData.status} onChange={handleChange}>
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Qualified">Qualified</option>
                      <option value="Lost">Lost</option>
                      <option value="Won">Won</option>
                    </select>
                  ) : (
                    lead.status
                  )}
                </td>
                <td className="border p-2">
                  {editingLead === lead._id ? (
                    <>
                      <button onClick={handleUpdate} className="bg-green-500 text-dark px-2 py-1 mr-2">
                        Save
                      </button>
                      <button onClick={() => setEditingLead(null)} className="bg-gray-500 text-dark px-2 py-1">
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button onClick={() => handleEditClick(lead)} className="bg-blue-500 text-dark px-2 py-1">
                      Edit
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AssignedLeads;
