const EXISTING = new Set([
  "EXTRAORDINARY",
  "FAVOUR",
  "Grateful For",
  "Thank You",
  "His Consciousness (Walking)",
  "Anointed (II)",
  "Anointed",
  "Jesus my love",
  "PRAY",
  "JESUS IS THE KING",
  "Only One",
  "Spirit Man",
  "He Reigns",
  "Dripping Glory",
  "Oga Jesus",
  "God Advantage",
  "Life Is Spiritual (remix)",
  "Lambano",
  "Tender Love",
  "Life Is Spiritual (#L.I.S)",
  "Over Do",
]);

const response = await fetch(
  "https://itunes.apple.com/lookup?id=1420577491&entity=song&limit=200&country=ng",
);
const json = await response.json();
const tracks = (json.results || []).filter((item) => item.wrapperType === "track");

const seen = new Set();
const missing = tracks.filter((track) => {
  if (EXISTING.has(track.trackName)) return false;
  const key = `${track.trackName}|${track.collectionName}`;
  if (seen.has(key)) return false;
  seen.add(key);
  return true;
});

for (const track of missing.sort((a, b) => (b.releaseDate > a.releaseDate ? 1 : -1))) {
  console.log(
    JSON.stringify({
      title: track.trackName,
      artist: track.artistName,
      album: track.collectionName,
      date: track.releaseDate?.slice(0, 10),
      ms: track.trackTimeMillis,
      genre: track.primaryGenreName,
      preview: track.previewUrl,
      art: track.artworkUrl100,
      url: track.trackViewUrl,
      disc: track.discNumber,
      no: track.trackNumber,
    }),
  );
}
console.log(`missing: ${missing.length}`);
