import React, { useState, useEffect } from 'react';
import axios from 'axios';

const LeadFilter = ({ onFilter, onReset }) => {
  const [filterType, setFilterType] = useState('');
  const [value, setValue] = useState('');
  const [query, setQuery] = useState('');
  const [agents, setAgents] = useState([]);
  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchAgents = async () => {
      const res = await axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAgents(res.data);
    };
    fetchAgents();
  }, []);

  useEffect(() => {
    onFilter({ filterType, value, query });
  }, [filterType, value, query]);

  const handleReset = () => {
    setFilterType('');
    setValue('');
    setQuery('');
    onReset(); 
  };

  return (
    <div className="mb-3">
      <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="form-select mb-2">
        <option value="">-- Select Filter Type --</option>
        <option value="status">Status</option>
        <option value="tags">Tags</option>
        <option value="date">Date Range</option>
        <option value="agent">Assigned Agent</option>
      </select>

      {filterType === 'status' && (
        <select value={value} onChange={(e) => setValue(e.target.value)} className="form-select mb-2">
          <option value="">-- Select Status --</option>
          <option value="New">New</option>
          <option value="Contacted">Contacted</option>
          <option value="Qualified">Qualified</option>
          <option value="Lost">Lost</option>
          <option value="Won">Won</option>
        </select>
      )}

      {filterType === 'tags' && (
        <input placeholder="Tag" value={value} onChange={(e) => setValue(e.target.value)} className="form-control mb-2" />
      )}

      {filterType === 'date' && (
        <input
          type="text"
          placeholder="YYYY-MM-DD,YYYY-MM-DD"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="form-control mb-2"
        />
      )}

      {filterType === 'agent' && (
        <select value={value} onChange={(e) => setValue(e.target.value)} className="form-select mb-2">
          <option value="">-- Select Agent --</option>
          {agents.map(agent => (
            <option key={agent._id} value={agent._id}>{agent.name}</option>
          ))}
        </select>
      )}

      <input
        type="text"
        placeholder="Search by name/email/phone"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="form-control mb-2"
      />

      <button onClick={handleReset} className="btn btn-secondary">Refresh</button>
    </div>
  );
};

export default LeadFilter;
