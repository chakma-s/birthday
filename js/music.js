/**
 * Background Music Playlist Controller
 * - Supports up to 5 local MP3/WAV tracks
 * - Attempts immediate playback on landing; if blocked by browser autoplay policy,
 *   surfaces a subtle prompt and unlocks synchronously on the very first user gesture
 * - Loops seamlessly and handles missing/unsupported files gracefully
 */
window.BirthdayMusic = (function () {
  const STORAGE_KEY = "birthday_music_muted";

  function createMusicController(options) {
    const rawTracks = Array.isArray(options?.tracks) ? options.tracks.slice(0, 5) : [];
    const tracks = rawTracks.filter((src) => typeof src === "string" && src.trim().length > 0);
    const targetVolume = typeof options?.volume === "number" ? Math.min(1, Math.max(0.05, options.volume)) : 0.36;
    const toggleBtn = document.getElementById("music-toggle");
    const promptBtn = document.getElementById("music-prompt");

    let currentIndex = 0;
    let consecutiveErrors = 0;
    let hasStarted = false;
    let isPlaying = false;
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

    function hidePrompt() {
      if (promptBtn) promptBtn.hidden = true;
    }

    function showPrompt() {
      if (promptBtn && !isMuted && !hasStarted) {
        promptBtn.hidden = false;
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
      const steps = 8;
      const startVolume = Math.min(toVolume, 0.14);
      audio.volume = startVolume;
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
      }, 45);
    }

    function loadTrack(index) {
      if (!tracks.length) return false;
      currentIndex = ((index % tracks.length) + tracks.length) % tracks.length;
      audio.src = tracks[currentIndex];
      return true;
    }

    const gestureEvents = ["pointerdown", "touchstart", "touchend", "click", "keydown"];

    function removeUnlockListeners() {
      if (!unlockListenersBound) return;
      unlockListenersBound = false;
      gestureEvents.forEach((evt) => window.removeEventListener(evt, handleUnlockGesture, true));
    }

    function playCurrentTrack(fromUserGesture) {
      if (!tracks.length || isMuted) return;
      if (!audio.src) {
        loadTrack(currentIndex);
      }

      audio.muted = false;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => {
            hasStarted = true;
            isPlaying = true;
            consecutiveErrors = 0;
            fadeVolume(targetVolume);
            hidePrompt();
            syncButtonUI();
            removeUnlockListeners();
          })
          .catch(() => {
            isPlaying = false;
            syncButtonUI();
            if (!fromUserGesture) {
              showPrompt();
            }
          });
      }
    }

    function handleUnlockGesture() {
      if (hasStarted || isMuted) {
        removeUnlockListeners();
        return;
      }
      playCurrentTrack(true);
    }

    function advanceTrack(fromError) {
      if (!tracks.length) return;
      if (fromError) {
        consecutiveErrors += 1;
        if (consecutiveErrors >= tracks.length) {
          isPlaying = false;
          hidePrompt();
          syncButtonUI();
          return;
        }
      } else {
        consecutiveErrors = 0;
      }

      loadTrack(currentIndex + 1);
      if (!isMuted) {
        playCurrentTrack(false);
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
      playCurrentTrack(true);
    }

    function toggleMute() {
      isMuted = !isMuted;
      saveMuteState(isMuted);

      if (isMuted) {
        audio.muted = true;
        audio.pause();
        isPlaying = false;
        hidePrompt();
      } else {
        audio.muted = false;
        playCurrentTrack(true);
      }
      syncButtonUI();
    }

    function init() {
      syncButtonUI();
      if (!tracks.length) {
        if (toggleBtn) toggleBtn.hidden = true;
        hidePrompt();
        return;
      }

      loadTrack(0);

      if (toggleBtn) {
        toggleBtn.addEventListener("click", (event) => {
          event.stopPropagation();
          toggleMute();
        });
      }

      if (promptBtn) {
        promptBtn.addEventListener("click", (event) => {
          event.stopPropagation();
          startOnInteraction();
        });
      }

      // Capture phase ensures first tap anywhere unlocks audio synchronously
      unlockListenersBound = true;
      gestureEvents.forEach((evt) =>
        window.addEventListener(evt, handleUnlockGesture, { capture: true, passive: true })
      );

      // Attempt immediate playback as soon as the user lands on the site
      if (!isMuted) {
        playCurrentTrack(false);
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
