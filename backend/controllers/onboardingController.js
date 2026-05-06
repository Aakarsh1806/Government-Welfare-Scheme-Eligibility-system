import pool from '../config/db.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const docNameMap = {
  aadhaarCard: 'Aadhaar Card',
  panCard: 'PAN Card',
  rationCard: 'Ration Card',
  incomeCertificate: 'Income Certificate',
  casteCertificate: 'Caste Certificate',
};

export const registerWithDocuments = async (req, res) => {
  const { account, profile, documents } = req.body;
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    const [existing] = await conn.query(
      'SELECT id FROM users WHERE email = ? LIMIT 1',
      [account.email],
    );

    let userId;

    if (existing.length > 0) {
      userId = existing[0].id;
      await conn.query(
        `UPDATE users SET full_name=?, mobile_number=?, age=?, gender=?,
         monthly_income=?, state=?, district=?, category=? WHERE id=?`,
        [
          account.username,
          profile.mobile,
          profile.age,
          profile.gender,
          profile.monthlyIncome,
          profile.state,
          profile.district,
          profile.category,
          userId,
        ],
      );
    } else {
      const hashed = await bcrypt.hash(account.password, 10);
      const [result] = await conn.query(
        `INSERT INTO users (username, email, password, role, full_name,
         mobile_number, aadhaar_number, age, gender, monthly_income,
         state, district, category)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        [
          account.username,
          account.email,
          hashed,
          account.role || 'citizen',
          account.username,
          profile.mobile,
          profile.aadhaar,
          profile.age,
          profile.gender,
          profile.monthlyIncome,
          profile.state,
          profile.district,
          profile.category,
        ],
      );
      userId = result.insertId;
    }

    for (const [key, isAvailable] of Object.entries(documents || {})) {
      const docName = docNameMap[key];
      if (!docName) {
        continue;
      }

      await conn.query(
        `INSERT INTO user_documents (user_id, document_name, is_available)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE is_available = VALUES(is_available)`,
        [userId, docName, isAvailable ? 1 : 0],
      );
    }

    await conn.commit();
    const token = jwt.sign(
      { id: userId },
      process.env.JWT_SECRET || 'vikaslink_super_secret_key',
      { expiresIn: '7d' }
    );

    return res.status(200).json({
      success: true,
      message: 'Onboarding complete.',
      token,
      userId,
    });
  } catch (err) {
    await conn.rollback();
    return res.status(500).json({ success: false, message: err.message });
  } finally {
    conn.release();
  }
};
