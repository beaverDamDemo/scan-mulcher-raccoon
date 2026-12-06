#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Get current date and time
const now = new Date();
const isoString = now.toISOString();

// Format for 24-hour display (HH:MM:SS UTC)
const hours = String(now.getUTCHours()).padStart(2, '0');
const minutes = String(now.getUTCMinutes()).padStart(2, '0');
const seconds = String(now.getUTCSeconds()).padStart(2, '0');
const timeString24h = `${hours}:${minutes}:${seconds}`;

// Create the build info file
const buildInfoPath = path.join(__dirname, '..', 'src', 'app', 'build-info.ts');

const content = `// This file is auto-generated during build
export const BUILD_INFO = {
  timestamp: '${timeString24h}',
  date: '${isoString}',
};
`;

fs.writeFileSync(buildInfoPath, content, 'utf-8');
console.log(`✓ Build info updated: ${isoString} (${timeString24h} UTC)`);
