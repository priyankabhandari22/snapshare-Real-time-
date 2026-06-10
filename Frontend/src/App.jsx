import React, { useState } from 'react';
import { BrowserRouter, Route, Routes, Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import NavSearch from './components/NavSearch';
import NotificationBell from './components/NotificationBell';
import CreatePost from './pages/Createpost';
import Feed from './pages/Feed';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import EditProfile from './pages/EditProfile';
import Chat from './pages/Chat';
import Settings from './pages/Settings';
import { Menu, X, Home, PlusSquare, MessageCircle, User, Bookmark, Settings as SettingsIcon, LogOut } from 'lucide-react';
import './app.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isAuthPage = location.pathname === '/login' || location.pathname === '/register';
  if (isAuthPage) return null;

  const closeSidebar = () => setSidebarOpen(false);

  const navLinks = user ? [
    { to: '/feed', label: 'Feed', icon: Home },
    { to: '/create-post', label: 'Create Post', icon: PlusSquare },
    { to: '/chat', label: 'Chat', icon: MessageCircle },
    { to: `/profile/${user.username}`, label: 'Profile', icon: User },
    { to: '/settings', label: 'Settings', icon: SettingsIcon },
  ] : [];

  return (
    <>
      <nav className="navbar">
        <div className="nav-inner">
          <div className="nav-left">
            <button className="hamburger" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Menu">
              {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
            <Link to="/feed" className="logo" style={{ textDecoration: 'none' }}>InstaClone</Link>
          </div>

          {user && <NavSearch />}

          <div className="nav-right">
            {user && <NotificationBell />}
            <div className="nav-links-desktop">
              {user ? (
                <>
                  <Link to="/feed">Feed</Link>
                  <Link to="/create-post">Create</Link>
                  <Link to="/chat">Chat</Link>
                  <Link to={`/profile/${user.username}`}>Profile</Link>
                  <Link to="/settings">Settings</Link>
                </>
              ) : (
                <>
                  <Link to="/login">Log In</Link>
                  <Link to="/register">Sign Up</Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {sidebarOpen && <div className="sidebar-overlay" onClick={closeSidebar} />}

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-user" onClick={() => { closeSidebar(); navigate(`/profile/${user?.username}`); }}>
            <div className="sidebar-avatar">
              {user?.profilePic ? (
                <img src={user.profilePic} alt="" />
              ) : (
                <span>{user?.username?.[0]?.toUpperCase() || 'U'}</span>
              )}
            </div>
            <div className="sidebar-user-info">
              <span className="sidebar-username">{user?.username || 'Guest'}</span>
            </div>
          </div>
        </div>

        <div className="sidebar-links">
          {navLinks.map(link => (
            <Link
              key={link.to}
              to={link.to}
              className={`sidebar-link ${location.pathname === link.to ? 'active' : ''}`}
              onClick={closeSidebar}
            >
              <link.icon size={22} />
              <span>{link.label}</span>
            </Link>
          ))}
        </div>

        <div className="sidebar-footer">
          <button className="sidebar-logout" onClick={() => { logout(); closeSidebar(); navigate('/login'); }}>
            <LogOut size={20} />
            <span>Log Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

const App = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Navbar />
          <div className="page">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/" element={<ProtectedRoute><Feed /></ProtectedRoute>} />
              <Route path="/feed" element={<ProtectedRoute><Feed /></ProtectedRoute>} />
              <Route path="/create-post" element={<ProtectedRoute><CreatePost /></ProtectedRoute>} />
              <Route path="/profile/:username" element={<Profile />} />
              <Route path="/edit-profile" element={<ProtectedRoute><EditProfile /></ProtectedRoute>} />
              <Route path="/chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
              <Route path="/chat/:userId" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
            </Routes>
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
