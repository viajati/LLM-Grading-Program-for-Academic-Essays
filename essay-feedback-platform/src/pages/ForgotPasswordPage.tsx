import React, { useState } from 'react';
import { useNotification } from '../components/NotificationContext';
import { Link } from 'react-router-dom';

const ForgotPasswordPage: React.FC = () => {
  const { showNotification } = useNotification();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      showNotification('Please enter your email.', 'error');
      return;
    }
    setSubmitted(true);
    showNotification('If this email exists, a reset link was sent.', 'success');
  };

  return (
    <div style={{ maxWidth: 400, margin: '80px auto', padding: 32, background: '#fff2', borderRadius: 12 }}>
      <h2>Forgot Password</h2>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 16 }}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #ccc' }}
          />
        </div>
        <button type="submit" style={{ width: '100%', padding: 10, borderRadius: 6, background: '#5A4FCF', color: '#fff', border: 'none' }}>
          Send Reset Link
        </button>
      </form>
      {submitted && <div style={{ color: 'green', marginTop: 16 }}>Check your email for a reset link.</div>}
      <div style={{ marginTop: 16, textAlign: 'center' }}>
        <Link to="/login">Back to Login</Link>
      </div>
    </div>
  );
};

export default ForgotPasswordPage; 