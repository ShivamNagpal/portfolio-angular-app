#!/usr/bin/env node
/**
 * Regenerates the icon files from the logo, src/assets/brand/logo.svg: an S
 * in two halves, gray-900 over sky-600, drawn on a 100 × 100 grid.
 *
 * Output:
 *   src/assets/brand/logo-white.svg        the logo for dark backgrounds (the nav bar)
 *   src/assets/brand/favicon.svg           the logo on a gray-900 rounded tile
 *   src/assets/brand/apple-touch-icon.png  180×180, the tile without rounding (iOS rounds it)
 *   src/favicon.ico                        16×16 and 32×32, the tile
 *
 * Renders with headless Chrome (set CHROME_BIN, or it uses the default macOS
 * path) and scales the .ico sizes with macOS's `sips`. Run by hand after
 * changing the logo: `npm run build-brand`. It is not part of `npm run build`,
 * and CI doesn't need it: the outputs are committed.
 */

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "..");
const BRAND_DIR = path.join(ROOT, "src/assets/brand");
const LOGO_SVG = path.join(BRAND_DIR, "logo.svg");
const CHROME =
  process.env.CHROME_BIN ||
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const GRAY_900 = "#111827"; // the logo's top half, and the site's nav colour
const SKY_600 = "#0284C7"; // the logo's bottom half on light backgrounds
const SKY_400 = "#38BDF8"; // the bottom half on dark backgrounds
const WHITE = "#FFFFFF";
// The logo's share of the tile's side, as approved in review.
const TILE_SCALE = 0.58;

const work = fs.mkdtempSync(path.join(os.tmpdir(), "portfolio-brand-"));

/**
 * The logo with its colours swapped for use on a dark background. Comments are
 * dropped, since the source's describe the light colours.
 */
function onDark(svg) {
  for (const colour of [GRAY_900, SKY_600]) {
    if (!svg.includes(`fill="${colour}"`)) {
      throw new Error(`logo.svg no longer uses ${colour}; update build-brand`);
    }
  }
  return svg
    .replace(/\s*<!--[\s\S]*?-->/g, "")
    .replaceAll(`fill="${GRAY_900}"`, `fill="${WHITE}"`)
    .replaceAll(`fill="${SKY_600}"`, `fill="${SKY_400}"`);
}

/** The logo's shapes, without the <svg>, <title> and comments around them. */
function shapes(svg) {
  return [...svg.matchAll(/<path [^>]*\/>/g)].map((m) => m[0]).join("");
}

/** The dark logo on a gray-900 tile: the favicon, readable on light and dark tabs. */
function tile(svg, { rounded }) {
  const offset = +(50 - 50 * TILE_SCALE).toFixed(2);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <title>Shivam Nagpal</title>
  <rect width="100" height="100"${rounded ? ' rx="22"' : ""} fill="${GRAY_900}"/>
  <g transform="translate(${offset} ${offset}) scale(${TILE_SCALE})">${shapes(onDark(svg))}</g>
</svg>
`;
}

/** Screenshots an SVG at exactly size × size pixels, on a transparent page. */
function render(name, svg, size) {
  const htmlFile = path.join(work, `${name}.html`);
  const pngFile = path.join(work, `${name}.png`);
  const src = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
  fs.writeFileSync(
    htmlFile,
    `<!doctype html><html><body style="margin:0;background:transparent"><img src="${src}" width="${size}" height="${size}" style="display:block"></body></html>`,
    "utf8",
  );
  console.log(`  rendering ${name} (${size}×${size})`);
  execFileSync(
    CHROME,
    [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      "--force-device-scale-factor=1",
      `--user-data-dir=${path.join(work, "profile")}`,
      `--window-size=${size},${size}`,
      "--default-background-color=00000000",
      `--screenshot=${pngFile}`,
      `file://${htmlFile}`,
    ],
    { stdio: "ignore" },
  );
  return fs.readFileSync(pngFile);
}

/** Packs PNG images into a .ico file (PNG-in-ICO, supported by every browser). */
function toIco(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(images.length, 4);
  const entries = [];
  let offset = 6 + 16 * images.length;
  for (const { size, png } of images) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0); // width
    entry.writeUInt8(size >= 256 ? 0 : size, 1); // height
    entry.writeUInt8(0, 2); // palette colours
    entry.writeUInt8(0, 3); // reserved
    entry.writeUInt16LE(1, 4); // colour planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(png.length, 8);
    entry.writeUInt32LE(offset, 12);
    entries.push(entry);
    offset += png.length;
  }
  return Buffer.concat([header, ...entries, ...images.map((i) => i.png)]);
}

function main() {
  if (!fs.existsSync(CHROME)) {
    throw new Error(`Chrome not found at ${CHROME}; set CHROME_BIN`);
  }
  const logo = fs.readFileSync(LOGO_SVG, "utf8");
  const favicon = tile(logo, { rounded: true });

  fs.writeFileSync(path.join(BRAND_DIR, "logo-white.svg"), onDark(logo));
  fs.writeFileSync(path.join(BRAND_DIR, "favicon.svg"), favicon);
  fs.writeFileSync(
    path.join(BRAND_DIR, "apple-touch-icon.png"),
    render("apple-touch-icon", tile(logo, { rounded: false }), 180),
  );

  // Chrome stalls on windows this small, so a 512px render is scaled down
  // with macOS's built-in sips instead.
  const tilePng = path.join(work, "favicon-512.png");
  fs.writeFileSync(tilePng, render("favicon", favicon, 512));
  const ico = toIco(
    [16, 32].map((size) => {
      const out = path.join(work, `favicon-${size}.png`);
      execFileSync(
        "sips",
        ["-z", `${size}`, `${size}`, tilePng, "--out", out],
        {
          stdio: "ignore",
        },
      );
      return { size, png: fs.readFileSync(out) };
    }),
  );
  fs.writeFileSync(path.join(ROOT, "src/favicon.ico"), ico);

  fs.rmSync(work, { recursive: true, force: true });
  console.log("✓ icon files written from logo.svg");
}

try {
  main();
} catch (err) {
  console.error(`✘ ${err.message}`);
  process.exit(1);
}
