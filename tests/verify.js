const fs = require('fs');
const path = require('path');

const baseDir = path.resolve(__dirname, '..');
const htmlFiles = fs.readdirSync(baseDir).filter(f => f.endsWith('.html'));

console.log('HTML files found:', htmlFiles.length);

let errors = 0;

htmlFiles.forEach(file => {
  const content = fs.readFileSync(path.join(baseDir, file), 'utf8');

  // Check script tags
  const scriptRegex = /<script\s+src="([^"]+)"/g;
  let match;
  while ((match = scriptRegex.exec(content)) !== null) {
    const src = match[1];
    if (!src.startsWith('http')) {
      const target = path.join(baseDir, src);
      if (!fs.existsSync(target)) {
        console.error(`[ERROR] Missing script in ${file}: ${src}`);
        errors++;
      }
    }
  }

  // Check CSS links
  const cssRegex = /<link\s+[^>]*href="([^"]+)"/g;
  while ((match = cssRegex.exec(content)) !== null) {
    const href = match[1];
    if (!href.startsWith('http') && !href.startsWith('data:')) {
      const target = path.join(baseDir, href);
      if (!fs.existsSync(target)) {
        console.error(`[ERROR] Missing CSS/Link in ${file}: ${href}`);
        errors++;
      }
    }
  }

  // Check internal page links
  const linkRegex = /href="([a-zA-Z0-9_\-]+\.html)(\?[^"]*)?"/g;
  while ((match = linkRegex.exec(content)) !== null) {
    const targetFile = match[1];
    const target = path.join(baseDir, targetFile);
    if (!fs.existsSync(target)) {
      console.error(`[ERROR] Broken internal link in ${file}: ${targetFile}`);
      errors++;
    }
  }
});

if (errors === 0) {
  console.log('SUCCESS: All internal links, script tags, and stylesheets exist and are verified!');
} else {
  console.error(`Found ${errors} issues.`);
  process.exit(1);
}
