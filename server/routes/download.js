const express = require('express');
const router = express.Router();
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const { randomUUID } = require('crypto');

router.post('/download', (req, res) => {
  const { url, format, quality, filenameTemplate } = req.body;

  if (!url) {
    return res.status(400).json({ error: 'URL is required' });
  }

  const jobId = randomUUID();
  const outputDir = path.join(__dirname, '..', 'temp');

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const outputTemplate = path.join(outputDir, `${jobId}.%(ext)s`);

  const args = [
    path.join(__dirname, '..', 'scripts', 'downloader.py'),
    url,
    format || 'mp4',
    quality || 'best',
    outputTemplate,
    filenameTemplate || ''
  ];

  const py = spawn('python3', args, {
    timeout: 600000,
    maxBuffer: 50 * 1024 * 1024
  });

  let stderrData = '';

  py.stderr.on('data', (data) => {
    stderrData += data.toString();
  });

  py.on('close', (code) => {
    if (code !== 0) {
      console.error(stderrData || `Python exited with code ${code}`);
      const errorMsg = stderrData.includes('ERROR') ? stderrData.split('\n').find(l => l.includes('ERROR')) : 'Conversion failed';
      return res.status(500).json({ error: errorMsg || 'Conversion failed' });
    }

    const files = fs.readdirSync(outputDir).filter(f => f.startsWith(jobId));

    let filePath, filename;
    if (files.length > 0) {
      filePath = path.join(outputDir, files[0]);
      filename = files[0];
    } else {
      const allFiles = fs.readdirSync(outputDir).filter(f => !f.endsWith('.part'));
      if (allFiles.length === 0) {
        return res.status(500).json({ error: 'Output file not found' });
      }
      const newest = allFiles.sort((a, b) => {
        const statA = fs.statSync(path.join(outputDir, a));
        const statB = fs.statSync(path.join(outputDir, b));
        return statB.mtime - statA.mtime;
      })[0];
      filePath = path.join(outputDir, newest);
      filename = newest;
    }

    res.download(filePath, filename, (err) => {
      if (err) console.error('Send error', err);
      fs.unlink(filePath, (unlinkErr) => {
        if (unlinkErr) console.error(unlinkErr);
      });
    });
  });

  py.on('error', (err) => {
    console.error('Spawn error:', err);
    res.status(500).json({ error: 'Failed to start download process' });
  });
});

module.exports = router;
