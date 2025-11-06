// Patch for spfx-fast-serve-helpers/lib/common/helpers.js
const fs = require('fs');
const path = require('path');

const helperPath = path.join(__dirname, 'node_modules', 'spfx-fast-serve-helpers', 'lib', 'common', 'helpers.js');
let content = fs.readFileSync(helperPath, 'utf8');

// Add null check before the for...of loop
content = content.replace(
  'for (const manifest of manifests) {',
  'if (!Array.isArray(manifests)) { console.warn("[fast-serve] No manifests found or manifests is not an array"); manifests = []; }\nfor (const manifest of manifests) {'
);

fs.writeFileSync(helperPath, content, 'utf8');
console.log('Successfully patched spfx-fast-serve-helpers');