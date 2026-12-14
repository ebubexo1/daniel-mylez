import { parseFile } from "music-metadata";
import { readdir } from "node:fs/promises";
import path from "node:path";

const dir = "C:/Users/Peter/Downloads";
const wanted = [/THE VICTORY/i, /Spirit-Man/i, /Oga_Jesus/i];
const files = (await readdir(dir)).filter(
  (name) => name.endsWith(".mp3") && wanted.some((pattern) => pattern.test(name)),
);

for (const file of files) {
  const meta = await parseFile(path.join(dir, file), { duration: true });
  const { common, format } = meta;
  console.log(
    JSON.stringify({
      file,
      title: common.title,
      artist: common.artist,
      album: common.album,
      year: common.year,
      codec: format.codec,
      bitrateKbps: Math.round((format.bitrate ?? 0) / 1000),
      sampleRate: format.sampleRate,
      channels: format.numberOfChannels,
      durationSec: Math.round(format.duration ?? 0),
      durationMs: Math.round((format.duration ?? 0) * 1000),
    }),
  );
}
