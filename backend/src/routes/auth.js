import express from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
import { protect, generateTokens, setTokenCookies } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Please provide username, email and password' });
    }

    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email or username' });
    }

    const user = await User.create({ username, email, password });

    const { accessToken, refreshToken } = generateTokens(user._id);
    setTokenCookies(res, accessToken, refreshToken);

    res.status(201).json({
      user: user.toJSON(),
      accessToken,
      refreshToken
    });
  } catch (error) {
    next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email }).select('+password');
    
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const { accessToken, refreshToken } = generateTokens(user._id);
    setTokenCookies(res, accessToken, refreshToken);

    res.json({
      user: user.toJSON(),
      accessToken,
      refreshToken
    });
  } catch (error) {
    next(error);
  }
});

router.post('/logout', (req, res) => {
  res.clearCookie('accessToken');
  res.clearCookie('refreshToken');
  res.json({ message: 'Logged out successfully' });
});

router.get('/refresh', async (req, res, next) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({ message: 'No refresh token' });
    }

    try {
      const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
      const user = await User.findById(decoded.id);

      if (!user) {
        return res.status(401).json({ message: 'User not found' });
      }

      const tokens = generateTokens(user._id);
      setTokenCookies(res, tokens.accessToken, tokens.refreshToken);

      res.json({ accessToken: tokens.accessToken });
    } catch (error) {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }
  } catch (error) {
    next(error);
  }
});

router.get('/me', protect, async (req, res) => {
  res.json(req.user);
});

router.get('/liked-songs', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'likedSongs',
      populate: [
        { path: 'artist', select: 'name imageUrl' },
        { path: 'album', select: 'title coverUrl' }
      ]
    });

    res.json(user.likedSongs);
  } catch (error) {
    next(error);
  }
});

router.post('/like/:songId', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (user.likedSongs.includes(req.params.songId)) {
      return res.status(400).json({ message: 'Song already liked' });
    }

    user.likedSongs.push(req.params.songId);
    await user.save();

    res.json({ message: 'Song liked', likedSongs: user.likedSongs });
  } catch (error) {
    next(error);
  }
});

router.delete('/like/:songId', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    
    user.likedSongs = user.likedSongs.filter(
      id => id.toString() !== req.params.songId
    );
    await user.save();

    res.json({ message: 'Song unliked', likedSongs: user.likedSongs });
  } catch (error) {
    next(error);
  }
});

router.put('/profile', protect, async (req, res, next) => {
  try {
    const { username, avatar } = req.body;
    const updates = {};
    
    if (username) updates.username = username;
    if (avatar) updates.avatar = avatar;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    );

    res.json(user);
  } catch (error) {
    next(error);
  }
});

export default router;
