import mongoose from 'mongoose';

const albumSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Album title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  artist: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Artist',
    required: true
  },
  coverUrl: {
    type: String,
    default: ''
  },
  releaseYear: {
    type: Number,
    default: new Date().getFullYear()
  },
  genre: {
    type: String,
    default: 'Unknown'
  },
  songs: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Song'
  }]
}, {
  timestamps: true
});

albumSchema.index({ title: 'text', artist: 1 });

const Album = mongoose.model('Album', albumSchema);

export default Album;
