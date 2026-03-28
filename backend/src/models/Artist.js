import mongoose from 'mongoose';

const artistSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Artist name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  bio: {
    type: String,
    maxlength: [2000, 'Bio cannot exceed 2000 characters']
  },
  imageUrl: {
    type: String,
    default: ''
  },
  followers: {
    type: Number,
    default: 0
  },
  genre: {
    type: String,
    default: 'Unknown'
  }
}, {
  timestamps: true
});

artistSchema.index({ name: 'text', bio: 'text' });

const Artist = mongoose.model('Artist', artistSchema);

export default Artist;
