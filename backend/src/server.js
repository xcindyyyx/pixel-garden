require('dotenv').config();
const path = require('path');
const express = require('express');
const { requireAuth } = require('./auth');

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is missing. Copy .env.example to .env and fill it in');
  process.exit(1);
}

const app = express();

app.use(express.json());
// The built React app. Run npm run build in frontend to make it
const frontendDist = path.join(__dirname, '..', '..', 'frontend', 'dist');
app.use(express.static(frontendDist));

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/me', requireAuth, require('./routes/me'));
app.use('/api/habits', requireAuth, require('./routes/habits'));
app.use('/api/garden', requireAuth, require('./routes/garden'));

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// Any other page gets the React app so its routes work on refresh
app.get('/{*splat}', (req, res) => {
  res.sendFile(path.join(frontendDist, 'index.html'), (err) => {
    if (err) res.status(404).send('Frontend not built. Run npm run build in the frontend folder');
  });
});

// Catches any error a route didn't handle
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});

const port = process.env.PORT || 3000;

if (require.main === module) {
  app.listen(port, () => console.log(`Pixel Garden running at http://localhost:${port}`));
}

module.exports = app;
