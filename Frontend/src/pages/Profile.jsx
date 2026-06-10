import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import PostModal from '../components/PostModal';
import { Bookmark, Grid, Camera } from 'lucide-react';
import './Profile.css';

const Profile = () => {
  const { username } = useParams();
  const { user: currentUser, token, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [savedPosts, setSavedPosts] = useState([]);
  const [postCount, setPostCount] = useState(0);
  const [followed, setFollowed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedPost, setSelectedPost] = useState(null);
  const [activeTab, setActiveTab] = useState('posts');
  const [uploadingPic, setUploadingPic] = useState(false);
  const picRef = useRef(null);

  const headers = token ? { Authorization: `Bearer ${token}` } : {};

  useEffect(() => {
    axios.get(`https://snapshare-real-time.onrender.com/api/user/profile/${username}`)
      .then(res => {
        setProfile(res.data.user);
        setPosts(res.data.posts);
        setPostCount(res.data.postCount);
        if (currentUser) {
          setFollowed(res.data.user.followers.some(f => f._id.toString() === currentUserId.toString()));
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [username, currentUser]);

  useEffect(() => {
    if (!token) return;
    axios.get('https://snapshare-real-time.onrender.com/api/user/saved-posts', { headers })
      .then(res => setSavedPosts(res.data.posts))
      .catch(() => {});
  }, [token]);

  const handleFollow = async () => {
    try {
      const res = await axios.put(`https://snapshare-real-time.onrender.com/api/user/follow/${profile._id}`, {}, { headers });
      setFollowed(res.data.followed);
      setProfile(prev => ({
        ...prev,
        followers: res.data.followed
          ? [...prev.followers, { _id: currentUserId }]
          : prev.followers.filter(f => f._id.toString() !== currentUserId.toString())
      }));
    } catch (err) {
      console.error(err);
    }
  };

  const handleChat = () => {
    navigate(`/chat/${profile._id}`);
  };

  const handleDeletePost = (postId) => {
    setPosts(prev => prev.filter(p => p._id !== postId));
    setPostCount(prev => prev - 1);
  };

  const handlePicUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPic(true);
    try {
      const formData = new FormData();
      formData.append('profilePic', file);
      const res = await axios.put('https://snapshare-real-time.onrender.com/api/user/update-profile-pic', formData, { headers });
      setProfile(prev => ({ ...prev, profilePic: res.data.user.profilePic }));
      if (isOwn) refreshUser();
    } catch (err) {
      console.error('Pic upload error:', err);
    } finally {
      setUploadingPic(false);
    }
  };

  const handleSaveToggle = (postId, saved) => {
    if (saved) {
      const post = posts.find(p => p._id === postId) || savedPosts.find(p => p._id === postId);
      if (post && !savedPosts.some(p => p._id === postId)) {
        setSavedPosts(prev => [...prev, post]);
      }
    } else {
      setSavedPosts(prev => prev.filter(p => p._id !== postId));
    }
  };

  if (loading) {
    return (
      <div className="profile-loading">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!profile) return <div className="profile-error">User not found</div>;

  const currentUserId = currentUser?._id || currentUser?.id;
  const isOwn = currentUserId && currentUserId.toString() === profile._id.toString();

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div className="profile-pic-large" onClick={() => isOwn && picRef.current?.click()} style={isOwn ? { cursor: 'pointer' } : {}}>
          {profile.profilePic ? (
            <img src={profile.profilePic} alt={profile.username} />
          ) : (
            <span>{profile.username[0].toUpperCase()}</span>
          )}
          {isOwn && (
            <div className="pic-upload-overlay">
              {uploadingPic ? <div className="spinner" style={{ width: 20, height: 20, borderWidth: 2 }} /> : <Camera size={22} />}
            </div>
          )}
          <input ref={picRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePicUpload} />
        </div>
        <div className="profile-info">
          <div className="profile-name-row">
            <h2>{profile.username}</h2>
            {isOwn ? (
              <Link to="/edit-profile" className="edit-profile-btn">Edit Profile</Link>
            ) : currentUser ? (
              <div className="profile-actions">
                <button className={`follow-btn ${followed ? 'following' : ''}`} onClick={handleFollow}>
                  {followed ? 'Following' : 'Follow'}
                </button>
                <button className="msg-btn" onClick={handleChat}>Message</button>
              </div>
            ) : null}
          </div>
          <div className="profile-stats">
            <span><strong>{postCount}</strong> posts</span>
            <span><strong>{profile.followers?.length || 0}</strong> followers</span>
            <span><strong>{profile.following?.length || 0}</strong> following</span>
          </div>
          <p className="profile-bio">{profile.bio || 'No bio yet'}</p>
        </div>
      </div>

      <div className="profile-tabs">
        <button className={`profile-tab ${activeTab === 'posts' ? 'active' : ''}`} onClick={() => setActiveTab('posts')}>
          <Grid size={12} /> Posts
        </button>
        {isOwn && (
          <button className={`profile-tab ${activeTab === 'saved' ? 'active' : ''}`} onClick={() => setActiveTab('saved')}>
            <Bookmark size={12} /> Saved
          </button>
        )}
      </div>

      {activeTab === 'posts' ? (
        <div className="profile-posts-grid">
          {posts.length === 0 ? (
            <p className="no-posts-profile">No posts yet</p>
          ) : (
            posts.map(post => (
              <div key={post._id} className="profile-post-thumb" onClick={() => setSelectedPost(post)}>
                <img src={post.image} alt={post.caption} />
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="profile-posts-grid">
          {savedPosts.length === 0 ? (
            <p className="no-posts-profile">No saved posts yet</p>
          ) : (
            savedPosts.map(post => (
              <div key={post._id} className="profile-post-thumb" onClick={() => setSelectedPost(post)}>
                <img src={post.image} alt={post.caption} />
              </div>
            ))
          )}
        </div>
      )}

      {selectedPost && (
        <PostModal
          post={selectedPost}
          onClose={() => setSelectedPost(null)}
          onDelete={handleDeletePost}
          onSaveToggle={handleSaveToggle}
          initialSaved={savedPosts.some(p => p._id === selectedPost._id)}
        />
      )}
    </div>
  );
};

export default Profile;
