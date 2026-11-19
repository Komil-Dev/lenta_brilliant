// Extracts a YouTube video ID from a URL (watch, youtu.be, shorts, embed).
// Returns null for non-YouTube links (treated as direct .mp4 URLs).
export const youtubeId = (url) => {
  const match = String(url || "").match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/
  );
  return match ? match[1] : null;
};