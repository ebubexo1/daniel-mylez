import { mkdir, writeFile } from "node:fs/promises";

const covers = {
  extraordinary:
    "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/47/4e/46/474e46e3-4cfe-ce14-d04b-8d44c8763e8b/5061135020061_cover.jpg/1200x1200bb.jpg",
  favour:
    "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/36/b6/f4/36b6f485-86d1-a2b3-2e55-c14f3016bec9/881453434068_cover.jpg/1200x1200bb.jpg",
  "grateful-for":
    "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/7e/b7/6b/7eb76b1f-6289-4721-5b7b-a771c2571bf8/824296459904_cover.jpg/1200x1200bb.jpg",
  "thank-you":
    "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/3c/b6/1b/3cb61b99-a04b-8467-ef83-d2a844ec6a19/199502699192_cover.jpg/1200x1200bb.jpg",
  "his-consciousness":
    "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/f7/c8/b8/f7c8b821-ebce-c7bd-ef7a-698cfa0c2e19/199502699109_cover.jpg/1200x1200bb.jpg",
  "anointed-ii":
    "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/4a/22/45/4a224594-4ee0-f9f6-ffcc-9d4f11a18bd1/199257502785_cover.jpg/1200x1200bb.jpg",
  anointed:
    "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/18/ec/09/18ec09a5-ef82-01d3-1d3d-2de54fd5b862/199257502242_cover.jpg/1200x1200bb.jpg",
  "jesus-my-love":
    "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/84/da/a0/84daa086-20e2-1d5a-804c-e44dadf14bc3/199257651780_cover.jpg/1200x1200bb.jpg",
  pray:
    "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/7e/80/32/7e803276-b433-a81d-aa7f-c9dbbe4100e0/199257343319_cover.jpg/1200x1200bb.jpg",
  "jesus-is-the-king":
    "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/d3/50/e0/d350e015-e7ea-7938-6e6a-5c93585256a2/199257343562_cover.jpg/1200x1200bb.jpg",
  "only-one":
    "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/b9/0d/7b/b90d7b01-b541-a399-b43d-ab98d0536a2f/198937276749_cover.jpg/1200x1200bb.jpg",
  "spirit-man":
    "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/16/83/45/1683458a-8e8c-9d73-96e7-f23d31ec6fbd/198622994859_cover.jpg/1200x1200bb.jpg",
  "he-reigns":
    "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/0f/f2/20/0ff220a4-3c41-9379-f8ec-6e373f581f54/198622795883_cover.jpg/1200x1200bb.jpg",
  "dripping-glory":
    "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/35/1e/73/351e73f5-085a-95d1-b118-63d6d82f214d/197077564129_cover.jpg/1200x1200bb.jpg",
  "oga-jesus":
    "https://is1-ssl.mzstatic.com/image/thumb/Music122/v4/72/87/2d/72872d7c-8e96-097e-2f7c-07dd93ce5b5f/757572919581.jpg/1200x1200bb.jpg",
  "d-in-h":
    "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/84/be/84/84be84d9-35b6-8aa2-2611-fec818b5aae7/194838361508_cover.jpg/1200x1200bb.jpg",
  lambano:
    "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/5e/9a/d4/5e9ad4ff-9566-2a2e-5403-3d2b307b8170/194271694263_cover.jpg/1200x1200bb.jpg",
  "tender-love":
    "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/90/42/8c/90428c1b-d5e9-08a7-9cc6-22fbf164f4b6/193666104271_cover.jpg/1200x1200bb.jpg",
  "life-is-spiritual":
    "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/55/93/08/55930828-1f3d-b112-bc55-774f31d9bf47/192914680352_cover.jpg/1200x1200bb.jpg",
};

await mkdir("public/covers", { recursive: true });

for (const [name, url] of Object.entries(covers)) {
  const response = await fetch(url);
  if (!response.ok) {
    console.error(`✗ ${name}: ${response.status}`);
    continue;
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  await writeFile(`public/covers/${name}.jpg`, buffer);
  console.log(`✓ ${name}.jpg (${Math.round(buffer.length / 1024)}kb)`);
}
