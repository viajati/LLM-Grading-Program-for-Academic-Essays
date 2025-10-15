import React, { useState } from 'react';
import { useAuth } from '../components/AuthContext';
import Sidebar from '../components/Sidebar';
import { useNavigate } from 'react-router-dom';
import { useNotification } from '../components/NotificationContext';
import { updateProfile } from "firebase/auth";

function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0]?.toUpperCase())
    .join('')
    .slice(0, 2);
}

const ProfilePage: React.FC = () => {
  const { user } = useAuth(); // <-- FIXED
  const { showNotification } = useNotification();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    displayName: user?.displayName || '',
    email: user?.email || '',
  });
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState('');

  if (!user) {
    navigate('/login');
    return null;
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile(user, { displayName: form.displayName });
    setEditing(false);
    setMessage('Profile updated!');
    showNotification('Profile updated!', 'success');
    setTimeout(() => setMessage(''), 2000);
  };

  return (
    <div className="container">
      <Sidebar />
      <div style={{ marginLeft: 80, transition: 'margin 0.3s', maxWidth: 500, padding: 40 }}>
        <h1 style={{ fontSize: '2rem', marginBottom: 24 }}>Profile</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 32 }}>
          <div style={{
            width: 60,
            height: 60,
            borderRadius: '50%',
            background: '#fff',
            color: '#5A4FCF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            fontSize: 28,
            userSelect: 'none',
          }}>{getInitials(form.displayName)}</div>
          <div>
            <div style={{ fontSize: '1.2rem', fontWeight: 500 }}>{form.displayName}</div>
            <div style={{ fontSize: '1rem', opacity: 0.7 }}>{form.email}</div>
          </div>
        </div>
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <label>
            Name
            <input
              type="text"
              name="displayName"
              value={form.displayName}
              onChange={handleChange}
              disabled={!editing}
              style={{ width: '100%', padding: 10, borderRadius: 6, border: '1px solid #ccc', marginTop: 4 }}
            />
          </label>
          <label>
            Email
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              disabled
              style={{ width: '100%', padding: 10, borderRadius: 6, border: '1px solid #ccc', marginTop: 4 }}
            />
          </label>
          <div style={{ display: 'flex', gap: 12 }}>
            {editing ? (
              <>
                <button type="submit" className="btn">Save</button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    setEditing(false);
                    setForm({
                      displayName: user.displayName || '',
                      email: user.email || '',
                    });
                  }}
                >
                  Cancel
                </button>
              </>
            ) : (
              <button type="button" className="btn" onClick={() => setEditing(true)}>Edit Profile</button>
            )}
          </div>
          {message && <div style={{ color: 'green', marginTop: 8 }}>{message}</div>}
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;