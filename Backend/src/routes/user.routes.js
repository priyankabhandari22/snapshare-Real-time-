const express = require('express');
const multer = require('multer');
const User = require('../models/user.model');
const Post = require('../models/post.model');
const Notification = require('../models/notification.model');
const uploadFile = require('../Services/storage.service');
const auth = require('../middleware/auth');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.get('/profile/:username', async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username })
      .select('-password')
      .populate('followers', 'username profilePic')
      .populate('following', 'username profilePic');

    if (!user) return res.status(404).json({ error: 'User not found' });

    const posts = await Post.find({ user: user._id }).sort({ createdAt: -1 });

    res.json({ user, posts, postCount: posts.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/edit-profile', auth, async (req, res) => {
  try {
    const { bio, profilePic, username } = req.body;
    const updates = {};
    if (bio !== undefined) updates.bio = bio;
    if (profilePic !== undefined) updates.profilePic = profilePic;
    if (username !== undefined) updates.username = username;

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select('-password');
    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/follow/:id', auth, async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ error: 'Cannot follow yourself' });
    }

    const target = await User.findById(req.params.id);
    if (!target) return res.status(404).json({ error: 'User not found' });

    const already = target.followers.some(f => f.toString() === req.user._id.toString());
    if (already) {
      target.followers.pull(req.user._id);
      req.user.following.pull(target._id);
    } else {
      target.followers.push(req.user._id);
      req.user.following.push(target._id);

      await Notification.create({
        recipient: target._id,
        sender: req.user._id,
        type: 'follow'
      });
    }

    await target.save();
    await req.user.save();

    res.json({ followed: !already });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/save-post/:postId', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const already = user.savedPosts.includes(req.params.postId);
    if (already) {
      user.savedPosts.pull(req.params.postId);
    } else {
      user.savedPosts.push(req.params.postId);
    }
    await user.save();
    res.json({ saved: !already });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/saved-posts', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('savedPosts');
    res.json({ posts: user.savedPosts });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/update-profile-pic', auth, upload.single('profilePic'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file provided' });
    const result = await uploadFile(req.file.buffer);
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { profilePic: result.url },
      { new: true }
    ).select('-password');
    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/search', async (req, res) => {
  try {
    const query = req.query.q || '';
    const users = await User.find({
      username: { $regex: query, $options: 'i' }
    }).select('username profilePic').limit(20);
    res.json({ users });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/suggestions', auth, async (req, res) => {
  try {
    const followingIds = req.user.following.map(f => f.toString ? f.toString() : f);
    followingIds.push(req.user._id.toString());

    const suggestions = await User.find({
      _id: { $nin: followingIds }
    })
      .select('username profilePic bio followers')
      .limit(10)
      .lean();

    const result = suggestions.map(u => ({
      ...u,
      followerCount: u.followers?.length || 0
    }));

    res.json({ users: result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
