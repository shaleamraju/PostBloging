const express = require('express');
const mongoose = require('mongoose');
const Post = require('../models/PostModel');
const upload = require('../middleware/upload.js');
const requireAuth = require('../middleware/requireAuth.js');

const router = express.Router();
const validId = (id) => mongoose.isValidObjectId(id);

async function requirePostOwner(req, res, next) {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid post id' });
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    if (!post.ownerId || String(post.ownerId) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only change your own posts' });
    }
    req.post = post;
    return next();
  } catch (error) {
    return next(error);
  }
}

router.get('/', async (req, res, next) => {
  try {
    return res.json(await Post.find({}).sort({ createdAt: -1 }).lean());
  } catch (error) {
    return next(error);
  }
});

router.post('/', requireAuth, upload.single('image'), async (req, res, next) => {
  try {
    const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
    const content = typeof req.body.content === 'string' ? req.body.content.trim() : '';
    const category = typeof req.body.category === 'string' ? req.body.category.trim() : '';
    if (!title || !content) return res.status(400).json({ message: 'Title and content are required' });
    if (title.length > 160 || content.length > 20000) return res.status(400).json({ message: 'Title or content is too long' });
    const post = await Post.create({
      title, content, category: category || 'Uncategorized', author: req.user.name,
      ownerId: req.user._id, imageUrl: req.file ? req.file.path : '',
    });
    return res.status(201).json(post);
  } catch (error) {
    return next(error);
  }
});

router.put('/:id', requireAuth, requirePostOwner, upload.single('image'), async (req, res, next) => {
  try {
    const post = req.post;
    const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
    const content = typeof req.body.content === 'string' ? req.body.content.trim() : '';
    if (!title || !content) return res.status(400).json({ message: 'Title and content are required' });
    if (title.length > 160 || content.length > 20000) return res.status(400).json({ message: 'Title or content is too long' });
    post.title = title;
    post.content = content;
    post.category = typeof req.body.category === 'string' && req.body.category.trim()
      ? req.body.category.trim() : 'Uncategorized';
    if (req.file) post.imageUrl = req.file.path;
    return res.json(await post.save());
  } catch (error) {
    return next(error);
  }
});

router.post('/:id/like', requireAuth, async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid post id' });
    const post = await Post.findByIdAndUpdate(req.params.id, { $inc: { likes: 1 } }, { new: true });
    if (!post) return res.status(404).json({ message: 'Post not found' });
    return res.json(post);
  } catch (error) {
    return next(error);
  }
});

router.delete('/:id', requireAuth, requirePostOwner, async (req, res, next) => {
  try {
    await req.post.deleteOne();
    return res.json({ message: 'Post deleted' });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
