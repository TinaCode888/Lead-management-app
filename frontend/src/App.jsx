import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Footer from './pages/Footer';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminUsers from './pages/AdminUsers';
import Leads from './pages/Leads';
import LeadImportExport from './pages/LeadImportExport';
import AssignedLeads from './pages/AssignedLeads';
import Dashboard from './pages/Dashboard';

function App() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <BrowserRouter>
        <main>
          <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/admin-users" element={<AdminUsers />} />
            <Route path="/leads" element={<Leads />} />
            <Route path="/lead-import-export" element={<LeadImportExport />} />
            <Route path="/assigned-leads" element={<AssignedLeads />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Routes>
        </main>
      </BrowserRouter>
      <Footer />
    </div>
  );
}

export default App;
