import { useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Repeat,
  Shuffle,
  ListMusic,
} from 'lucide-react';
import { usePlayerStore } from '../../store';

const formatTime = (seconds) => {
  if (!seconds || isNaN(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const Player = () => {
  const audioRef = useRef(null);
  const progressRef = useRef(null);
  const {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    isShuffled,
    repeatMode,
    setAudioElement,
    setCurrentTime,
    setDuration,
    togglePlay,
    next,
    previous,
    seek,
    setVolume,
    toggleMute,
    toggleShuffle,
    cycleRepeatMode,
  } = usePlayerStore();

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    setAudioElement(audio);

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const handleLoadedMetadata = () => {
      setDuration(audio.duration);
    };

    const handleEnded = () => {
      if (repeatMode === 'one') {
        audio.currentTime = 0;
        audio.play();
      } else {
        next();
      }
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [setAudioElement, setCurrentTime, setDuration, repeatMode, next]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentSong) return;

    if (!currentSong.audioUrl) {
      audio.src = '';
      return;
    }

    const audioUrl = currentSong.audioUrl?.startsWith('http') 
      ? currentSong.audioUrl 
      : `http://localhost:5001${currentSong.audioUrl}`;
    
    audio.src = audioUrl;
    audio.volume = volume;
  }, [currentSong?._id, currentSong?.audioUrl]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentSong || !currentSong.audioUrl) return;

    if (isPlaying) {
      audio.play().catch((err) => {
        if (err.name !== 'AbortError') {
          console.error('Playback error:', err);
        }
      });
    } else {
      audio.pause();
    }
  }, [isPlaying, currentSong]);

  const handleProgressClick = (e) => {
    const rect = progressRef.current?.getBoundingClientRect();
    if (!rect) return;

    const percent = (e.clientX - rect.left) / rect.width;
    const newTime = percent * duration;
    seek(newTime);
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
  };

  const getRepeatIcon = () => {
    switch (repeatMode) {
      case 'one':
        return <Repeat className="w-4 h-4" />;
      case 'all':
        return <Repeat className="w-4 h-4" />;
      default:
        return <Repeat className="w-4 h-4" />;
    }
  };

  return (
    <>
      <audio ref={audioRef} crossOrigin="anonymous" />

      <div className="h-20 bg-background-secondary border-t border-white/5 flex items-center px-4">
        <div className="w-72 flex items-center gap-3">
          {currentSong ? (
            <>
              <div className="w-14 h-14 rounded-md bg-card overflow-hidden flex-shrink-0">
                {currentSong.coverUrl ? (
                  <img
                    src={`http://localhost:5001${currentSong.coverUrl}`}
                    alt={currentSong.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-accent/20 flex items-center justify-center">
                    <ListMusic className="w-6 h-6 text-accent" />
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-text-primary truncate">
                  {currentSong.title}
                </p>
                <p className="text-xs text-text-secondary truncate">
                  {currentSong.artist?.name || 'Unknown Artist'}
                </p>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-md bg-card flex items-center justify-center">
                <ListMusic className="w-6 h-6 text-text-tertiary" />
              </div>
              <div>
                <p className="text-sm font-medium text-text-tertiary">No song playing</p>
                <p className="text-xs text-text-tertiary">Select a song to play</p>
              </div>
            </div>
          )}
        </div>

        <div className="flex-1 flex flex-col items-center max-w-2xl mx-auto">
          <div className="flex items-center gap-4 mb-2">
            <button
              onClick={toggleShuffle}
              className={`p-2 rounded-full transition-colors ${
                isShuffled ? 'text-accent' : 'text-text-tertiary hover:text-text-primary'
              }`}
            >
              <Shuffle className="w-4 h-4" />
            </button>

            <button
              onClick={previous}
              disabled={!currentSong}
              className="p-2 rounded-full text-text-secondary hover:text-text-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <SkipBack className="w-5 h-5" />
            </button>

            <button
              onClick={togglePlay}
              disabled={!currentSong?.audioUrl}
              className="w-10 h-10 rounded-full bg-text-primary flex items-center justify-center text-background hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5" fill="currentColor" />
              ) : (
                <Play className="w-5 h-5 ml-0.5" fill="currentColor" />
              )}
            </button>

            <button
              onClick={next}
              disabled={!currentSong}
              className="p-2 rounded-full text-text-secondary hover:text-text-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <SkipForward className="w-5 h-5" />
            </button>

            <button
              onClick={cycleRepeatMode}
              className={`p-2 rounded-full transition-colors relative ${
                repeatMode !== 'off' ? 'text-accent' : 'text-text-tertiary hover:text-text-primary'
              }`}
            >
              {getRepeatIcon()}
              {repeatMode === 'one' && (
                <span className="absolute -top-0.5 -right-0.5 text-[8px] font-bold">1</span>
              )}
            </button>
          </div>

          <div className="w-full flex items-center gap-3">
            <span className="text-xs text-text-tertiary font-mono w-10 text-right">
              {formatTime(currentTime)}
            </span>

            <div
              ref={progressRef}
              onClick={handleProgressClick}
              className="flex-1 h-1 bg-white/20 rounded-full cursor-pointer group"
            >
              <div
                className="h-full bg-text-primary rounded-full relative"
                style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
              >
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-text-primary rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>

            <span className="text-xs text-text-tertiary font-mono w-10">
              {formatTime(duration)}
            </span>
          </div>
        </div>

        <div className="w-72 flex items-center justify-end gap-3">
          <button
            onClick={toggleMute}
            className="p-2 rounded-full text-text-tertiary hover:text-text-primary transition-colors"
          >
            {isMuted ? (
              <VolumeX className="w-5 h-5" />
            ) : (
              <Volume2 className="w-5 h-5" />
            )}
          </button>

          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={isMuted ? 0 : volume}
            onChange={handleVolumeChange}
            className="w-24 accent-text-primary"
          />
        </div>
      </div>
    </>
  );
};

export default Player;
