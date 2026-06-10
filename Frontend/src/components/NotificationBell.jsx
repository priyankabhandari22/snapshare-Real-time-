import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NotificationBell = () => {
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const { token } = useAuth();
  const navigate = useNavigate();
  const ref = useRef(null);

  useEffect(() => {
    if (!token) return;
    const h = { Authorization: `Bearer ${token}` };
    const fetch = () => {
      axios.get('https://snapshare-real-time.onrender.com/api/notifications', { headers: h })
        .then(res => {
          setNotifications(res.data.notifications);
          setUnread(res.data.notifications.filter(n => !n.read).length);
        })
        .catch(() => {});
    };
    fetch();
    const interval = setInterval(fetch, 15000);
    return () => clearInterval(interval);
  }, [token]);

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const markRead = async () => {
    await axios.put('https://snapshare-real-time.onrender.com/api/notifications/read-all', {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    setUnread(0);
  };

  const handleNotifClick = (notif) => {
    setOpen(false);
    if (notif.type === 'follow') {
      navigate(`/profile/${notif.sender.username}`);
    } else if (notif.type === 'message') {
      navigate(`/chat/${notif.sender._id}`);
    } else {
      navigate('/feed');
    }
  };

  const getNotifText = (n) => {
    switch (n.type) {
      case 'follow': return 'started following you';
      case 'like': return 'liked your post';
      case 'comment': return `commented: ${n.text}`;
      case 'message': return 'sent you a message';
      default: return '';
    }
  };

  const getTimeAgo = (date) => {
    const diff = Math.floor((Date.now() - new Date(date)) / 1000); // eslint-disable-line react-hooks/purity
    if (diff < 60) return 'now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
    return `${Math.floor(diff / 86400)}d`;
  };

  return (
    <div className="notif-bell" ref={ref}>
      <button className="notif-btn" onClick={() => { setOpen(!open); if (!open) markRead(); }}>
        <Bell size={20} />
        {unread > 0 && <span className="notif-badge">{unread > 9 ? '9+' : unread}</span>}
      </button>
      {open && (
        <div className="notif-dropdown">
          <div className="notif-header">
            <h4>Notifications</h4>
          </div>
          <div className="notif-list">
            {notifications.length === 0 ? (
              <p className="notif-empty">No notifications yet</p>
            ) : (
              notifications.map(n => (
                <div key={n._id} className={`notif-item ${n.read ? '' : 'unread'}`} onClick={() => handleNotifClick(n)}>
                  <div className="notif-avatar">
                    {n.sender?.profilePic ? (
                      <img src={n.sender.profilePic} alt="" />
                    ) : (
                      <span>{n.sender?.username?.[0]?.toUpperCase() || '?'}</span>
                    )}
                  </div>
                  <div className="notif-body">
                    <p><b>{n.sender?.username}</b> {getNotifText(n)}</p>
                    <span className="notif-time">{getTimeAgo(n.createdAt)}</span>
                  </div>
                  {n.post?.image && <img src={n.post.image} alt="" className="notif-post-img" />}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
