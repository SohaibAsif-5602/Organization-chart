import React from 'react';
import './Header.css';

function Header({ title, children }) {
  return (
    <div className="page-header">
      <h2 className="page-header__title">{title}</h2>
      {children && (
        <div className="page-header__actions">{children}</div>
      )}
    </div>
  );
}

export default Header;
