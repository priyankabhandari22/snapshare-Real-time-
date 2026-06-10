import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NavSearch = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const { token } = useAuth();
  const navigate = useNavigate();
  const ref = useRef(null);

  useEffect(() => {
    if (!query.trim()) { setResults([]); return; } // eslint-disable-line react-hooks/set-state-in-effect
    const timer = setTimeout(() => {
      axios.get(`https://snapshare-real-time.onrender.com/api/user/search?q=${query}`, {
        headers: { Authorization: `Bearer ${token}` }
      }).then(res => {
        setResults(res.data.users);
        setOpen(true);
      }).catch(() => {});
    }, 250);
    return () => clearTimeout(timer);
  }, [query, token]);

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const goToProfile = (username) => {
    setQuery('');
    setOpen(false);
    navigate(`/profile/${username}`);
  };

  return (
    <div className="nav-search" ref={ref}>
      <Search size={16} className="nav-search-icon" />
      <input
        type="text"
        placeholder="Search users..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => results.length > 0 && setOpen(true)}
      />
      {open && results.length > 0 && (
        <div className="nav-search-dropdown">
          {results.map(u => (
            <div key={u._id} className="nav-search-item" onClick={() => goToProfile(u.username)}>
              <div className="nav-search-avatar">
                {u.profilePic ? <img src={u.profilePic} alt="" /> : <span>{u.username[0].toUpperCase()}</span>}
              </div>
              <span>{u.username}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NavSearch;
