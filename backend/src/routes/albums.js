import express from 'express';
import { Album, Song, Artist } from '../models/index.js';
import { optionalAuth, protect } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';

const router = express.Router();

router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { page = 1, limit = 20, genre, artist } = req.query;
    const query = {};

    if (genre) query.genre = genre;
    if (artist) query.artist = artist;

    const albums = await Album.find(query)
      .populate('artist', 'name imageUrl')
      .sort({ releaseYear: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Album.countDocuments(query);

    res.json({
      albums,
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

router.get('/recent', async (req, res, next) => {
  try {
    const albums = await Album.find()
      .populate('artist', 'name imageUrl')
      .sort({ createdAt: -1 })
      .limit(20);

    res.json(albums);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const album = await Album.findById(req.params.id)
      .populate({
        path: 'artist',
        select: 'name imageUrl bio followers'
      })
      .populate({
        path: 'songs',
        populate: [
          { path: 'artist', select: 'name imageUrl' }
        ]
      });

    if (!album) {
      return res.status(404).json({ message: 'Album not found' });
    }

    const totalDuration = album.songs.reduce((acc, song) => acc + (song.duration || 0), 0);

    res.json({
      ...album.toObject(),
      totalDuration
    });
  } catch (error) {
    next(error);
  }
});

router.post('/', protect, uploadImage, async (req, res, next) => {
  try {
    const { title, artist, releaseYear, genre } = req.body;

    let coverUrl = '';
    if (req.file) {
      coverUrl = `/uploads/images/${req.file.filename}`;
    }

    const album = await Album.create({
      title,
      artist,
      releaseYear: parseInt(releaseYear) || new Date().getFullYear(),
      genre: genre || 'Unknown',
      coverUrl
    });

    await Artist.findByIdAndUpdate(artist, { $set: { latestAlbum: album._id } });

    const populatedAlbum = await Album.findById(album._id)
      .populate('artist', 'name imageUrl');

    res.status(201).json(populatedAlbum);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', protect, async (req, res, next) => {
  try {
    const { title, releaseYear, genre } = req.body;
    const updates = {};

    if (title) updates.title = title;
    if (releaseYear) updates.releaseYear = parseInt(releaseYear);
    if (genre) updates.genre = genre;

    const album = await Album.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    )
      .populate('artist', 'name imageUrl')
      .populate('songs', 'title duration audioUrl');

    if (!album) {
      return res.status(404).json({ message: 'Album not found' });
    }

    res.json(album);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', protect, async (req, res, next) => {
  try {
    const album = await Album.findByIdAndDelete(req.params.id);

    if (!album) {
      return res.status(404).json({ message: 'Album not found' });
    }

    res.json({ message: 'Album deleted' });
  } catch (error) {
    next(error);
  }
});

export default router;
