import React, { useState } from 'react';
import axios from 'axios';
import './Createpost.css';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const CreatePost = () => {
  const [image, setImage] = useState(null);
  const [caption, setCaption] = useState("");
  const [uploading, setUploading] = useState(false);
  const { token } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!image) return;
    setUploading(true);

    const formData = new FormData();
    formData.append("image", image);
    formData.append("caption", caption);

    try {
      await axios.post("https://snapshare-real-time.onrender.com/api/create-post", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      navigate("/feed");
    } catch (error) {
      console.error("Error:", error);
      if (error.response?.status === 401) {
        alert('Please log in to create posts');
        navigate('/login');
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="create-post">
      <form onSubmit={handleSubmit} className="create-form">
        <h2>Create Post</h2>

        <input
          type="file"
          onChange={(e) => setImage(e.target.files[0])}
          required
        />

        <input
          type="text"
          placeholder="Write a caption..."
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
        />

        <button type="submit" disabled={uploading || !image}>
          {uploading ? 'Uploading...' : 'Create Post'}
        </button>
      </form>
    </div>
  );
};

export default CreatePost;
