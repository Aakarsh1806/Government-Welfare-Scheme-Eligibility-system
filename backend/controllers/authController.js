import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';

const aadhaarRegex = /^\d{12}$/;

export const register = async (req, res) => {
  try {
    const {
      username,
      email,
      password,
      role = 'user',
      full_name,
      mobile_number,
      aadhaar_number,
      age,
      gender,
      monthly_income,
      state,
      district,
      category,
    } = req.body;

    if (!username || !email || !password || !aadhaar_number) {
      return res.status(400).json({
        success: false,
        message: 'username, email, password, and aadhaar_number are required.',
      });
    }

    if (!aadhaarRegex.test(String(aadhaar_number))) {
      return res.status(400).json({
        success: false,
        message: 'aadhaar_number must be exactly 12 digits.',
      });
    }

    const [existingRows] = await pool.query(
      'SELECT id FROM users WHERE email = ? OR username = ? OR aadhaar_number = ? LIMIT 1',
      [email, username, aadhaar_number],
    );

    if (existingRows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'User already exists with same email, username, or aadhaar_number.',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
      `INSERT INTO users (
        username, email, password, role, full_name, mobile_number, aadhaar_number,
        age, gender, monthly_income, state, district, category
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        username,
        email,
        hashedPassword,
        role,
        full_name || null,
        mobile_number || null,
        aadhaar_number,
        age ?? null,
        gender || null,
        monthly_income ?? null,
        state || null,
        district || null,
        category || null,
      ],
    );

    return res.status(201).json({
      success: true,
      message: 'User registered successfully.',
      userId: result.insertId,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error while registering user.',
      error: error.message,
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'email and password are required.',
      });
    }

    const [rows] = await pool.query(
      'SELECT id, email, password, role, username, full_name FROM users WHERE email = ? LIMIT 1',
      [email],
    );

    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const user = rows[0];
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET || 'vikaslink_super_secret_key',
      { expiresIn: '7d' },
    );

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        username: user.username,
        full_name: user.full_name,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error while logging in.',
      error: error.message,
    });
  }
};
