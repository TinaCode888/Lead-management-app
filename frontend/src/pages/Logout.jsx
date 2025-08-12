import React from 'react';
import { useNavigate } from 'react-router-dom';

const LogoutButton = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    alert("Are you sure you want to logout?")
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  return (
    <button
      className="btn btn-outline-light btn-sm px-4 py-2 rounded-pill shadow-sm"
      onClick={handleLogout}
    >
      <i className="bi bi-box-arrow-right me-2"></i> Logout
    </button>
  );
};

export default LogoutButton;
