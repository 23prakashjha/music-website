import { useState, useEffect, useRef } from 'react';
import { Upload, Music, FileAudio, RefreshCw, Loader2, CheckCircle, AlertCircle, Trash2, ListMusic, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store';
import api, { songService } from '../services/api';
import jsmediatags from 'jsmediatags';

const Dashboard = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const [activeTab, setActiveTab] = useState('upload');
  const [uploadStatus, setUploadStatus] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const [songs, setSongs] = useState([]);
  const [loadingSongs, setLoadingSongs] = useState(false);

  const [songForm, setSongForm] = useState({
    title: '',
    artistName: '',
    albumName: '',
    genre: '',
    duration: ''
  });
  const [audioFile, setAudioFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (activeTab === 'manage') {
      fetchSongs();
    }
  }, [activeTab]);

  const fetchSongs = async () => {
    setLoadingSongs(true);
    try {
      const res = await songService.getRecent();
      setSongs(res.data);
    } catch (error) {
      console.error('Error fetching songs:', error);
    } finally {
      setLoadingSongs(false);
    }
  };

  const deleteSong = async (songId) => {
    if (!window.confirm('Are you sure you want to delete this song?')) return;
    
    try {
      await api.delete(`/songs/${songId}`);
      setSongs(songs.filter(s => s._id !== songId));
    } catch (error) {
      console.error('Error deleting song:', error);
    }
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '-';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const extractMetadata = (file) => {
    return new Promise((resolve, reject) => {
      jsmediatags.read(file, {
        onSuccess: (tag) => {
          const tags = tag.tags;
          const metadata = {
            title: tags.title || '',
            artist: tags.artist || '',
            album: tags.album || '',
            genre: tags.genre || '',
            duration: tags.TLEN ? Math.round(parseInt(tags.TLEN.value) / 1000) : null,
            picture: tags.picture || null
          };
          resolve(metadata);
        },
        onError: (error) => {
          reject(error);
        }
      });
    });
  };

  const handleAudioChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setAudioFile(file);
    setIsExtracting(true);
    setUploadStatus(null);

    try {
      const metadata = await extractMetadata(file);
      console.log('Extracted metadata:', metadata);

      const updates = {};

      if (metadata.title) {
        updates.title = metadata.title;
      }

      if (metadata.artist) {
        updates.artistName = metadata.artist;
      }

      if (metadata.album) {
        updates.albumName = metadata.album;
      }

      if (metadata.genre) {
        updates.genre = metadata.genre;
      }

      if (Object.keys(updates).length > 0) {
        setSongForm(prev => ({ ...prev, ...updates }));
      }

      if (metadata.duration) {
        setSongForm(prev => ({ ...prev, duration: metadata.duration }));
      } else {
        const audio = new Audio();
        audio.src = URL.createObjectURL(file);
        audio.addEventListener('loadedmetadata', () => {
          setSongForm(prev => ({ ...prev, duration: Math.round(audio.duration) }));
          URL.revokeObjectURL(audio.src);
        });
      }

      if (metadata.picture) {
        const { data, format } = metadata.picture;
        let binary = '';
        const len = data.length;
        for (let i = 0; i < len; i++) {
          binary += String.fromCharCode(data[i]);
        }
        const base64 = btoa(binary);
        const mimeType = format === 'image/jpeg' ? 'jpeg' : format === 'image/png' ? 'png' : 'jpeg';
        const dataUrl = `data:${format};base64,${base64}`;
        
        setCoverPreview(dataUrl);
        
        const byteString = atob(base64);
        const ab = new ArrayBuffer(byteString.length);
        const ia = new Uint8Array(ab);
        for (let i = 0; i < byteString.length; i++) {
          ia[i] = byteString.charCodeAt(i);
        }
        const coverBlob = new Blob([ab], { type: format });
        setCoverFile(new File([coverBlob], 'cover.jpg', { type: format }));
      }

      if (!updates.title) {
        setSongForm(prev => ({ ...prev, title: file.name.replace(/\.[^/.]+$/, '') }));
      }

    } catch (error) {
      console.log('Could not extract metadata, using filename as title');
      setSongForm(prev => ({ ...prev, title: file.name.replace(/\.[^/.]+$/, '') }));

      const audio = new Audio();
      audio.src = URL.createObjectURL(file);
      audio.addEventListener('loadedmetadata', () => {
        setSongForm(prev => ({ ...prev, duration: Math.round(audio.duration) }));
        URL.revokeObjectURL(audio.src);
      });
    } finally {
      setIsExtracting(false);
    }
  };

  const handleCoverChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const handleSongUpload = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setUploadStatus(null);

    try {
      const formData = new FormData();
      formData.append('title', songForm.title || audioFile?.name.replace(/\.[^/.]+$/, ''));
      if (songForm.artistName) formData.append('artistName', songForm.artistName);
      if (songForm.albumName) formData.append('albumName', songForm.albumName);
      if (songForm.genre) formData.append('genre', songForm.genre);
      if (songForm.duration) formData.append('duration', songForm.duration);
      if (audioFile) formData.append('audio', audioFile);
      if (coverFile) formData.append('image', coverFile);

      await api.post('/songs', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setUploadStatus({ type: 'success', message: 'Song uploaded successfully!' });
      setSongForm({ title: '', artistName: '', albumName: '', genre: '', duration: '' });
      setAudioFile(null);
      setCoverFile(null);
      if (coverPreview) URL.revokeObjectURL(coverPreview);
      setCoverPreview(null);
    } catch (error) {
      console.error('Upload error:', error);
      setUploadStatus({ type: 'error', message: error.response?.data?.message || 'Upload failed' });
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setSongForm({ title: '', artistName: '', albumName: '', genre: '', duration: '' });
    setAudioFile(null);
    setCoverFile(null);
    if (coverPreview) URL.revokeObjectURL(coverPreview);
    setCoverPreview(null);
    setUploadStatus(null);
  };

  if (!isAuthenticated) {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto rounded-full bg-card flex items-center justify-center mb-4">
            <Loader2 className="w-10 h-10 text-accent animate-spin" />
          </div>
          <h2 className="text-xl font-semibold text-text-primary mb-2">Please Sign In</h2>
          <p className="text-text-secondary mb-4">You need to be signed in to access the Dashboard</p>
          <button
            onClick={() => navigate('/login')}
            className="px-6 py-3 bg-accent hover:bg-accent-hover text-white font-semibold rounded-full transition-colors"
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-text-primary mb-6">Music Dashboard</h1>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setActiveTab('upload')}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors flex items-center gap-2 ${
            activeTab === 'upload'
              ? 'bg-accent text-white'
              : 'bg-card text-text-secondary hover:text-text-primary'
          }`}
        >
          <Upload className="w-4 h-4" />
          Upload
        </button>
        <button
          onClick={() => setActiveTab('manage')}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-colors flex items-center gap-2 ${
            activeTab === 'manage'
              ? 'bg-accent text-white'
              : 'bg-card text-text-secondary hover:text-text-primary'
          }`}
        >
          <ListMusic className="w-4 h-4" />
          Manage Songs
        </button>
      </div>

      {activeTab === 'upload' && (
      <div className="max-w-4xl">
          <div className="bg-card rounded-xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-text-primary">Upload New Song</h2>
              {(audioFile || coverFile || songForm.title) && (
                <button
                  onClick={resetForm}
                  className="text-sm text-text-secondary hover:text-text-primary flex items-center gap-1"
                >
                  <RefreshCw className="w-4 h-4" />
                  Reset
                </button>
              )}
            </div>

            {uploadStatus && (
              <div className={`mb-6 p-4 rounded-lg flex items-center gap-3 ${
                uploadStatus.type === 'success' 
                  ? 'bg-success/10 text-success' 
                  : 'bg-red-500/10 text-red-400'
              }`}>
                {uploadStatus.type === 'success' ? (
                  <CheckCircle className="w-5 h-5" />
                ) : (
                  <AlertCircle className="w-5 h-5" />
                )}
                {uploadStatus.message}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-2">
                    Audio File * (MP3, WAV, OGG)
                  </label>
                  <div className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                    audioFile ? 'border-accent bg-accent/5' : 'border-white/10 hover:border-accent/50'
                  }`}>
                    <input
                      type="file"
                      accept="audio/*"
                      onChange={handleAudioChange}
                      className="hidden"
                      id="audio-upload"
                    />
                    <label htmlFor="audio-upload" className="cursor-pointer">
                      <FileAudio className={`w-16 h-16 mx-auto mb-4 ${isExtracting ? 'text-accent animate-pulse' : 'text-text-tertiary'}`} />
                      {audioFile ? (
                        <div>
                          <p className="text-accent font-medium text-lg">{audioFile.name}</p>
                          {isExtracting && (
                            <div className="flex items-center justify-center gap-2 mt-2">
                              <Loader2 className="w-4 h-4 animate-spin text-accent" />
                              <p className="text-sm text-text-tertiary">Extracting metadata...</p>
                            </div>
                          )}
                        </div>
                      ) : (
                        <>
                          <p className="text-text-secondary mb-2">Click to upload audio file</p>
                          <p className="text-xs text-text-tertiary">MP3, WAV, OGG, FLAC (Max 50MB)</p>
                        </>
                      )}
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-2">
                    Cover Image
                    {coverPreview && <span className="text-success ml-2">(Auto-extracted)</span>}
                  </label>
                  <div className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                    coverPreview ? 'border-accent bg-accent/5' : 'border-white/10 hover:border-accent/50'
                  }`}>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCoverChange}
                      className="hidden"
                      id="cover-upload"
                    />
                    <label htmlFor="cover-upload" className="cursor-pointer">
                      {coverPreview ? (
                        <div className="flex items-center justify-center gap-4">
                          <img 
                            src={coverPreview} 
                            alt="Cover preview" 
                            className="w-32 h-32 object-cover rounded-lg shadow-lg"
                          />
                          <div className="text-left">
                            <p className="text-text-primary font-medium">Cover Image</p>
                            <p className="text-xs text-text-tertiary">Click to change</p>
                          </div>
                        </div>
                      ) : (
                        <>
                          <Plus className="w-12 h-12 mx-auto mb-3 text-text-tertiary" />
                          <p className="text-text-secondary text-sm">Upload cover image</p>
                          <p className="text-xs text-text-tertiary">JPG, PNG, WebP</p>
                        </>
                      )}
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <form onSubmit={handleSongUpload} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">
                      Song Title *
                    </label>
                    <input
                      type="text"
                      value={songForm.title}
                      onChange={(e) => setSongForm({ ...songForm, title: e.target.value })}
                      className="w-full px-4 py-3 bg-background rounded-lg text-text-primary placeholder:text-text-tertiary focus:ring-2 focus:ring-accent/50"
                      placeholder="Enter song title"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">
                      Artist Name
                      {songForm.artistName && (
                        <span className="text-success ml-2">(Auto-detected)</span>
                      )}
                    </label>
                    <input
                      type="text"
                      value={songForm.artistName || ''}
                      onChange={(e) => setSongForm({ ...songForm, artistName: e.target.value })}
                      placeholder="Artist name (auto-detected from audio)"
                      className="w-full px-4 py-3 bg-background rounded-lg text-text-primary placeholder:text-text-tertiary focus:ring-2 focus:ring-accent/50"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">
                      Album Name
                      {songForm.albumName && (
                        <span className="text-success ml-2">(Auto-detected)</span>
                      )}
                    </label>
                    <input
                      type="text"
                      value={songForm.albumName || ''}
                      onChange={(e) => setSongForm({ ...songForm, albumName: e.target.value })}
                      placeholder="Album name (auto-detected from audio)"
                      className="w-full px-4 py-3 bg-background rounded-lg text-text-primary placeholder:text-text-tertiary focus:ring-2 focus:ring-accent/50"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-text-secondary mb-2">
                        Genre
                      </label>
                      <input
                        type="text"
                        value={songForm.genre}
                        onChange={(e) => setSongForm({ ...songForm, genre: e.target.value })}
                        className="w-full px-4 py-3 bg-background rounded-lg text-text-primary placeholder:text-text-tertiary focus:ring-2 focus:ring-accent/50"
                        placeholder="e.g. Pop, Rock"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-text-secondary mb-2">
                        Duration
                      </label>
                      <input
                        type="text"
                        value={songForm.duration ? formatDuration(songForm.duration) : ''}
                        readOnly
                        className="w-full px-4 py-3 bg-background rounded-lg text-text-primary"
                        placeholder="Auto-detected"
                      />
                    </div>
                  </div>

                  <div className="pt-4">
                    <button
                      type="submit"
                      disabled={isLoading || !audioFile || !songForm.title}
                      className="w-full py-3 bg-accent hover:bg-accent-hover text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Uploading...
                        </>
                      ) : (
                        <>
                          <Upload className="w-5 h-5" />
                          Upload Song
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {audioFile && (
              <div className="mt-8 p-6 bg-background rounded-xl">
                <h3 className="text-lg font-semibold text-text-primary mb-4">Extracted Metadata</h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {songForm.title && (
                    <div className="bg-card p-3 rounded-lg">
                      <p className="text-xs text-text-tertiary mb-1">Title</p>
                      <p className="text-text-primary text-sm truncate">{songForm.title}</p>
                    </div>
                  )}
                  {songForm.artistName && (
                    <div className="bg-card p-3 rounded-lg">
                      <p className="text-xs text-text-tertiary mb-1">Artist</p>
                      <p className="text-text-primary text-sm truncate">
                        {songForm.artist ? '✓ ' : '⚠ '}{songForm.artistName}
                      </p>
                    </div>
                  )}
                  {songForm.albumName && (
                    <div className="bg-card p-3 rounded-lg">
                      <p className="text-xs text-text-tertiary mb-1">Album</p>
                      <p className="text-text-primary text-sm truncate">
                        {songForm.album ? '✓ ' : '⚠ '}{songForm.albumName}
                      </p>
                    </div>
                  )}
                  {songForm.genre && (
                    <div className="bg-card p-3 rounded-lg">
                      <p className="text-xs text-text-tertiary mb-1">Genre</p>
                      <p className="text-text-primary text-sm">{songForm.genre}</p>
                    </div>
                  )}
                  {songForm.duration && (
                    <div className="bg-card p-3 rounded-lg">
                      <p className="text-xs text-text-tertiary mb-1">Duration</p>
                      <p className="text-text-primary text-sm">{formatDuration(songForm.duration)}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'manage' && (
        <div className="max-w-4xl">
          <div className="bg-card rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-white/5">
              <h2 className="text-xl font-semibold text-text-primary">Your Songs ({songs.length})</h2>
            </div>
            {loadingSongs ? (
              <div className="p-8 text-center">
                <Loader2 className="w-8 h-8 animate-spin text-accent mx-auto" />
              </div>
            ) : songs.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-text-secondary mb-4">No songs uploaded yet</p>
                <button
                  onClick={() => setActiveTab('upload')}
                  className="px-4 py-2 bg-accent text-white rounded-full text-sm"
                >
                  Upload your first song
                </button>
              </div>
            ) : (
              <div className="divide-y divide-white/5">
                {songs.map((song, index) => (
                  <div key={song._id} className="flex items-center gap-4 p-4 hover:bg-white/5 transition-colors">
                    <span className="w-8 text-center text-text-tertiary">{index + 1}</span>
                    <div className="w-12 h-12 rounded flex-shrink-0 overflow-hidden bg-background">
                      {song.coverUrl ? (
                        <img
                          src={`http://localhost:5001${song.coverUrl}`}
                          alt={song.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-accent/20 flex items-center justify-center">
                          <Music className="w-5 h-5 text-accent" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-text-primary font-medium truncate">{song.title}</p>
                      <p className="text-sm text-text-secondary truncate">
                        {song.artist?.name || 'Unknown Artist'}
                      </p>
                    </div>
                    <div className="text-sm text-text-tertiary w-16 text-right">
                      {formatDuration(song.duration)}
                    </div>
                    <button
                      onClick={() => deleteSong(song._id)}
                      className="p-2 text-text-secondary hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
