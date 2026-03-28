import axios from 'axios';

const API_URL = 'http://localhost:5001/api';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const response = await api.post('/auth/refresh');
        const { accessToken } = response.data;
        localStorage.setItem('accessToken', accessToken);
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  getLikedSongs: () => api.get('/auth/liked-songs'),
  likeSong: (songId) => api.post(`/auth/like/${songId}`),
  unlikeSong: (songId) => api.delete(`/auth/like/${songId}`),
};

export const songService = {
  getAll: (params) => api.get('/songs', { params }),
  getPopular: () => api.get('/songs/popular'),
  getFeatured: () => api.get('/songs/featured'),
  getRecent: () => api.get('/songs/recent'),
  getGenres: () => api.get('/songs/genres'),
  getById: (id) => api.get(`/songs/${id}`),
  getStreamUrl: (id) => `${API_URL}/songs/${id}/stream`,
  upload: (formData) => api.post('/songs', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  delete: (id) => api.delete(`/songs/${id}`),
};

export const albumService = {
  getAll: (params) => api.get('/albums', { params }),
  getRecent: () => api.get('/albums/recent'),
  getById: (id) => api.get(`/albums/${id}`),
};

export const artistService = {
  getAll: (params) => api.get('/artists', { params }),
  getPopular: () => api.get('/artists/popular'),
  getById: (id) => api.get(`/artists/${id}`),
  getSongs: (id, params) => api.get(`/artists/${id}/songs`, { params }),
  getAlbums: (id) => api.get(`/artists/${id}/albums`),
};

export const playlistService = {
  getAll: () => api.get('/playlists'),
  getPublic: (params) => api.get('/playlists/public', { params }),
  getById: (id) => api.get(`/playlists/${id}`),
  create: (data) => api.post('/playlists', data),
  update: (id, data) => api.put(`/playlists/${id}`, data),
  delete: (id) => api.delete(`/playlists/${id}`),
  addSong: (id, songId) => api.post(`/playlists/${id}/songs`, { songId }),
  removeSong: (id, songId) => api.delete(`/playlists/${id}/songs/${songId}`),
};

export const searchService = {
  search: (params) => api.get('/search', { params }),
  suggestions: (q) => api.get('/search/suggestions', { params: { q } }),
};

export default api;
