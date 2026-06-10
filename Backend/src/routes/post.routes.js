const express = require('express');
const multer = require('multer');
const uploadFile = require('../Services/storage.service');
const postModel = require('../models/post.model');
const Notification = require('../models/notification.model');
const auth = require('../middleware/auth');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post('/create-post', auth, upload.single('image'), async (req, res) => {
  try {
    const result = await uploadFile(req.file.buffer);
    const post = await postModel.create({
      image: result.url,
      caption: req.body.caption,
      user: req.user._id,
      username: req.user.username
    });
    res.status(201).json({ message: 'Post created', post });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/posts', async (req, res) => {
  try {
    const posts = await postModel.find().sort({ createdAt: -1 }).populate('user', 'username profilePic');
    res.json({ posts });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/delete-post/:id', auth, async (req, res) => {
  try {
    const post = await postModel.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    const isOwner = post.user
      ? post.user.toString() === req.user._id.toString()
      : post.username === req.user.username;

    if (!isOwner) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    await postModel.findByIdAndDelete(req.params.id);
    res.json({ message: 'Post deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Error deleting post' });
  }
});

router.put('/like-post/:id', auth, async (req, res) => {
  try {
    const post = await postModel.findByIdAndUpdate(
      req.params.id,
      { $inc: { likes: 1 } },
      { new: true }
    );
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const postOwnerId = post.user?._id || post.user;
    if (postOwnerId && postOwnerId.toString() !== req.user._id.toString()) {
      try {
        await Notification.create({
          recipient: postOwnerId,
          sender: req.user._id,
          type: 'like',
          post: post._id
        });
      } catch { /* skip notification for posts without valid user ref */ }
    }

    res.json({ message: 'Post liked', post });
  } catch (error) {
    console.error('Like error:', error);
    res.status(500).json({ error: 'Error liking post' });
  }
});

router.post('/comment-post/:id', auth, async (req, res) => {
  try {
    const { text } = req.body;
    const post = await postModel.findByIdAndUpdate(
      req.params.id,
      { $push: { comments: { text, user: req.user.username } } },
      { new: true }
    );
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const postOwnerId = post.user?._id || post.user;
    if (postOwnerId && postOwnerId.toString() !== req.user._id.toString()) {
      try {
        await Notification.create({
          recipient: postOwnerId,
          sender: req.user._id,
          type: 'comment',
          post: post._id,
          text: text.slice(0, 80)
        });
      } catch { /* skip notification for posts without valid user ref */ }
    }

    res.json({ message: 'Comment added', post });
  } catch (error) {
    console.error('Comment error:', error);
    res.status(500).json({ error: 'Error adding comment' });
  }
});

router.get('/user-posts/:userId', async (req, res) => {
  try {
    const posts = await postModel.find({ user: req.params.userId }).sort({ createdAt: -1 });
    res.json({ posts });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
