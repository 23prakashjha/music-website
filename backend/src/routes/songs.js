import express from 'express';
import path from 'path';
import fs from 'fs';
import { Song, Artist, Album } from '../models/index.js';
import { protect, optionalAuth } from '../middleware/auth.js';
import { uploadAudio, uploadImage } from '../middleware/upload.js';

const router = express.Router();

const findOrCreateArtist = async (name, genre) => {
  if (!name) return null;
  
  let artist = await Artist.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
  
  if (!artist) {
    artist = await Artist.create({
      name,
      genre: genre || 'Unknown',
      bio: ''
    });
  }
  
  return artist;
};

const findOrCreateAlbum = async (title, artistId, genre) => {
  if (!title) return null;
  
  let album = await Album.findOne({ title: { $regex: new RegExp(`^${title}$`, 'i') } });
  
  if (!album && artistId) {
    album = await Album.create({
      title,
      artist: artistId,
      genre: genre || 'Unknown',
      releaseYear: new Date().getFullYear()
    });
  }
  
  return album;
};

router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { page = 1, limit = 20, genre, artist, featured } = req.query;
    const query = {};

    if (genre) query.genre = genre;
    if (artist) query.artist = artist;
    if (featured === 'true') query.isFeatured = true;

    const songs = await Song.find(query)
      .populate('artist', 'name imageUrl')
      .populate('album', 'title coverUrl')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Song.countDocuments(query);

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

router.get('/popular', async (req, res, next) => {
  try {
    const songs = await Song.find()
      .populate('artist', 'name imageUrl')
      .populate('album', 'title coverUrl')
      .sort({ playCount: -1 })
      .limit(20);

    res.json(songs);
  } catch (error) {
    next(error);
  }
});

router.get('/featured', async (req, res, next) => {
  try {
    const songs = await Song.find({ isFeatured: true })
      .populate('artist', 'name imageUrl')
      .populate('album', 'title coverUrl')
      .limit(10);

    res.json(songs);
  } catch (error) {
    next(error);
  }
});

router.get('/recent', async (req, res, next) => {
  try {
    const songs = await Song.find()
      .populate('artist', 'name imageUrl')
      .populate('album', 'title coverUrl')
      .sort({ createdAt: -1 })
      .limit(20);

    res.json(songs);
  } catch (error) {
    next(error);
  }
});

router.get('/genres', async (req, res, next) => {
  try {
    const genres = await Song.distinct('genre');
    res.json(genres.filter(g => g && g !== 'Unknown'));
  } catch (error) {
    next(error);
  }
});

router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const song = await Song.findById(req.params.id)
      .populate('artist', 'name imageUrl bio')
      .populate('album', 'title coverUrl releaseYear');

    if (!song) {
      return res.status(404).json({ message: 'Song not found' });
    }

    res.json(song);
  } catch (error) {
    next(error);
  }
});

router.get('/:id/stream', async (req, res, next) => {
  try {
    const song = await Song.findById(req.params.id);

    if (!song) {
      return res.status(404).json({ message: 'Song not found' });
    }

    const audioPath = path.join('uploads', 'songs', path.basename(song.audioUrl));

    if (!fs.existsSync(audioPath)) {
      return res.status(404).json({ message: 'Audio file not found' });
    }

    const stat = fs.statSync(audioPath);
    const fileSize = stat.size;
    const range = req.headers.range;

    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const chunkSize = end - start + 1;

      const file = fs.createReadStream(audioPath, { start, end });

      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunkSize,
        'Content-Type': 'audio/mpeg'
      });

      file.pipe(res);
    } else {
      res.writeHead(200, {
        'Content-Length': fileSize,
        'Content-Type': 'audio/mpeg'
      });

      fs.createReadStream(audioPath).pipe(res);
    }

    await Song.findByIdAndUpdate(req.params.id, { $inc: { playCount: 1 } });
  } catch (error) {
    next(error);
  }
});

router.post('/', protect, uploadAudio, async (req, res, next) => {
  try {
    const { title, artistName, albumName, duration, genre } = req.body;

    console.log('Upload request body:', req.body);
    console.log('Upload request files:', req.files);

    const audioFile = req.files?.audio?.[0];
    const imageFile = req.files?.image?.[0];

    if (!audioFile) {
      return res.status(400).json({ message: 'Audio file is required' });
    }

    if (!title) {
      return res.status(400).json({ message: 'Song title is required' });
    }

    let artist = null;
    let album = null;

    const artistToUse = artistName || 'Unknown Artist';
    console.log('Creating artist:', artistToUse);
    const newArtist = await findOrCreateArtist(artistToUse, genre);
    console.log('Artist created:', newArtist);
    artist = newArtist?._id;

    if (albumName && artist) {
      console.log('Creating album:', albumName);
      const newAlbum = await findOrCreateAlbum(albumName, artist, genre);
      console.log('Album created:', newAlbum);
      album = newAlbum?._id;
    }

    const audioUrl = `/uploads/songs/${audioFile.filename}`;
    const coverUrl = imageFile ? `/uploads/images/${imageFile.filename}` : '';

    console.log('Creating song with:', { title, artist, album, audioUrl, coverUrl });

    const song = await Song.create({
      title,
      artist,
      album: album || undefined,
      duration: parseInt(duration) || 0,
      genre: genre || 'Unknown',
      audioUrl,
      coverUrl
    });

    if (album) {
      await Album.findByIdAndUpdate(album, { $addToSet: { songs: song._id } });
    }

    const populatedSong = await Song.findById(song._id)
      .populate('artist', 'name imageUrl')
      .populate('album', 'title coverUrl');

    res.status(201).json(populatedSong);
  } catch (error) {
    console.error('Upload error:', error);
    next(error);
  }
});

router.post('/:id/cover', protect, uploadImage, async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Image file is required' });
    }

    const coverUrl = `/uploads/images/${req.file.filename}`;
    const song = await Song.findByIdAndUpdate(
      req.params.id,
      { coverUrl },
      { new: true }
    );

    res.json(song);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', protect, async (req, res, next) => {
  try {
    const { title, genre, lyrics, isFeatured } = req.body;
    const updates = {};

    if (title) updates.title = title;
    if (genre) updates.genre = genre;
    if (lyrics !== undefined) updates.lyrics = lyrics;
    if (isFeatured !== undefined) updates.isFeatured = isFeatured;

    const song = await Song.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    )
      .populate('artist', 'name imageUrl')
      .populate('album', 'title coverUrl');

    if (!song) {
      return res.status(404).json({ message: 'Song not found' });
    }

    res.json(song);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', protect, async (req, res, next) => {
  try {
    const song = await Song.findByIdAndDelete(req.params.id);

    if (!song) {
      return res.status(404).json({ message: 'Song not found' });
    }

    if (song.audioUrl) {
      const audioPath = path.join('uploads', 'songs', path.basename(song.audioUrl));
      if (fs.existsSync(audioPath)) {
        fs.unlinkSync(audioPath);
      }
    }

    res.json({ message: 'Song deleted' });
  } catch (error) {
    next(error);
  }
});

export default router;
