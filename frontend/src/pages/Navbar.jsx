import React from 'react';
import LogoutButton from './Logout';

function Navbar({ isMobile, toggleSidebar }) {
  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary fixed-top">
      <div className="container-fluid">
        {isMobile && (
          <button className="toggle-button" onClick={toggleSidebar}>
            <span className="bar"></span>
            <span className="bar"></span>
            <span className="bar"></span>
          </button>
        )}
        <a className="navbar-brand" href="#">Lead Management</a>
        <LogoutButton />
      </div>
    </nav>
  );
}

export default Navbar;
