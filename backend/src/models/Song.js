import mongoose from 'mongoose';

const songSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Song title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  artist: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Artist'
  },
  album: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Album'
  },
  duration: {
    type: Number,
    default: 0
  },
  audioUrl: {
    type: String,
    default: ''
  },
  coverUrl: {
    type: String,
    default: ''
  },
  genre: {
    type: String,
    default: 'Unknown'
  },
  playCount: {
    type: Number,
    default: 0
  },
  lyrics: {
    type: String,
    default: ''
  },
  isFeatured: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

songSchema.index({ title: 'text', artist: 1, album: 1 });
songSchema.index({ genre: 1 });
songSchema.index({ playCount: -1 });

songSchema.pre('save', function(next) {
  if (this.album && this.isNew) {
    Album.findByIdAndUpdate(this.album, { $addToSet: { songs: this._id } }).exec();
  }
  next();
});

import Album from './Album.js';

const Song = mongoose.model('Song', songSchema);

export default Song;
