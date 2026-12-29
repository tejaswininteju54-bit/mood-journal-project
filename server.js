require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());
app.use(cors());

/* ==========================================
   1. DATABASE CONNECTION (MongoDB)
   ========================================== */
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/moodjournal';

mongoose.connect(MONGO_URI)
  .then(() => console.log('✅ MongoDB connected successfully!'))
  .catch((err) => console.log('❌ MongoDB connection failed:', err.message));


/* ==========================================
   2. DATABASE SCHEMAS (Mongoose Models)
   ========================================== */

// 👉 User Schema: For Login/Signup
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, trim: true },
  email:    { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
}, { timestamps: true });

const User = mongoose.model('User', userSchema);


// 👉 Diary Entry Schema: Stores entries, mood, and music recommendations
const entrySchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  title: { type: String, default: 'Untitled Entry' },
  content: { type: String, required: true },
  
  // Moods can be emotions or emoji combinations depending on frontend
  mood: { 
    type: String, 
    required: true 
  },
  
  // Storing the recommended music or quote
  musicRecommended: {
    trackName: String,
    url: String
  },
  
  dailyQuote: { type: String }
  
}, { timestamps: true }); // timestamps automatically adds createdAt and updatedAt

const Entry = mongoose.model('Entry', entrySchema);


/* ==========================================
   3. API ROUTES (Endpoints for Frontend)
   ========================================== */

// 🟢 A. Authentication Routes
// Signup
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    // Check if user exists
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ message: 'User already exists' });

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Save user
    user = new User({ username, email, password: hashedPassword });
    await user.save();

    res.status(201).json({ message: 'User registered successfully!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: 'Invalid credentials' });
        
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });
        
        // Generate Token
        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET || 'supersecretkey', { expiresIn: '7d' });
        
        res.json({ token, user: { id: user._id, username: user.username, email: user.email } });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// 🟢 B. Diary & Mood Routes
// Middleware to verify JWT token
const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization');
  if (!token) return res.status(401).json({ message: 'No token, authorization denied' });
  
  try {
      const decoded = jwt.verify(token.replace('Bearer ', ''), process.env.JWT_SECRET || 'supersecretkey');
      req.user = decoded;
      next();
  } catch (err) {
      res.status(401).json({ message: 'Token is not valid' });
  }
};

// Create a new diary entry
app.post('/api/entries', authMiddleware, async (req, res) => {
  try {
    const { title, content, mood, musicRecommended, dailyQuote } = req.body;
    
    const newEntry = new Entry({
      userId: req.user.userId,
      title,
      content,
      mood,
      musicRecommended,
      dailyQuote
    });

    const savedEntry = await newEntry.save();
    res.status(201).json(savedEntry);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get user history (All entries)
app.get('/api/entries', authMiddleware, async (req, res) => {
  try {
    const entries = await Entry.find({ userId: req.user.userId }).sort({ createdAt: -1 });
    res.json(entries);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 🟢 C. Analytics Route (Weekly/Monthly Mood tracking)
app.get('/api/analytics', authMiddleware, async (req, res) => {
  try {
    // Aggregation pipeline to count occurrences of each mood for the user
    const moodAnalytics = await Entry.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(req.user.userId) } },
      { $group: { _id: "$mood", count: { $sum: 1 } } }
    ]);

    // Format output
    const stats = moodAnalytics.reduce((acc, curr) => {
        acc[curr._id] = curr.count;
        return acc;
    }, {});

    res.json({ message: "Mood Analytics retrieved", data: stats });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


/* ==========================================
   4. START SERVER
   ========================================== */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
