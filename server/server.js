const express = require('express');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 3000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
const downloadRoute = require('./routes/download');

app.use(cors({
  origin: FRONTEND_URL,
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type'],
}));

app.use(express.json());

app.get('/', (req, res) => {
  res.send('Downloader API is running');
});

app.use('/api', downloadRoute);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});