const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Serve uploads and extracted invites folders statically
app.use('/uploads', express.static(path.join(__dirname, '../frontend/public/uploads')));
app.use('/invites', express.static(path.join(__dirname, '../frontend/public/invites')));

// Routes
const authRoutes = require('./routes/auth');
const templateRoutes = require('./routes/templates');
const inviteRoutes = require('./routes/invites');

app.use('/api/auth', authRoutes);
app.use('/api/templates', templateRoutes);
app.use('/api/invites', inviteRoutes);

app.get('/', (req, res) => {
  res.send('Celebria API is running');
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
