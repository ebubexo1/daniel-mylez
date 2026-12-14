import { mkdir, writeFile } from "node:fs/promises";

// 1200×1200 artwork for the releases that were missing from the catalogue.
const covers = {
  "favour-open-verse":
    "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/cb/13/70/cb137081-f5e1-c533-19a6-2a7054f399ac/708208000210_cover.jpg/1200x1200bb.jpg",
  "faith-heroes":
    "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/f4/0d/7c/f40d7cd2-2797-ccc1-54c5-7f1cff65f9fa/198622884808_cover.jpg/1200x1200bb.jpg",
  "chini-baby":
    "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/73/7e/9c/737e9c18-2d65-9171-a746-0c6ecf0a4feb/198622267502_cover.jpg/1200x1200bb.jpg",
  love: "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/bb/44/a3/bb44a342-6414-fb24-68db-fea46fe5082c/198342094341_cover.jpg/1200x1200bb.jpg",
  "im-prolific":
    "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/3c/8b/95/3c8b9544-227b-aaf2-3e50-2d561c12ce7b/198342094303_cover.jpg/1200x1200bb.jpg",
  "count-on-me":
    "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/32/38/78/32387831-f552-1a91-f53e-f9f2f53a47cd/198342043301_cover.jpg/1200x1200bb.jpg",
  forever:
    "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/e1/c0/4a/e1c04a35-e887-e875-3601-8124fc8df759/197999433046_cover.jpg/1200x1200bb.jpg",
  "mercy-all-my-days":
    "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/47/1c/37/471c372c-4306-71d2-0e80-6a5245b4589b/197999123985_cover.jpg/1200x1200bb.jpg",
  "love-so-divine":
    "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/84/b9/a9/84b9a95a-9f05-dd6b-f956-805311298cac/197368335254_cover.jpg/1200x1200bb.jpg",
  "dripping-glory-open-verse":
    "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/de/ff/fa/defffa12-3404-fe37-3409-5126f2c7447d/197368251875_cover.jpg/1200x1200bb.jpg",
  "dripping-glory-remix":
    "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/0e/c7/67/0ec767e2-f353-cb52-c002-11f68d3ae03c/197077989359_cover.jpg/1200x1200bb.jpg",
};

await mkdir("public/covers", { recursive: true });

for (const [name, url] of Object.entries(covers)) {
  const response = await fetch(url);
  if (!response.ok) {
    console.error(`x ${name}: ${response.status}`);
    continue;
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  await writeFile(`public/covers/${name}.jpg`, buffer);
  console.log(`ok ${name}.jpg (${Math.round(buffer.length / 1024)}kb)`);
}
