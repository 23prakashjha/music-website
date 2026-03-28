import express from 'express';
import { Song, Artist, Album, Playlist } from '../models/index.js';
import { optionalAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { q, type = 'all', limit = 20 } = req.query;

    if (!q || q.trim().length === 0) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const searchQuery = q.trim();
    const results = {
      songs: [],
      artists: [],
      albums: [],
      playlists: []
    };

    if (type === 'all' || type === 'songs') {
      results.songs = await Song.find({
        $text: { $search: searchQuery }
      })
        .populate('artist', 'name imageUrl')
        .populate('album', 'title coverUrl')
        .limit(parseInt(limit))
        .sort({ score: { $meta: 'textScore' } });

      if (results.songs.length === 0) {
        results.songs = await Song.find({
          title: { $regex: searchQuery, $options: 'i' }
        })
          .populate('artist', 'name imageUrl')
          .populate('album', 'title coverUrl')
          .limit(parseInt(limit));
      }
    }

    if (type === 'all' || type === 'artists') {
      results.artists = await Artist.find({
        $text: { $search: searchQuery }
      })
        .limit(parseInt(limit))
        .sort({ score: { $meta: 'textScore' } });

      if (results.artists.length === 0) {
        results.artists = await Artist.find({
          name: { $regex: searchQuery, $options: 'i' }
        })
          .limit(parseInt(limit));
      }
    }

    if (type === 'all' || type === 'albums') {
      results.albums = await Album.find({
        $text: { $search: searchQuery }
      })
        .populate('artist', 'name imageUrl')
        .limit(parseInt(limit))
        .sort({ score: { $meta: 'textScore' } });

      if (results.albums.length === 0) {
        results.albums = await Album.find({
          title: { $regex: searchQuery, $options: 'i' }
        })
          .populate('artist', 'name imageUrl')
          .limit(parseInt(limit));
      }
    }

    if (type === 'all' || type === 'playlists') {
      const playlistQuery = { name: { $regex: searchQuery, $options: 'i' } };
      
      if (req.user) {
        playlistQuery.$or = [
          { isPublic: true },
          { owner: req.user._id }
        ];
      } else {
        playlistQuery.isPublic = true;
      }

      results.playlists = await Playlist.find(playlistQuery)
        .populate('owner', 'username avatar')
        .limit(parseInt(limit));
    }

    const totalResults = 
      results.songs.length + 
      results.artists.length + 
      results.albums.length + 
      results.playlists.length;

    res.json({
      query: searchQuery,
      totalResults,
      ...results
    });
  } catch (error) {
    next(error);
  }
});

router.get('/suggestions', async (req, res, next) => {
  try {
    const { q } = req.query;

    if (!q || q.trim().length < 2) {
      return res.json([]);
    }

    const searchQuery = q.trim();
    const suggestions = [];

    const songs = await Song.find({
      title: { $regex: searchQuery, $options: 'i' }
    })
      .select('title')
      .limit(5);
    
    suggestions.push(...songs.map(s => ({ type: 'song', value: s.title })));

    const artists = await Artist.find({
      name: { $regex: searchQuery, $options: 'i' }
    })
      .select('name')
      .limit(5);
    
    suggestions.push(...artists.map(a => ({ type: 'artist', value: a.name })));

    const albums = await Album.find({
      title: { $regex: searchQuery, $options: 'i' }
    })
      .select('title')
      .limit(5);
    
    suggestions.push(...albums.map(a => ({ type: 'album', value: a.title })));

    res.json(suggestions.slice(0, 10));
  } catch (error) {
    next(error);
  }
});

export default router;
