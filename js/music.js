/**
 * Background Music Playlist Controller
 * - Supports up to 5 local MP3/WAV tracks
 * - Attempts immediate playback on load and unlocks on the earliest browsing gesture
 * - Loops seamlessly and handles missing/unsupported files gracefully
 */
window.BirthdayMusic = (function () {
  const STORAGE_KEY = "birthday_music_muted";

  function createMusicController(options) {
    const rawTracks = Array.isArray(options?.tracks) ? options.tracks.slice(0, 5) : [];
    const tracks = rawTracks.filter((src) => typeof src === "string" && src.trim().length > 0);
    const targetVolume = typeof options?.volume === "number" ? Math.min(1, Math.max(0.05, options.volume)) : 0.36;
    const toggleBtn = document.getElementById("music-toggle");

    let currentIndex = 0;
    let consecutiveErrors = 0;
    let hasStarted = false;
    let isPlaying = false;
    let isAttemptingPlay = false;
    let isMuted = readSavedMuteState();
    let fadeTimer = null;
    let unlockListenersBound = false;

    const audio = new Audio();
    audio.preload = "auto";
    audio.volume = 0;

    function readSavedMuteState() {
      try {
        return window.sessionStorage.getItem(STORAGE_KEY) === "true";
      } catch {
        return false;
      }
    }

    function saveMuteState(muted) {
      try {
        window.sessionStorage.setItem(STORAGE_KEY, muted ? "true" : "false");
      } catch {
        // Ignore storage errors in restricted browsing modes
      }
    }

    function syncButtonUI() {
      if (!toggleBtn) return;
      toggleBtn.classList.toggle("is-muted", isMuted);
      toggleBtn.classList.toggle("is-playing", isPlaying && !isMuted);
      toggleBtn.setAttribute("aria-pressed", String(isMuted));
      toggleBtn.setAttribute(
        "aria-label",
        isMuted ? "Unmute background music" : "Mute background music"
      );
    }

    function fadeVolume(toVolume) {
      if (fadeTimer) {
        window.clearInterval(fadeTimer);
        fadeTimer = null;
      }
      const steps = 18;
      const startVolume = audio.volume;
      const delta = (toVolume - startVolume) / steps;
      let step = 0;

      fadeTimer = window.setInterval(() => {
        step += 1;
        const next = Math.min(1, Math.max(0, startVolume + delta * step));
        audio.volume = next;
        if (step >= steps) {
          audio.volume = toVolume;
          window.clearInterval(fadeTimer);
          fadeTimer = null;
        }
      }, 55);
    }

    function loadTrack(index) {
      if (!tracks.length) return false;
      currentIndex = ((index % tracks.length) + tracks.length) % tracks.length;
      audio.src = tracks[currentIndex];
      return true;
    }

    const gestureEvents = ["pointerdown", "touchstart", "touchend", "click", "keydown", "wheel"];

    function removeUnlockListeners() {
      if (!unlockListenersBound) return;
      unlockListenersBound = false;
      gestureEvents.forEach((evt) => window.removeEventListener(evt, handleUnlockGesture));
    }

    function playCurrentTrack() {
      if (!tracks.length || isMuted || isAttemptingPlay) return;
      if (!audio.src) {
        loadTrack(currentIndex);
      }

      audio.muted = false;
      isAttemptingPlay = true;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => {
            isAttemptingPlay = false;
            hasStarted = true;
            isPlaying = true;
            consecutiveErrors = 0;
            fadeVolume(targetVolume);
            syncButtonUI();
            removeUnlockListeners();
          })
          .catch(() => {
            isAttemptingPlay = false;
            isPlaying = false;
            syncButtonUI();
          });
      } else {
        isAttemptingPlay = false;
      }
    }

    function handleUnlockGesture() {
      if (hasStarted || isMuted) {
        removeUnlockListeners();
        return;
      }
      playCurrentTrack();
    }

    function advanceTrack(fromError) {
      if (!tracks.length) return;
      if (fromError) {
        consecutiveErrors += 1;
        if (consecutiveErrors >= tracks.length) {
          isPlaying = false;
          syncButtonUI();
          return;
        }
      } else {
        consecutiveErrors = 0;
      }

      loadTrack(currentIndex + 1);
      if (!isMuted) {
        playCurrentTrack();
      }
    }

    audio.addEventListener("ended", () => {
      advanceTrack(false);
    });

    audio.addEventListener("error", () => {
      advanceTrack(true);
    });

    function startOnInteraction() {
      if (hasStarted || isMuted || !tracks.length) return;
      playCurrentTrack();
    }

    function toggleMute() {
      isMuted = !isMuted;
      saveMuteState(isMuted);

      if (isMuted) {
        audio.muted = true;
        audio.pause();
        isPlaying = false;
      } else {
        audio.muted = false;
        playCurrentTrack();
      }
      syncButtonUI();
    }

    function init() {
      syncButtonUI();
      if (!tracks.length) {
        if (toggleBtn) toggleBtn.hidden = true;
        return;
      }

      loadTrack(0);

      if (toggleBtn) {
        toggleBtn.addEventListener("click", (event) => {
          event.stopPropagation();
          toggleMute();
        });
      }

      // Bind unlock listeners across browsing interactions until playback succeeds
      unlockListenersBound = true;
      gestureEvents.forEach((evt) =>
        window.addEventListener(evt, handleUnlockGesture, { passive: true })
      );

      // Also attempt immediate playback for browsers/contexts allowing autoplay
      if (!isMuted) {
        playCurrentTrack();
      }
    }

    return {
      init,
      startOnInteraction,
      toggleMute
    };
  }

  return { createMusicController };
})();
