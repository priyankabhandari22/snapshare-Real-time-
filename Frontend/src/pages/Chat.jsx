import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Plus, Search, X } from 'lucide-react';
import './Chat.css';

const Chat = () => {
  const { userId } = useParams();
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [socket, setSocket] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const uid = user?._id || user?.id;
  const messagesEnd = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    if (!token) return;
    const s = io('https://snapshare-real-time.onrender.com', {
      auth: { token }
    });
    setSocket(s); // eslint-disable-line react-hooks/set-state-in-effect

    s.on('connect', () => {
      s.emit('get-conversations');
    });

    s.on('conversations', (data) => {
      setConversations(data);
    });

    s.on('messages', (data) => {
      setMessages(data);
    });

    s.on('new-message', (data) => {
      setMessages(prev => {
        if (prev.find(m => m._id === data._id)) return prev;
        return [...prev, data];
      });
      s.emit('get-conversations');
    });

    s.on('online-users', (data) => {
      setOnlineUsers(data);
    });

    return () => s.disconnect();
  }, [token]);

  useEffect(() => {
    if (!showSearch) return;
    searchRef.current?.focus();
  }, [showSearch]);

  useEffect(() => {
    if (!searchQuery.trim()) { setSearchResults([]); return; } // eslint-disable-line react-hooks/set-state-in-effect
    const timer = setTimeout(() => {
      axios.get(`https://snapshare-real-time.onrender.com/api/user/search?q=${searchQuery}`, {
        headers: { Authorization: `Bearer ${token}` }
      }).then(res => {
        setSearchResults(res.data.users.filter(u => u._id !== uid));
      }).catch(() => {});
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, token, user]);

  const startConversation = (targetId) => {
    setShowSearch(false);
    setSearchQuery('');
    setSearchResults([]);
    navigate(`/chat/${targetId}`);
  };

  const getConversationId = useCallback((otherUserId) => {
    const conv = conversations.find(c =>
      c.members.some(m => m._id === otherUserId)
    );
    return conv?._id;
  }, [conversations]);

  useEffect(() => {
    if (socket && userId) {
      const convId = getConversationId(userId);
      if (convId) {
        socket.emit('get-messages', convId);
      } else {
        setMessages([]); // eslint-disable-line react-hooks/set-state-in-effect
      }
    }
  }, [userId, socket, getConversationId]);

  useEffect(() => {
    messagesEnd.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim() || !socket || !userId) return;
    socket.emit('send-message', { receiverId: userId, text });
    setText('');
  };

  const getOtherUser = (conv) => {
    return conv.members.find(m => m._id !== uid);
  };

  return (
    <div className="chat-page">
      <div className="chat-sidebar">
        <div className="chat-sidebar-header">
          <h3 className="chat-sidebar-title">{user?.username}</h3>
          <button className="new-chat-btn" onClick={() => setShowSearch(!showSearch)} title="New message">
            {showSearch ? <X size={20} /> : <Plus size={20} />}
          </button>
        </div>

        {showSearch && (
          <div className="chat-search">
            <Search size={16} className="search-icon" />
            <input
              ref={searchRef}
              type="text"
              placeholder="Search users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        )}

        {showSearch && searchResults.length > 0 && (
          <div className="search-results">
            {searchResults.map(u => (
              <div key={u._id} className="chat-user-item search-item" onClick={() => startConversation(u._id)}>
                <div className="chat-user-avatar">
                  {u.profilePic ? (
                    <img src={u.profilePic} alt="" />
                  ) : (
                    <span>{u.username[0].toUpperCase()}</span>
                  )}
                </div>
                <div className="chat-user-info">
                  <span className="chat-user-name">{u.username}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="conversations-list">
          {conversations.length === 0 && !showSearch ? (
            <p className="no-conversations">No conversations yet<br/>Click + to start a new chat</p>
          ) : (
            conversations.map(conv => {
              const other = getOtherUser(conv);
              return (
                <Link to={`/chat/${other?._id}`} key={conv._id} className={`chat-user-item ${userId === other?._id ? 'active' : ''}`}>
                  <div className="chat-user-avatar">
                    {other?.profilePic ? (
                      <img src={other.profilePic} alt="" />
                    ) : (
                      <span>{other?.username?.[0]?.toUpperCase()}</span>
                    )}
                  </div>
                  <div className="chat-user-info">
                    <span className="chat-user-name">{other?.username}</span>
                    {onlineUsers.includes(other?._id) && <span className="online-dot">● Online</span>}
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </div>

      <div className="chat-main">
        {userId ? (
          <>
            <div className="chat-messages">
              {messages.length === 0 ? (
                <p className="no-messages">No messages yet. Say hello!</p>
              ) : (
                messages.map(msg => (
                  <div key={msg._id} className={`message ${msg.sender?._id === uid ? 'own' : ''}`}>
                    <div className="message-bubble">{msg.text}</div>
                    <span className="message-time">{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                ))
              )}
              <div ref={messagesEnd} />
            </div>
            <form className="chat-input-bar" onSubmit={handleSend}>
              <input type="text" placeholder="Message..." value={text} onChange={(e) => setText(e.target.value)} />
              <button type="submit" disabled={!text.trim()}>Send</button>
            </form>
          </>
        ) : (
          <div className="chat-placeholder">
            <h3>Your Messages</h3>
            <p>Select a conversation or click + to start a new chat</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Chat;
