import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { IconMoon, IconSun } from './Icons';

const ThemeToggle = () => {
  const { resolvedTheme, toggleTheme } = useTheme();
  const dark = resolvedTheme === 'dark';
  const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
  return (
    <button type="button" className="icon-btn" aria-label={label} title={label} onClick={toggleTheme}>
      {dark ? <IconSun className="h-5 w-5" /> : <IconMoon className="h-5 w-5" />}
    </button>
  );
};

export default ThemeToggle;
