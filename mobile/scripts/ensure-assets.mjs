/**
 * Creates minimal placeholder PNGs if assets/ is missing (required by Expo).
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const assetsDir = path.join(__dirname, '..', 'assets');

// 1x1 PNG (#F43F5E)
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z5BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);

const files = ['icon.png', 'splash.png', 'adaptive-icon.png'];

if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
}

let created = 0;
for (const file of files) {
  const dest = path.join(assetsDir, file);
  if (!fs.existsSync(dest)) {
    fs.writeFileSync(dest, PNG);
    created++;
  }
}

if (created > 0) {
  console.log(`[ensure-assets] Created ${created} placeholder image(s) in mobile/assets/`);
}
