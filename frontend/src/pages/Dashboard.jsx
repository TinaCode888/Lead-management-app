import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Layout from './Layout';

const Dashboard = () => {
  const [stats, setStats] = useState({});
  const [statusData, setStatusData] = useState([]);
  const [agentData, setAgentData] = useState([]);

  const fetchDashboardData = async () => {
    const token = localStorage.getItem('token');
    const headers = { Authorization: `Bearer ${token}` };

    try {
      const [statsRes, statusRes, agentRes, activityRes] = await Promise.all([
        axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/leads/dashboard/stats`, { headers }),
        axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/leads/dashboard/status-distribution`, { headers }),
        axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/leads/dashboard/agent-performance`, { headers })
      ]);

      setStats(statsRes.data);
      setStatusData(statusRes.data);
      setAgentData(agentRes.data);
    } catch (err) {
      console.error("Dashboard fetch error:", err);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div>
      <Layout>
        <div className="container mt-4 min-vh-100" style={{ marginLeft: '10px', paddingTop: '50px'}}>
          <h2 className="text-2xl font-bold mb-4">Dashboard Overview</h2>

          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-white shadow p-4 rounded">Total Leads: {stats.totalLeads}</div>
            <div className="bg-white shadow p-4 rounded">Assigned Leads: {stats.assignedLeads}</div>
            <div className="bg-white shadow p-4 rounded">Unassigned Leads: {stats.unassignedLeads}</div>
          </div>
          <br />

          <div className="mb-6">
            <h3 className="text-xl font-semibold mb-2">Lead Status Distribution</h3>
            <ul>
              {statusData.map((s, i) => (
                <li key={i}>{s._id}: {s.count}</li>
              ))}
            </ul>
          </div>

          <div className="mb-6">
            <h3 className="text-xl font-semibold mb-2">Agent Performance</h3>
            <ul>
              {agentData.map((a, i) => (
                <li key={i}>{a.agentName}: {a.totalLeads} leads</li>
              ))}
            </ul>
          </div>
          
        </div>
      </Layout>
    </div>
  );
};

export default Dashboard;
