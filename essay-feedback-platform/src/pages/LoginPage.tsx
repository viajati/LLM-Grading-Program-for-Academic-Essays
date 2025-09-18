import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../components/AuthContext';
import { useNotification } from '../components/NotificationContext';


const LoginPage: React.FC = () => {
  const { login, loginWithGoogle } = useAuth();
  const { showNotification } = useNotification();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const user = await login(email, password);
    if (user) {
      showNotification('Login successful!', 'success');
      navigate('/');
    } else {
      setError('Invalid email or password');
      showNotification('Login failed. Please check your credentials.', 'error');
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    const user = await loginWithGoogle();
    if (user) {
      showNotification('Google login successful!', 'success');
      navigate('/');
    } else {
      setError('Google login failed');
      showNotification('Google login failed.', 'error');
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: '80px auto', padding: 32, background: '#fff2', borderRadius: 12 }}>
      <h2>Login</h2>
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
        <div style={{ marginBottom: 16 }}>
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            style={{ width: '100%', padding: 8, borderRadius: 6, border: '1px solid #ccc' }}
          />
        </div>
        {error && <div style={{ color: 'red', marginBottom: 12 }}>{error}</div>}
        <button type="submit" style={{ width: '100%', padding: 10, borderRadius: 6, background: '#5A4FCF', color: '#fff', border: 'none' }}>
          Login
        </button>
      </form>
      <button
        type="button"
        style={{ width: '100%', padding: 10, borderRadius: 6, background: '#4285F4', color: '#fff', border: 'none', marginTop: 12 }}
        onClick={handleGoogleLogin}
      >
        Sign in with Google
      </button>
    </div>
  );
};

export default LoginPage;