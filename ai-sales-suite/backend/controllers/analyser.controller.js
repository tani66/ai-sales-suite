const multer = require('multer');
const fs = require('fs');
const path = require('path');
const { extractBudget, extractTimeline, extractFeatures, calculateMatch, extractFromBuffer } = require('../utils/extract');

const upload = multer({
  storage: multer.diskStorage({
    destination: path.join(__dirname, '..', 'uploads'),
    filename: (_req, file, cb) => cb(null, Date.now() + '-' + file.originalname.replace(/\s+/g, '_'))
  }),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (_req, file, cb) => {
    const ok = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg', 'text/plain'].includes(file.mimetype);
    cb(ok ? null : new Error('Unsupported file type'), ok);
  }
});

exports.upload = upload.single('file');

exports.analyse = async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

  const filePath = req.file.path;
  const buffer = fs.readFileSync(filePath);

  let text = '';
  try {
    text = await extractFromBuffer(buffer, req.file.mimetype);
  } catch (err) {
    text = '';
  }

  // For images we have no OCR; fall back to filename + any provided "context" body field
  const supplemental = (req.body && req.body.context) ? req.body.context : '';
  const fullText = `${text}\n${supplemental}\n${req.file.originalname}`;

  const budget = extractBudget(fullText);
  const timeline = extractTimeline(fullText);
  const features = extractFeatures(fullText);
  const match = calculateMatch(features, (req.user && req.user.expertise) || []);

  // Cleanup file (we don't need to keep it)
  try { fs.unlinkSync(filePath); } catch (_e) {}

  res.json({
    file: { name: req.file.originalname, size: req.file.size, type: req.file.mimetype },
    extracted: {
      budget_estimate: budget,
      timeline,
      features
    },
    match_percentage: match,
    expertise: (req.user && req.user.expertise) || [],
    raw_preview: text.slice(0, 600)
  });
};
