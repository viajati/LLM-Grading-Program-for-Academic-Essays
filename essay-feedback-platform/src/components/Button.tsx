import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({ children, ...props }) => (
  <button
    {...props}
    className={props.className ? `btn ${props.className}` : 'btn'}
    style={{
      background: '#5A4FCF',
      color: '#fff',
      border: 'none',
      borderRadius: 6,
      padding: '10px 18px',
      fontSize: 16,
      fontWeight: 500,
      cursor: props.disabled ? 'not-allowed' : 'pointer',
      opacity: props.disabled ? 0.6 : 1,
      ...props.style
    }}
  >
    {children}
  </button>
);

export default Button; 