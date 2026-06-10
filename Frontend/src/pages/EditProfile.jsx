import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './Login.css';

const EditProfile = () => {
  const { user, token, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [bio, setBio] = useState(user?.bio || '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await axios.put('https://snapshare-real-time.onrender.com/api/user/edit-profile', { bio }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      await refreshUser();
      navigate(`/profile/${user.username}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-logo">Edit Profile</h1>
        <form onSubmit={handleSubmit}>
          {error && <p className="auth-error">{error}</p>}
          <div className="profile-pic-edit">
            <div className="profile-pic-large" style={{ width: 80, height: 80, fontSize: 28, margin: '0 auto 12px' }}>
              {user?.profilePic ? (
                <img src={user.profilePic} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
              ) : (
                <span>{user?.username?.[0]?.toUpperCase()}</span>
              )}
            </div>
          </div>
          <input type="text" value={user?.username || ''} disabled style={{ opacity: 0.6, cursor: 'not-allowed' }} />
          <textarea
            placeholder="Bio"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={4}
            style={{ padding: 12, borderRadius: 8, fontSize: 14, outline: 'none', resize: 'vertical', fontFamily: 'inherit' }}
          />
          <button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
        </form>
      </div>
    </div>
  );
};

export default EditProfile;
