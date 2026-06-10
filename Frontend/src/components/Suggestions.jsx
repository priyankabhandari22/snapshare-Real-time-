import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Suggestions = () => {
  const [users, setUsers] = useState([]);
  const { token } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    if (!token) return;
    axios.get('https://snapshare-real-time.onrender.com/api/user/suggestions', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => setUsers(res.data.users))
      .catch(() => {});
  }, [token]);

  if (users.length === 0) return null;

  const handleFollow = async (id) => {
    try {
      const res = await axios.put(`https://snapshare-real-time.onrender.com/api/user/follow/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.followed) {
        setUsers(prev => prev.filter(u => u._id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="suggestions-card">
      <div className="suggestions-header">
        <h4>Suggestions For You</h4>
      </div>
      {users.slice(0, 5).map(u => (
        <div key={u._id} className="suggestion-item">
          <div className="suggestion-avatar" onClick={() => navigate(`/profile/${u.username}`)}>
            {u.profilePic ? <img src={u.profilePic} alt="" /> : <span>{u.username[0].toUpperCase()}</span>}
          </div>
          <div className="suggestion-info" onClick={() => navigate(`/profile/${u.username}`)}>
            <span className="suggestion-name">{u.username}</span>
            <span className="suggestion-meta">{u.followerCount} followers</span>
          </div>
          <button className="suggestion-follow" onClick={() => handleFollow(u._id)}>Follow</button>
        </div>
      ))}
    </div>
  );
};

export default Suggestions;
