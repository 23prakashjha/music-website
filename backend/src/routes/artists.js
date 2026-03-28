import express from 'express';
import { Artist, Album, Song } from '../models/index.js';
import { optionalAuth, protect } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';

const router = express.Router();

router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const artists = await Artist.find()
      .sort({ followers: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Artist.countDocuments();

    res.json({
      artists,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/popular', async (req, res, next) => {
  try {
    const artists = await Artist.find()
      .sort({ followers: -1 })
      .limit(20);

    res.json(artists);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const artist = await Artist.findById(req.params.id);

    if (!artist) {
      return res.status(404).json({ message: 'Artist not found' });
    }

    const albums = await Album.find({ artist: artist._id })
      .sort({ releaseYear: -1 });

    const topSongs = await Song.find({ artist: artist._id })
      .sort({ playCount: -1 })
      .limit(10);

    res.json({
      ...artist.toObject(),
      albums,
      topSongs
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:id/songs', async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const songs = await Song.find({ artist: req.params.id })
      .populate('album', 'title coverUrl')
      .sort({ playCount: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Song.countDocuments({ artist: req.params.id });

    res.json({
      songs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get('/:id/albums', async (req, res, next) => {
  try {
    const albums = await Album.find({ artist: req.params.id })
      .sort({ releaseYear: -1 });

    res.json(albums);
  } catch (error) {
    next(error);
  }
});

router.post('/', protect, uploadImage, async (req, res, next) => {
  try {
    const { name, bio, genre } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Artist name is required' });
    }

    let imageUrl = '';
    if (req.file) {
      imageUrl = `/uploads/images/${req.file.filename}`;
    }

    const artist = await Artist.create({
      name,
      bio: bio || '',
      genre: genre || 'Unknown',
      imageUrl
    });

    res.status(201).json(artist);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', protect, async (req, res, next) => {
  try {
    const { name, bio, genre } = req.body;
    const updates = {};

    if (name) updates.name = name;
    if (bio !== undefined) updates.bio = bio;
    if (genre) updates.genre = genre;

    const artist = await Artist.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!artist) {
      return res.status(404).json({ message: 'Artist not found' });
    }

    res.json(artist);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', protect, async (req, res, next) => {
  try {
    const artist = await Artist.findByIdAndDelete(req.params.id);

    if (!artist) {
      return res.status(404).json({ message: 'Artist not found' });
    }

    await Album.deleteMany({ artist: req.params.id });
    await Song.deleteMany({ artist: req.params.id });

    res.json({ message: 'Artist and related content deleted' });
  } catch (error) {
    next(error);
  }
});

export default router;
