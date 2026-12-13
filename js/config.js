/**
 * ============================================================================
 * BIRTHDAY WEBSITE PERSONALIZATION CONFIG
 * ============================================================================
 * Edit any text, photo paths, captions, or music tracks below.
 * Keep all paths relative (no leading "/") so GitHub Pages subpath hosting works.
 */
window.BIRTHDAY_CONFIG = {
  // Birthday girl's name (shown in the hero, letter greeting, and finale)
  name: "Shreya Muni",

  // Section 1: The Grand Entrance
  hero: {
    eyebrow: "A Little Surprise For You",
    greeting: "Happy Birthday,",
    subtitle: "May today wrap you in quiet magic, soft laughter, and every wish your heart cherishes.",
    ctaLabel: "Open Your Surprise",
    scrollHint: "Scroll gently"
  },

  // Section 2 & 3: Five Photographs (replace files in assets/images/)
  // Tip: Portrait or square photos look best; faces are framed cleanly near upper-center.
  photos: [
    {
      src: "assets/images/img1.jpg",
      caption: "Golden hour & your brightest smile",
      alt: "Birthday memory 1 — Waterfall portrait",
      position: "55% 42%"
    },
    {
      src: "assets/images/img2.jpg",
      caption: "Effortlessly radiant, always you",
      alt: "Birthday memory 2 — Blue attire & blossoms",
      position: "50% 48%"
    },
    {
      src: "assets/images/img3.jpg",
      caption: "Moments of pure, unhurried joy",
      alt: "Birthday memory 3 — Festive ivory & red saree",
      position: "50% 22%"
    },
    {
      src: "assets/images/img4.jpg",
      caption: "Sunlit afternoons we never forget",
      alt: "Birthday memory 4 — Garden flowers portrait",
      position: "50% 44%"
    },
    {
      src: "assets/images/img5.jpg",
      caption: "Forever cherished in every season",
      alt: "Birthday memory 5 — Pink saree under floral arch",
      position: "54% 52%"
    }
  ],

  // Section 2 Heading
  momentsSection: {
    eyebrow: "Captured in Time",
    title: "You hand 'em to me, I keep 'em safe!"
  },

  // Section 3: A Little More Magic (Letter + Interactive Secret Envelope)
  magicSection: {
    eyebrow: "A Little More Magic",
    title: "Written in Starlight",
    letterGreeting: "Dearest Queen 👑,",
    letterParagraphs: [
      "I have always believed that even in a thousand different universes, you would still be the best version of yourself.",
      "I hope and pray that you achieve everything you've ever dreamed of. Keep believing in yourself, keep pushing your limits, and never stop growing, even on the days when things feel difficult.",
      "Stay happy, stay joyful, and keep that beautiful positivity alive, no matter what life throws your way. Remember, every little step you take today brings you closer to the person you're meant to become.",
      "I genuinely hope to see you achieve great things, chase your wildest dreams, and become someone you can look back at with immense pride.",
      "Never forget how capable you are and how much potential you carry."
    ],
    letterSignOff: "With all my warmest wishes,",
    letterSignature: "Always With You",
    envelopeClosedLabel: "Tap to unseal a secret wish",
    envelopeOpenedLabel: "A secret note, just for you",
    secretMessage: "LONG LIVE THE QUEEN! 👑"
  },

  // Section 4: The Grand Finale
  finaleSection: {
    eyebrow: "The Grand Finale",
    wishHeadingPrefix: "Make a Wish,",
    wishMessage: "Close your eyes for a quiet second, make your sweetest wish, and let the stars carry it into the year ahead.",
    cakeHint: "Tap the cake for birthday confetti",
    closingLine: "Made with love."
  },

  // Background Music Playlist (up to 5 local MP3 or WAV files)
  music: {
    volume: 1.0,
    boost: 1.85,
    tracks: [
      "assets/music/song-1.mp3"
    ]
  }
};
