import React from 'react';
import { Link } from 'react-router-dom';

const CargoLogo = ({ to = '/', subtitle, className = '', size = 'md' }) => {
  const titleSize = size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-lg' : 'text-xl';
  return (
    <Link to={to} className={`inline-block no-underline ${className}`}>
      <span className={`font-display font-semibold tracking-tight ${titleSize}`}>
        <span className="text-navy">Cargo</span>
        <span className="text-brand">Link</span>
      </span>
      {subtitle && <div className="text-[10px] font-medium uppercase tracking-widest text-stone-500">{subtitle}</div>}
    </Link>
  );
};

export default CargoLogo;
