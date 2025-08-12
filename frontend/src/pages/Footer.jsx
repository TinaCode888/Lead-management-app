import React from 'react';

function Footer() {
  return (
    <footer className="bg-dark text-light py-5 mt-auto">
      <div className="container text-center">
        <small>© {new Date().getFullYear()} Lead Managment App. All rights reserved.</small>
      </div>
    </footer>
  );
}

export default Footer;
