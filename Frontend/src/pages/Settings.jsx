import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { LogOut, User, ChevronRight, Sun, Moon } from 'lucide-react';
import './Settings.css';

const Settings = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="settings-page">
      <div className="settings-header">
        <h2>Settings</h2>
      </div>

      <div className="settings-section">
        <h3>Account</h3>
        <div className="settings-item" onClick={() => navigate(`/profile/${user?.username}`)}>
          <User size={20} />
          <span>View Profile</span>
          <ChevronRight size={18} className="settings-arrow" />
        </div>
        <div className="settings-item" onClick={() => navigate('/edit-profile')}>
          <span className="settings-icon">✏️</span>
          <span>Edit Profile</span>
          <ChevronRight size={18} className="settings-arrow" />
        </div>
      </div>

      <div className="settings-section">
        <h3>Appearance</h3>
        <div className="settings-toggle-row">
          <div className="settings-toggle-label">
            {theme === 'dark' ? <Moon size={20} /> : <Sun size={20} />}
            <span>Dark Mode</span>
          </div>
          <button className={`toggle-switch ${theme === 'dark' ? 'active' : ''}`} onClick={toggleTheme} />
        </div>
      </div>

      <div className="settings-section">
        <h3>Support</h3>
        <div className="settings-item">
          <span className="settings-icon">❓</span>
          <span>Help</span>
          <ChevronRight size={18} className="settings-arrow" />
        </div>
        <div className="settings-item">
          <span className="settings-icon">ℹ️</span>
          <span>About</span>
          <ChevronRight size={18} className="settings-arrow" />
        </div>
      </div>

      <div className="settings-section">
        <div className="settings-item logout-item" onClick={handleLogout}>
          <LogOut size={20} />
          <span>Log Out</span>
        </div>
      </div>

      <div className="settings-footer">
        <p>InstaClone v1.0</p>
        <p className="settings-username">Logged in as <strong>{user?.username}</strong></p>
      </div>
    </div>
  );
};

export default Settings;
