// Authentication controller - Using SQLite database
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Connect to SQLite database - use the correct path to the database
// From backend/scr/controllers/ go up 2 levels to reach backend/ where surefix.db is located
const dbPath = path.join(__dirname, '../../surefix.db');
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

export const register = async (req, res) => {
  try {
    const { name, email, password, phone, role } = req.body;
    
    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Name, email, and password are required' 
      });
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid email format' 
      });
    }
    
    // Check if email already exists
    const existingUser = db.prepare('SELECT id, email FROM users WHERE LOWER(email) = LOWER(?)').get(email);
    if (existingUser) {
      return res.status(409).json({ 
        success: false, 
        message: 'Email already registered' 
      });
    }
    
    // Validate and normalize role
    let validRole = 'customer';
    if (role) {
      const roleLower = role.toLowerCase();
      if (roleLower === 'shop' || roleLower === 'customer') {
        validRole = roleLower;
      }
    }
    
    // Hash password
    const hashedPassword = bcrypt.hashSync(password, 10);
    
    // Generate unique username from email prefix
    let username = email.split('@')[0];
    let attempts = 0;
    const maxAttempts = 100;

    // Check if username already exists and generate unique one if needed
    while (db.prepare('SELECT id FROM users WHERE username = ?').get(username) && attempts < maxAttempts) {
      const randomNum = Math.floor(Math.random() * 100000);
      username = `${email.split('@')[0]}${randomNum}`;
      attempts++;
    }
    
    // Generate unique ID
    const userId = uuidv4();
    
    // Insert new user with correct column names for SQLite schema
    db.prepare(`
      INSERT INTO users (id, username, email, password, fullName, phone, role, isVerified)
      VALUES (?, ?, ?, ?, ?, ?, ?, 0)
    `).run(userId, username, email, hashedPassword, name, phone || null, validRole);
    
    // Get the inserted user
    const user = db.prepare('SELECT id, username, email, fullName, phone, role, isVerified, createdAt FROM users WHERE id = ?').get(userId);
    
    // Generate token
    const token = jwt.sign({ userId: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
    
    res.status(201).json({ 
      success: true, 
      message: 'User registered successfully. Please check your email to verify your account.', 
      token, 
      user: {
        id: user.id,
        username: user.username,
        name: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Registration failed. Please try again.' 
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email and password are required' 
      });
    }
    
    // Query with correct column name 'password' instead of 'password_hash'
    const user = db.prepare('SELECT * FROM users WHERE LOWER(email) = LOWER(?)').get(email);
    
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    
    // Compare password using bcrypt - use 'password' column
    const isPasswordValid = bcrypt.compareSync(password, user.password);
    
    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    
    // Check if email is verified - temporarily disabled for testing
    // if (!user.isVerified) {
    //   return res.status(403).json({ 
    //     success: false, 
    //     message: 'Please verify your email first. Check your email for the verification link.' 
    //   });
    // }
    
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
    
    res.status(200).json({ 
      success: true, 
      message: 'Login successful', 
      token, 
      user: {
        id: user.id,
        username: user.username,
        name: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      success: false, 
      message: error.message || 'Login failed. Please try again.' 
    });
  }
};

export const logout = async (req, res) => {
  res.status(200).json({ success: true, message: 'Logout successful' });
};

export const me = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ success: false, message: 'No token provided' });
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const user = db.prepare('SELECT id, username, email, fullName, phone, role, createdAt FROM users WHERE id = ?').get(decoded.id || decoded.userId);
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    res.status(200).json({ 
      success: true, 
      user: {
        id: user.id,
        username: user.username,
        name: user.fullName,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    });
  } catch (error) {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
};
