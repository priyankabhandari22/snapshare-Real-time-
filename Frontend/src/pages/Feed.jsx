import React, { useEffect, useState, useCallback } from 'react';
import './Feed.css';
import axios from 'axios';
import { Heart, MessageCircle, Send, Bookmark, MoreHorizontal, Trash2 } from "lucide-react";
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import Suggestions from '../components/Suggestions';

const Feed = () => {
  const [posts, setPosts] = useState([]);
  const [commentText, setCommentText] = useState({});
  const [likedPosts, setLikedPosts] = useState({});
  const [savedPosts, setSavedPosts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user, token } = useAuth();

  const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};

  useEffect(() => {
    axios.get("https://snapshare-real-time.onrender.com/api/posts")
      .then((res) => {
        setPosts(res.data.posts);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching posts:", err);
        setError("Failed to load posts. Make sure the server is running.");
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!token) return;
    const h = { Authorization: `Bearer ${token}` };
    axios.get("https://snapshare-real-time.onrender.com/api/user/saved-posts", { headers: h })
      .then(res => {
        const saved = {};
        res.data.posts.forEach(p => { saved[p._id] = true; });
        setSavedPosts(saved);
      })
      .catch(() => {});
  }, [token]);

  const handleDelete = async (id) => {
    try {
      await axios.delete(`https://snapshare-real-time.onrender.com/api/delete-post/${id}`, { headers: authHeaders });
      setPosts(posts.filter(post => post._id !== id));
    } catch (error) {
      console.error("Error deleting post:", error);
    }
  };

  const handleLike = async (id) => {
    try {
      const res = await axios.put(`https://snapshare-real-time.onrender.com/api/like-post/${id}`, {}, { headers: authHeaders });
      setPosts(posts.map(post =>
        post._id === id ? res.data.post : post
      ));
      setLikedPosts(prev => ({ ...prev, [id]: !prev[id] }));
    } catch (error) {
      console.error("Like error:", error);
    }
  };

  const handleSave = async (id) => {
    try {
      const res = await axios.put(`https://snapshare-real-time.onrender.com/api/user/save-post/${id}`, {}, { headers: authHeaders });
      setSavedPosts(prev => ({ ...prev, [id]: res.data.saved }));
    } catch (error) {
      console.error("Save error:", error);
    }
  };

  const handleShare = useCallback(async (p) => {
      const shareData = {
        title: 'InstaClone Post',
        text: `${p.caption} — ${p.username}`,
        url: p.image
      };
    if (navigator.share) {
      try { await navigator.share(shareData); } catch { /* user cancelled */ }
    } else {
      await navigator.clipboard.writeText(p.image);
    }
  }, []);

  const handleComment = async (id) => {
    if (!commentText[id]?.trim()) return;
    try {
      const res = await axios.post(`https://snapshare-real-time.onrender.com/api/comment-post/${id}`, {
        text: commentText[id]
      }, { headers: authHeaders });
      setPosts(posts.map(p => p._id === id ? res.data.post : p));
      setCommentText(prev => ({ ...prev, [id]: "" }));
    } catch (error) {
      console.error("Comment error:", error);
    }
  };

  const timeAgo = (date) => {
    const now = new Date();
    const then = new Date(date);
    const diff = Math.floor((now - then) / 1000);
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 2592000) return `${Math.floor(diff / 86400)}d ago`;
    return `${Math.floor(diff / 2592000)}mo ago`;
  };

  if (loading) {
    return (
      <section className="feed-section">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading posts...</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="feed-section">
        <div className="error-state">
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>Retry</button>
        </div>
      </section>
    );
  }

  return (
    <section className='feed-section'>
      <Suggestions />
      {posts.length === 0 ? (
        <div className="empty-state">
          <h2>No posts yet</h2>
          <p>Create your first post to get started!</p>
        </div>
      ) : (
        posts.map((post) => (
          <div className="post-card" key={post._id}>
            <div className="post-header">
              <Link to={`/profile/${post.username}`} className="post-user" style={{ textDecoration: 'none', color: 'inherit' }}>
                <div className="profile-pic">
                  {post.user?.profilePic ? (
                    <img src={post.user.profilePic} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                  ) : (
                    <span>{post.username ? post.username[0].toUpperCase() : "U"}</span>
                  )}
                </div>
                <div className="username">{post.username || "unknown_user"}</div>
              </Link>
              <div className="header-actions">
                <span className="post-time">{timeAgo(post.createdAt)}</span>
                <MoreHorizontal className="icon" size={20} />
              </div>
            </div>

            <img src={post.image} className="post-image" alt="Post" />

            <div className="post-actions">
              <div className="left-icons">
                <Heart
                  className={`icon heart-icon ${likedPosts[post._id] ? 'liked' : ''}`}
                  size={22}
                  onClick={() => handleLike(post._id)}
                  fill={likedPosts[post._id] ? "#ff3040" : "none"}
                  stroke={likedPosts[post._id] ? "#ff3040" : "currentColor"}
                />
                <MessageCircle className="icon" size={22} />
                <Send className="icon" size={22} onClick={() => handleShare(post)} />
              </div>
              <Bookmark
                className={`icon bookmark-icon ${savedPosts[post._id] ? 'saved' : ''}`}
                size={22}
                onClick={() => token ? handleSave(post._id) : alert('Log in to save posts')}
                fill={savedPosts[post._id] ? "var(--text-primary)" : "none"}
              />
            </div>

            <div className="post-likes">
              {post.likes > 0 && (
                <span>{post.likes.toLocaleString()} {post.likes === 1 ? 'like' : 'likes'}</span>
              )}
            </div>

            <div className="post-caption">
              <span>{post.username || "unknown_user"}</span> {post.caption}
            </div>

            <div className="comments-section">
              {post.comments && post.comments.length > 0 && (
                <div className="comments-list">
                  {post.comments.map((c, i) => (
                    <p key={i}><b>{c.user}</b> {c.text}</p>
                  ))}
                </div>
              )}
              <div className="comment-input">
                <input
                  type="text"
                  placeholder="Add a comment..."
                  value={commentText[post._id] || ""}
                  onChange={(e) =>
                    setCommentText(prev => ({ ...prev, [post._id]: e.target.value }))
                  }
                  onKeyDown={(e) => e.key === 'Enter' && handleComment(post._id)}
                />
                <button onClick={() => handleComment(post._id)}>Post</button>
              </div>
            </div>

            {user && ((post.user?._id && (user._id || user.id) && post.user._id.toString() === (user._id || user.id).toString()) || post.username === user.username) && (
              <button className="delete-btn" onClick={() => handleDelete(post._id)}>
                <Trash2 size={14} /> Delete
              </button>
            )}
          </div>
        ))
      )}
    </section>
  );
};

export default Feed;
