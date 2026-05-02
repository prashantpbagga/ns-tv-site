export default async function handler(req, res) {
  const API_KEY = process.env.YOUTUBE_API_KEY;
  if (!API_KEY) {
    return res.status(500).json({ error: 'YouTube API key not configured' });
  }

  const channels = [
    { handle: 'thejordanoram', name: 'Jordan Oram' },
    { handle: 'thejamesofarc', name: 'James of Ârc' },
    { handle: 'Jakexplains', name: 'Jake Wilson' },
    { handle: 'prxshantbagga', name: 'Prashant Bagga' },
    { handle: 'transcendmoney', name: 'Antonio Lopez' },
    { handle: 'MashalKhanMD', name: 'Mashal Khan MD' },
    { handle: 'RominaRoman', name: 'Romina Roman' },
    { handle: 'CriptoWilly', name: 'Will Barleycorn' },
    { handle: 'nspodcast', name: 'Balaji Srinivasan' },
    { handle: 'GlobalDroneClub', name: 'Konrad Gnat' },
    { handle: 'murradonrun', name: 'Murrad Beigh' },
    { handle: 'Sid_Chopra', name: 'Siddharth Chopra' },
    { handle: 'LifeOutoftheBox', name: 'Life Out of the Box' },
    { handle: 'omegabone', name: 'Omega Bone' },
  ];

  try {
    const results = {};

    await Promise.all(channels.map(async (ch) => {
      try {
        // Get channel ID from handle
        const chRes = await fetch(
          `https://www.googleapis.com/youtube/v3/channels?part=contentDetails&forHandle=@${ch.handle}&key=${API_KEY}`
        );
        const chData = await chRes.json();
        if (!chData.items?.[0]) return;

        const uploadsPlaylistId = chData.items[0].contentDetails.relatedPlaylists.uploads;

        // Get latest 3 videos from uploads playlist
        const plRes = await fetch(
          `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&playlistId=${uploadsPlaylistId}&maxResults=3&key=${API_KEY}`
        );
        const plData = await plRes.json();

        if (plData.items?.length) {
          results[ch.name] = plData.items.map(item => {
            const video = item.snippet;
            return {
              title: video.title,
              thumbnail: video.thumbnails.high?.url || video.thumbnails.medium?.url || video.thumbnails.default?.url,
              videoId: video.resourceId.videoId,
              url: `https://www.youtube.com/watch?v=${video.resourceId.videoId}`,
              publishedAt: video.publishedAt,
            };
          });
        }
      } catch (e) {
        // Skip failed channels silently
      }
    }));

    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
    return res.status(200).json(results);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
