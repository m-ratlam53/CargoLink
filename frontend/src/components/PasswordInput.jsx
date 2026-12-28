import React, { useState } from 'react';

const PasswordInput = (props) => {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input {...props} type={visible ? 'text' : 'password'} className="input pr-16" />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        className="link absolute right-3 top-1/2 -translate-y-1/2 text-xs"
      >
        {visible ? 'Hide' : 'Show'}
      </button>
    </div>
  );
};

export default PasswordInput;
