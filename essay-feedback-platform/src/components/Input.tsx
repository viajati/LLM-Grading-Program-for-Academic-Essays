import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>((props, ref) => (
  <input
    {...props}
    ref={ref}
    className={props.className ? `input ${props.className}` : 'input'}
    style={{
      width: '100%',
      padding: 8,
      borderRadius: 6,
      border: '1px solid #ccc',
      fontSize: 16,
      ...props.style
    }}
  />
));

export default Input; 