import express from 'express';
import { Playlist, Song } from '../models/index.js';
import { protect, optionalAuth } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';

const router = express.Router();

router.get('/', protect, async (req, res, next) => {
  try {
    const playlists = await Playlist.find({ owner: req.user._id })
      .populate('songs.song', 'title duration audioUrl coverUrl')
      .sort({ updatedAt: -1 });

    res.json(playlists);
  } catch (error) {
    next(error);
  }
});

router.get('/public', async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const playlists = await Playlist.find({ isPublic: true })
      .populate('owner', 'username avatar')
      .populate('songs.song', 'coverUrl')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Playlist.countDocuments({ isPublic: true });

    res.json({
      playlists,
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

router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const playlist = await Playlist.findById(req.params.id)
      .populate('owner', 'username avatar')
      .populate({
        path: 'songs.song',
        populate: [
          { path: 'artist', select: 'name imageUrl' },
          { path: 'album', select: 'title coverUrl' }
        ]
      });

    if (!playlist) {
      return res.status(404).json({ message: 'Playlist not found' });
    }

    if (!playlist.isPublic && (!req.user || playlist.owner._id.toString() !== req.user._id.toString())) {
      return res.status(403).json({ message: 'This playlist is private' });
    }

    const totalDuration = playlist.songs.reduce((acc, item) => {
      return acc + (item.song?.duration || 0);
    }, 0);

    res.json({
      ...playlist.toObject(),
      totalDuration
    });
  } catch (error) {
    next(error);
  }
});

router.post('/', protect, uploadImage, async (req, res, next) => {
  try {
    const { name, description, isPublic } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Playlist name is required' });
    }

    let coverUrl = '';
    if (req.file) {
      coverUrl = `/uploads/images/${req.file.filename}`;
    }

    const playlist = await Playlist.create({
      name,
      description: description || '',
      isPublic: isPublic !== undefined ? isPublic : true,
      owner: req.user._id,
      coverUrl
    });

    const populatedPlaylist = await Playlist.findById(playlist._id)
      .populate('owner', 'username avatar');

    res.status(201).json(populatedPlaylist);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', protect, async (req, res, next) => {
  try {
    const { name, description, isPublic, coverUrl } = req.body;
    const updates = {};

    const playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      return res.status(404).json({ message: 'Playlist not found' });
    }

    if (playlist.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this playlist' });
    }

    if (name) updates.name = name;
    if (description !== undefined) updates.description = description;
    if (isPublic !== undefined) updates.isPublic = isPublic;
    if (coverUrl !== undefined) updates.coverUrl = coverUrl;

    const updatedPlaylist = await Playlist.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    )
      .populate('owner', 'username avatar')
      .populate('songs.song', 'title duration audioUrl coverUrl artist');

    res.json(updatedPlaylist);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', protect, async (req, res, next) => {
  try {
    const playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      return res.status(404).json({ message: 'Playlist not found' });
    }

    if (playlist.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this playlist' });
    }

    await Playlist.findByIdAndDelete(req.params.id);

    res.json({ message: 'Playlist deleted' });
  } catch (error) {
    next(error);
  }
});

router.post('/:id/songs', protect, async (req, res, next) => {
  try {
    const { songId } = req.body;

    if (!songId) {
      return res.status(400).json({ message: 'Song ID is required' });
    }

    const playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      return res.status(404).json({ message: 'Playlist not found' });
    }

    if (playlist.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to modify this playlist' });
    }

    const songExists = playlist.songs.some(
      item => item.song.toString() === songId
    );

    if (songExists) {
      return res.status(400).json({ message: 'Song already in playlist' });
    }

    playlist.songs.push({ song: songId, addedAt: new Date() });
    await playlist.save();

    const updatedPlaylist = await Playlist.findById(req.params.id)
      .populate({
        path: 'songs.song',
        populate: [
          { path: 'artist', select: 'name imageUrl' },
          { path: 'album', select: 'title coverUrl' }
        ]
      });

    res.json(updatedPlaylist);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id/songs/:songId', protect, async (req, res, next) => {
  try {
    const playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      return res.status(404).json({ message: 'Playlist not found' });
    }

    if (playlist.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to modify this playlist' });
    }

    playlist.songs = playlist.songs.filter(
      item => item.song.toString() !== req.params.songId
    );
    await playlist.save();

    const updatedPlaylist = await Playlist.findById(req.params.id)
      .populate({
        path: 'songs.song',
        populate: [
          { path: 'artist', select: 'name imageUrl' },
          { path: 'album', select: 'title coverUrl' }
        ]
      });

    res.json(updatedPlaylist);
  } catch (error) {
    next(error);
  }
});

router.put('/:id/reorder', protect, async (req, res, next) => {
  try {
    const { fromIndex, toIndex } = req.body;

    const playlist = await Playlist.findById(req.params.id);

    if (!playlist) {
      return res.status(404).json({ message: 'Playlist not found' });
    }

    if (playlist.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to modify this playlist' });
    }

    const [moved] = playlist.songs.splice(fromIndex, 1);
    playlist.songs.splice(toIndex, 0, moved);
    await playlist.save();

    res.json(playlist);
  } catch (error) {
    next(error);
  }
});

export default router;
