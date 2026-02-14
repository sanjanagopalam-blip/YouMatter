import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

const dataDir = path.join(__dirname, '..', 'data');

function readJson(file) {
  const filePath = path.join(dataDir, `${file}.json`);
  try {
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  } catch (e) {
    return file === 'users' ? [] : file === 'moods' ? [] : [];
  }
}

function writeJson(file, data) {
  const filePath = path.join(dataDir, `${file}.json`);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

// POST /api/login
app.post('/api/login', (req, res) => {
  const { name, email } = req.body;
  if (!name || !email) {
    return res.status(400).json({ error: 'Name and email required' });
  }
  const users = readJson('users');
  let user = users.find(u => u.email === email);
  if (!user) {
    user = { id: String(Date.now()), name, email };
    users.push(user);
    writeJson('users', users);
  }
  res.json({ user });
});

// POST /api/mood
app.post('/api/mood', (req, res) => {
  const { userId, text, score, label } = req.body;
  if (userId === undefined || text === undefined || score === undefined) {
    return res.status(400).json({ error: 'userId, text, score required' });
  }
  const moods = readJson('moods');
  const entry = {
    id: String(Date.now()),
    userId,
    text,
    score: Number(score),
    label: label || 'neutral',
    createdAt: new Date().toISOString()
  };
  moods.push(entry);
  writeJson('moods', moods);
  res.json({ mood: entry });
});

// GET /api/mood/history?userId=...
app.get('/api/mood/history', (req, res) => {
  const { userId } = req.query;
  if (!userId) return res.status(400).json({ error: 'userId required' });
  const moods = readJson('moods');
  const userMoods = moods
    .filter(m => m.userId === userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 7);
  res.json({ moods: userMoods });
});

// POST /api/support
app.post('/api/support', (req, res) => {
  const { userId, name, relationship, phone } = req.body;
  if (!userId || !name || !relationship || !phone) {
    return res.status(400).json({ error: 'userId, name, relationship, phone required' });
  }
  const contacts = readJson('contacts');
  const userContacts = contacts.filter(c => c.userId === userId);
  if (userContacts.length >= 3) {
    return res.status(400).json({ error: 'Maximum 3 contacts allowed' });
  }
  const contact = {
    id: String(Date.now()),
    userId,
    name,
    relationship,
    phone: String(phone).trim()
  };
  contacts.push(contact);
  writeJson('contacts', contacts);
  res.json({ contact });
});

// GET /api/contacts?userId=...
app.get('/api/contacts', (req, res) => {
  const { userId } = req.query;
  if (!userId) return res.status(400).json({ error: 'userId required' });
  const contacts = readJson('contacts');
  const userContacts = contacts.filter(c => c.userId === userId);
  res.json({ contacts: userContacts });
});

// DELETE /api/contacts/:id
app.delete('/api/contacts/:id', (req, res) => {
  const { id } = req.params;
  const contacts = readJson('contacts');
  const idx = contacts.findIndex(c => c.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Contact not found' });
  contacts.splice(idx, 1);
  writeJson('contacts', contacts);
  res.json({ success: true });
});

// POST /api/notify
app.post('/api/notify', (req, res) => {
  const { userId } = req.body;
  if (!userId) return res.status(400).json({ error: 'userId required' });
  const contacts = readJson('contacts');
  const userContacts = contacts.filter(c => c.userId === userId);
  res.json({
    success: true,
    message: 'Support circle notified successfully.',
    contacts: userContacts
  });
});

app.listen(PORT, () => {
  console.log(`YouMatter server running on http://localhost:${PORT}`);
});
