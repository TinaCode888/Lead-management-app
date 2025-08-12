import React from 'react';
import { Link } from 'react-router-dom';

function Sidebar({ isMobile, sidebarOpen }) {
  const showSidebar = !isMobile || sidebarOpen;

  return (
    <div
      className={`sidebar bg-light border-end p-3 ${showSidebar ? 'd-block' : 'd-none'}`}
      style={{
        width: '220px',
        top: '56px',
        height: 'calc(100vh - 56px)',
        position: 'sticky',
      }}
    >
      <ul className="nav flex-column">
        <li className="nav-item">
          <Link to="/dashboard" className="nav-link">Dashboard</Link>
        </li>
        <li className="nav-item">
          <Link to="/admin-users" className="nav-link">Manage Users</Link>
        </li>
        <li className="nav-item">
          <Link to="/leads" className="nav-link">Manage Leads</Link>
        </li>
        <li className="nav-item">
          <Link to="/lead-import-export" className="nav-link">Import/Export</Link>
        </li>
      </ul>
    </div>
  );
}

export default Sidebar;
