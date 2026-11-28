// Regenerates every app icon from scripts/icon.svg.  Run: node scripts/generate-icons.mjs
import { readFile, writeFile, mkdir } from "node:fs/promises";
import sharp from "sharp";

const root = new URL("../", import.meta.url);
const svg = await readFile(new URL("scripts/icon.svg", root));
await mkdir(new URL("public/icons/", root), { recursive: true });

/** Rounded-corner mask so "any" icons look like an app tile on desktop / in the tab bar. */
const roundMask = (size) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${Math.round(size * 0.22)}"/></svg>`,
  );

async function png(size, out, { rounded }) {
  let img = sharp(svg, { density: 384 }).resize(size, size);
  if (rounded) img = img.composite([{ input: roundMask(size), blend: "dest-in" }]);
  await writeFile(new URL(out, root), await img.png().toBuffer());
  console.log("wrote", out);
}

await png(192, "public/icons/icon-192.png", { rounded: true });
await png(512, "public/icons/icon-512.png", { rounded: true });
// Maskable + Apple icons stay full-bleed: the OS applies its own shape.
await png(512, "public/icons/maskable-512.png", { rounded: false });
await png(180, "src/app/apple-icon.png", { rounded: false });
await png(64, "src/app/icon.png", { rounded: true });

// Vector favicon for modern browsers (rounded tile).
const roundedSvg = svg
  .toString()
  .replace("<defs>", '<clipPath id="r"><rect width="512" height="512" rx="112"/></clipPath><defs>')
  .replace(/(<svg[^>]*>)/, '$1<g clip-path="url(#r)">')
  .replace("</svg>", "</g></svg>");
await writeFile(new URL("src/app/icon.svg", root), roundedSvg);
console.log("wrote src/app/icon.svg");
