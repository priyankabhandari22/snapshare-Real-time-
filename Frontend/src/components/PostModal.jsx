import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Heart, MessageCircle, Send, Bookmark, Trash2, X, MoreHorizontal } from 'lucide-react';

const PostModal = ({ post, onClose, onDelete, onSaveToggle, initialSaved }) => {
  const [commentText, setCommentText] = useState('');
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(!!initialSaved);
  const [postData, setPostData] = useState(post);
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};

  const timeAgo = (date) => {
    const diff = Math.floor((Date.now() - new Date(date)) / 1000); // eslint-disable-line react-hooks/purity
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  const handleLike = async () => {
    try {
      const res = await axios.put(`https://snapshare-real-time.onrender.com/api/like-post/${postData._id}`, {}, { headers: authHeaders });
      setPostData(res.data.post);
      setLiked(!liked);
    } catch (err) { console.error(err); }
  };

  const handleSave = async () => {
    try {
      const res = await axios.put(`https://snapshare-real-time.onrender.com/api/user/save-post/${postData._id}`, {}, { headers: authHeaders });
      setSaved(res.data.saved);
      onSaveToggle?.(postData._id, res.data.saved);
    } catch (err) { console.error(err); }
  };

  const handleShare = useCallback(async () => {
    const data = { title: 'InstaClone Post', text: postData.caption || '', url: postData.image };
    if (navigator.share) { try { await navigator.share(data); } catch { /* cancelled */ } }
    else { await navigator.clipboard.writeText(postData.image); }
  }, [postData]);

  const handleComment = async () => {
    if (!commentText.trim()) return;
    try {
      const res = await axios.post(`https://snapshare-real-time.onrender.com/api/comment-post/${postData._id}`,
        { text: commentText }, { headers: authHeaders });
      setPostData(res.data.post);
      setCommentText('');
    } catch (err) { console.error(err); }
  };

  const handleDelete = async () => {
    try {
      await axios.delete(`https://snapshare-real-time.onrender.com/api/delete-post/${postData._id}`, { headers: authHeaders });
      onDelete(postData._id);
      onClose();
    } catch (err) { console.error(err); }
  };

  const userId = user?._id || user?.id;
  const isOwner = user && ((postData.user?._id && userId && postData.user._id.toString() === userId.toString()) || postData.username === user.username);

  return (
    <div className="post-modal-overlay" onClick={onClose}>
      <div className="post-modal" onClick={e => e.stopPropagation()}>
        <button className="post-modal-close" onClick={onClose}><X size={24} /></button>

        <div className="post-modal-content">
          <div className="post-modal-image">
            <img src={postData.image} alt="Post" />
          </div>

          <div className="post-modal-details">
            <div className="modal-header">
              <div className="modal-user" onClick={() => { onClose(); navigate(`/profile/${postData.username}`); }}>
                <div className="profile-pic" style={{ width: 32, height: 32, fontSize: 12 }}>
                  {postData.user?.profilePic ? (
                    <img src={postData.user.profilePic} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                  ) : (
                    <span>{postData.username?.[0]?.toUpperCase() || 'U'}</span>
                  )}
                </div>
                <span className="username" style={{ fontSize: 13 }}>{postData.username || 'unknown_user'}</span>
                <span className="post-time" style={{ marginLeft: 8 }}>{timeAgo(postData.createdAt)}</span>
              </div>
            </div>

            <div className="modal-caption">
              <b>{postData.username}</b> {postData.caption}
            </div>

            <div className="modal-comments">
              {postData.comments?.map((c, i) => (
                <p key={i}><b>{c.user}</b> {c.text}</p>
              ))}
            </div>

            <div className="modal-actions">
              <div className="modal-actions-left">
                <Heart className="icon" size={22} onClick={handleLike}
                  fill={liked ? '#ff3040' : 'none'} stroke={liked ? '#ff3040' : 'currentColor'} />
                <MessageCircle className="icon" size={22} />
                <Send className="icon" size={22} onClick={handleShare} />
              </div>
              <Bookmark className="icon" size={22} onClick={handleSave}
                fill={saved ? 'var(--text-primary)' : 'none'} />
            </div>

            <div className="modal-likes">
              {postData.likes > 0 && <span>{postData.likes} {postData.likes === 1 ? 'like' : 'likes'}</span>}
            </div>

            <div className="modal-comment-input">
              <input type="text" placeholder="Add a comment..." value={commentText}
                onChange={e => setCommentText(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleComment()} />
              <button onClick={handleComment} disabled={!commentText.trim()}>Post</button>
            </div>

            {isOwner && (
              <button className="modal-delete" onClick={handleDelete}>
                <Trash2 size={14} /> Delete Post
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostModal;
