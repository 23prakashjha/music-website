import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authService, songService } from '../services/api';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authService.login({ email, password });
          const { user, accessToken } = response.data;
          localStorage.setItem('accessToken', accessToken);
          set({ user, token: accessToken, isAuthenticated: true, isLoading: false });
          return true;
        } catch (error) {
          set({ error: error.response?.data?.message || 'Login failed', isLoading: false });
          return false;
        }
      },

      register: async (username, email, password) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authService.register({ username, email, password });
          const { user, accessToken } = response.data;
          localStorage.setItem('accessToken', accessToken);
          set({ user, token: accessToken, isAuthenticated: true, isLoading: false });
          return true;
        } catch (error) {
          set({ error: error.response?.data?.message || 'Registration failed', isLoading: false });
          return false;
        }
      },

      logout: async () => {
        try {
          await authService.logout();
        } catch (error) {
          console.error('Logout error:', error);
        } finally {
          localStorage.removeItem('accessToken');
          set({ user: null, token: null, isAuthenticated: false });
        }
      },

      checkAuth: async () => {
        const token = localStorage.getItem('accessToken');
        if (!token) {
          set({ isAuthenticated: false });
          return false;
        }

        try {
          const response = await authService.getMe();
          set({ user: response.data, isAuthenticated: true });
          return true;
        } catch (error) {
          localStorage.removeItem('accessToken');
          set({ user: null, isAuthenticated: false });
          return false;
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);

export const usePlayerStore = create((set, get) => ({
  currentSong: null,
  queue: [],
  queueIndex: 0,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  volume: 0.7,
  isMuted: false,
  isShuffled: false,
  repeatMode: 'off',
  audioElement: null,

  setAudioElement: (audio) => set({ audioElement: audio }),

  setCurrentSong: (song) => set({ currentSong: song, currentTime: 0 }),

  setQueue: (songs, startIndex = 0) => set({ queue: songs, queueIndex: startIndex }),

  play: () => {
    const { audioElement, currentSong } = get();
    if (audioElement && currentSong?.audioUrl) {
      audioElement.play()
        .then(() => set({ isPlaying: true }))
        .catch(() => set({ isPlaying: false }));
    }
  },

  pause: () => {
    const { audioElement } = get();
    if (audioElement) {
      audioElement.pause();
      set({ isPlaying: false });
    }
  },

  togglePlay: () => {
    const { isPlaying, play, pause, currentSong } = get();
    if (!currentSong?.audioUrl) return;
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  },

  next: () => {
    const { queue, queueIndex, isShuffled, setCurrentSong, audioElement } = get();
    if (queue.length === 0) return;

    let nextIndex;
    let attempts = 0;
    
    if (isShuffled) {
      nextIndex = Math.floor(Math.random() * queue.length);
    } else {
      nextIndex = (queueIndex + 1) % queue.length;
    }

    while (attempts < queue.length) {
      const song = queue[nextIndex];
      if (song.audioUrl) {
        set({ queueIndex: nextIndex, currentSong: song, currentTime: 0 });
        if (audioElement) {
          const audioUrl = song.audioUrl?.startsWith('http') 
            ? song.audioUrl 
            : `http://localhost:5001${song.audioUrl}`;
          audioElement.src = audioUrl;
          audioElement.play();
        }
        return;
      }
      nextIndex = (nextIndex + 1) % queue.length;
      attempts++;
    }
  },

  previous: () => {
    const { queue, queueIndex, currentTime, setCurrentSong, audioElement } = get();
    if (queue.length === 0) return;

    if (currentTime > 3) {
      if (audioElement) {
        audioElement.currentTime = 0;
      }
      return;
    }

    let prevIndex = queueIndex === 0 ? queue.length - 1 : queueIndex - 1;
    let attempts = 0;

    while (attempts < queue.length) {
      const song = queue[prevIndex];
      if (song.audioUrl) {
        set({ queueIndex: prevIndex, currentSong: song, currentTime: 0 });
        if (audioElement) {
          const audioUrl = song.audioUrl?.startsWith('http') 
            ? song.audioUrl 
            : `http://localhost:5001${song.audioUrl}`;
          audioElement.src = audioUrl;
          audioElement.play();
        }
        return;
      }
      prevIndex = prevIndex === 0 ? queue.length - 1 : prevIndex - 1;
      attempts++;
    }
  },

  setCurrentTime: (time) => set({ currentTime: time }),

  setDuration: (duration) => set({ duration }),

  seek: (time) => {
    const { audioElement } = get();
    if (audioElement) {
      audioElement.currentTime = time;
    }
    set({ currentTime: time });
  },

  setVolume: (volume) => {
    const { audioElement } = get();
    if (audioElement) {
      audioElement.volume = volume;
    }
    set({ volume, isMuted: volume === 0 });
  },

  toggleMute: () => {
    const { audioElement, isMuted, volume } = get();
    if (audioElement) {
      if (isMuted) {
        audioElement.volume = volume || 0.7;
        set({ isMuted: false });
      } else {
        audioElement.volume = 0;
        set({ isMuted: true });
      }
    }
  },

  toggleShuffle: () => set((state) => ({ isShuffled: !state.isShuffled })),

  cycleRepeatMode: () => {
    const modes = ['off', 'all', 'one'];
    const currentIndex = modes.indexOf(get().repeatMode);
    const nextMode = modes[(currentIndex + 1) % modes.length];
    set({ repeatMode: nextMode });
  },
}));

export const useLibraryStore = create((set, get) => ({
  likedSongs: [],
  playlists: [],
  isLoading: false,

  setLikedSongs: (songs) => set({ likedSongs: songs }),

  fetchLikedSongs: async () => {
    set({ isLoading: true });
    try {
      const response = await authService.getLikedSongs();
      set({ likedSongs: response.data, isLoading: false });
    } catch (error) {
      console.error('Error fetching liked songs:', error);
      set({ isLoading: false });
    }
  },

  toggleLike: async (songId) => {
    const { likedSongs } = get();
    const isLiked = likedSongs.some((s) => s._id === songId);

    try {
      if (isLiked) {
        await authService.unlikeSong(songId);
        set({ likedSongs: likedSongs.filter((s) => s._id !== songId) });
      } else {
        await authService.likeSong(songId);
        const response = await authService.getLikedSongs();
        set({ likedSongs: response.data });
      }
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  },

  isLiked: (songId) => get().likedSongs.some((s) => s._id === songId),

  setPlaylists: (playlists) => set({ playlists }),

  fetchPlaylists: async () => {
    try {
      const response = await import('../services/api').then((m) => m.playlistService.getAll());
      set({ playlists: response.data });
    } catch (error) {
      console.error('Error fetching playlists:', error);
    }
  },
}));

export const useUIStore = create((set) => ({
  sidebarOpen: true,
  createPlaylistModalOpen: false,
  addToPlaylistModalOpen: false,
  selectedSongForPlaylist: null,

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  openCreatePlaylistModal: () => set({ createPlaylistModalOpen: true }),
  closeCreatePlaylistModal: () => set({ createPlaylistModalOpen: false }),

  openAddToPlaylistModal: (song) =>
    set({ addToPlaylistModalOpen: true, selectedSongForPlaylist: song }),
  closeAddToPlaylistModal: () =>
    set({ addToPlaylistModalOpen: false, selectedSongForPlaylist: null }),
}));
