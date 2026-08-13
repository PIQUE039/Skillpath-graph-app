const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { verifyConnectivity } = require('./db');
const skillsRouter = require('./routes/skills');
const rolesRouter = require('./routes/roles');

const app = express();

app.use(cors({ origin: process.env.FRONTEND_ORIGIN || '*' }));
app.use(express.json());

app.get('/api/health', async (req, res) => {
  const status = await verifyConnectivity();
  res.status(status.ok ? 200 : 503).json(status);
});

app.use('/api', skillsRouter);
app.use('/api', rolesRouter);

app.use((err, req, res, next) => {
  console.error(err);
  const isConnectivity = /ServiceUnavailable|connect|timeout/i.test(err.message || '');
  res.status(isConnectivity ? 503 : 500).json({
    error: isConnectivity
      ? 'Could not reach the database. Please try again shortly.'
      : 'Something went wrong processing that request.'
  });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`SkillPath API listening on port ${PORT}`);
});
