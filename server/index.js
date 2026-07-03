const express = require('express');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const mammoth = require('mammoth');
const WordExtractor = require('word-extractor');

const app = express();
const PORT = process.env.PORT || 5000;

// Root directory to browse — change this to point at your files
const FILES_ROOT = process.env.FILES_ROOT || path.join(__dirname, '../sample-files');

app.use(cors());
app.use(express.json());

// Serve static frontend in production
app.use(express.static(path.join(__dirname, '../public')));

// Resolve and validate a path stays inside FILES_ROOT
function safePath(rel) {
  const resolved = path.resolve(FILES_ROOT, rel || '');
  if (!resolved.startsWith(path.resolve(FILES_ROOT))) {
    return null; // path traversal attempt
  }
  return resolved;
}

function getFileType(ext) {
  const e = ext.toLowerCase();
  if (['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.svg'].includes(e)) return 'image';
  if (['.mp4', '.webm', '.ogg', '.mov', '.avi', '.mkv'].includes(e)) return 'video';
  if (e === '.pdf') return 'pdf';
  if (['.txt', '.md', '.json', '.js', '.ts', '.css', '.html', '.xml', '.csv', '.log', '.py', '.sh', '.yml', '.yaml'].includes(e)) return 'text';
  if (['.doc', '.docx'].includes(e)) return 'doc';
  return 'unknown';
}

// List directory contents
app.get('/api/files', (req, res) => {
  const rel = req.query.path || '';
  const abs = safePath(rel);

  if (!abs) return res.status(403).json({ error: 'Access denied' });
  if (!fs.existsSync(abs)) return res.status(404).json({ error: 'Path not found' });

  const stat = fs.statSync(abs);
  if (!stat.isDirectory()) return res.status(400).json({ error: 'Not a directory' });

  try {
    const entries = fs.readdirSync(abs).map(name => {
      const fullPath = path.join(abs, name);
      const s = fs.statSync(fullPath);
      const ext = path.extname(name);
      return {
        name,
        path: path.join(rel, name).replace(/\\/g, '/'),
        isDirectory: s.isDirectory(),
        size: s.size,
        modified: s.mtime,
        ext: ext.toLowerCase(),
        type: s.isDirectory() ? 'folder' : getFileType(ext)
      };
    });

    // Folders first, then files alphabetically
    entries.sort((a, b) => {
      if (a.isDirectory && !b.isDirectory) return -1;
      if (!a.isDirectory && b.isDirectory) return 1;
      return a.name.localeCompare(b.name);
    });

    res.json({ path: rel, entries });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Serve raw file (images, video, pdf, text)
app.get('/files/*', (req, res) => {
  const rel = req.params[0];
  const abs = safePath(rel);
  if (!abs || !fs.existsSync(abs)) return res.status(404).send('Not found');
  res.sendFile(abs);
});

// Convert .docx to HTML, or extract .doc as plain text
app.get('/api/docx', (req, res) => {
  const rel = req.query.path || '';
  const abs = safePath(rel);
  if (!abs || !fs.existsSync(abs)) return res.status(404).json({ error: 'Not found' });

  const ext = path.extname(abs).toLowerCase();

  if (ext === '.docx') {
    mammoth.convertToHtml({ path: abs })
      .then(result => res.json({ html: result.value, type: 'html' }))
      .catch(err => res.status(500).json({ error: err.message }));
  } else if (ext === '.doc') {
    const extractor = new WordExtractor();
    extractor.extract(abs)
      .then(doc => {
        const text = doc.getBody();
        const html = '<pre style="white-space:pre-wrap;word-break:break-word">' +
          text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') +
          '</pre>';
        res.json({ html, type: 'text' });
      })
      .catch(err => res.status(500).json({ error: err.message }));
  } else {
    res.status(400).json({ error: 'Unsupported file type: ' + ext });
  }
});

// Fallback for SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Create sample-files folder if not present
if (!fs.existsSync(FILES_ROOT)) {
  fs.mkdirSync(FILES_ROOT, { recursive: true });
  fs.writeFileSync(path.join(FILES_ROOT, 'readme.txt'), 'Welcome to File Browser!\n\nPut your files here.');
}

app.listen(PORT, () => {
  console.log(`File Browser server running on http://localhost:${PORT}`);
  console.log(`Browsing: ${FILES_ROOT}`);
});
