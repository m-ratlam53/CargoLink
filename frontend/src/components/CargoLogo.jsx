import React from 'react';
import { Link } from 'react-router-dom';

const CargoLogo = ({ to = '/', subtitle, className = '', size = 'md' }) => {
  const titleSize = size === 'lg' ? 'text-3xl' : 'text-xl';
  return (
    <Link to={to} className={`inline-block no-underline ${className}`}>
      <span className={`font-display font-semibold tracking-tight ${titleSize}`}>
        <span className="text-navy dark:text-white">Cargo</span>
        <span className="text-brand dark:text-brand-muted">Link</span>
      </span>
      {subtitle && <div className="eyebrow">{subtitle}</div>}
    </Link>
  );
};

export default CargoLogo;
