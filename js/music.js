/**
 * Background Music Playlist Controller
 * - Supports up to 5 local MP3/WAV tracks
 * - Plays at full volume with a soft Web Audio limiter boost on HTTP/HTTPS
 * - Unlocks synchronously on first user interaction and loops seamlessly
 */
window.BirthdayMusic = (function () {
  const STORAGE_KEY = "birthday_music_muted";

  function createMusicController(options) {
    const rawTracks = Array.isArray(options?.tracks) ? options.tracks.slice(0, 5) : [];
    const tracks = rawTracks.filter((src) => typeof src === "string" && src.trim().length > 0);
    const targetVolume = typeof options?.volume === "number" ? Math.min(1, Math.max(0.05, options.volume)) : 1.0;
    const boostGain = typeof options?.boost === "number" ? Math.min(3.0, Math.max(1.0, options.boost)) : 1.65;
    const toggleBtn = document.getElementById("music-toggle");

    let currentIndex = 0;
    let consecutiveErrors = 0;
    let hasStarted = false;
    let isPlaying = false;
    let isMuted = readSavedMuteState();
    let unlockListenersBound = false;

    let audioCtx = null;
    let boostInitialized = false;

    const audio = new Audio();
    audio.playsInline = true;
    audio.preload = "metadata";
    audio.volume = targetVolume;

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

    function setupAudioBoost() {
      if (boostInitialized || boostGain <= 1.0) return;
      if (window.location.protocol === "file:") return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      try {
        audioCtx = new AudioCtx();
        const source = audioCtx.createMediaElementSource(audio);
        const gainNode = audioCtx.createGain();
        gainNode.gain.value = boostGain;

        // Soft broadcast limiter prevents clipping when boosting quiet tracks
        const limiter = audioCtx.createDynamicsCompressor();
        limiter.threshold.value = -3;
        limiter.knee.value = 6;
        limiter.ratio.value = 12;
        limiter.attack.value = 0.003;
        limiter.release.value = 0.15;

        source.connect(gainNode);
        gainNode.connect(limiter);
        limiter.connect(audioCtx.destination);
        boostInitialized = true;
      } catch {
        audioCtx = null;
        boostInitialized = false;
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

    function playCurrentTrack() {
      if (!tracks.length || isMuted) return;
      if (!audio.src) {
        loadTrack(currentIndex);
      }

      setupAudioBoost();
      if (audioCtx && audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }

      audio.preload = "auto";
      audio.muted = false;
      audio.volume = targetVolume;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => {
            hasStarted = true;
            isPlaying = true;
            consecutiveErrors = 0;
            syncButtonUI();
            removeUnlockListeners();
          })
          .catch(() => {
            isPlaying = false;
            syncButtonUI();
          });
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
        if (audioCtx && audioCtx.state === "running") {
          audioCtx.suspend().catch(() => {});
        }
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

      unlockListenersBound = true;
      gestureEvents.forEach((evt) =>
        window.addEventListener(evt, handleUnlockGesture, { capture: true, passive: true })
      );
    }

    return {
      init,
      startOnInteraction,
      toggleMute
    };
  }

  return { createMusicController };
})();
