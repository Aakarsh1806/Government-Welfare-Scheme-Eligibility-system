import pool from '../config/db.js';

const documentNameToKey = {
  'Aadhaar Card': 'aadhaarCard',
  'PAN Card': 'panCard',
  'Ration Card': 'rationCard',
  'Income Certificate': 'incomeCertificate',
  'Caste Certificate': 'casteCertificate',
};

export const getProfile = async (req, res) => {
  try {
    const userId = req.user?.id;

    const [userRows] = await pool.query(
      `SELECT id, username, email, role, full_name, mobile_number, aadhaar_number, age, gender, monthly_income, state, district, category
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [userId],
    );

    if (userRows.length === 0) {
      return res.status(404).json({ success: false, message: 'User profile not found.' });
    }

    const [documentRows] = await pool.query(
      `SELECT document_name, is_available
       FROM user_documents
       WHERE user_id = ?
       ORDER BY document_name`,
      [userId],
    );

    const documentStatus = documentRows.reduce((accumulator, document) => {
      const key = documentNameToKey[document.document_name] || document.document_name;
      accumulator[key] = Boolean(document.is_available);
      return accumulator;
    }, {});

    const user = userRows[0];

    return res.status(200).json({
      success: true,
      profile: {
        id: user.id,
        username: user.username,
        name: user.full_name,
        email: user.email,
        mobile: user.mobile_number,
        aadhaar: user.aadhaar_number,
        age: user.age,
        gender: user.gender,
        monthlyIncome: user.monthly_income,
        state: user.state,
        district: user.district,
        category: user.category,
        role: user.role,
        documentStatus,
        selectedDocuments: Object.entries(documentStatus)
          .filter(([, isAvailable]) => isAvailable)
          .map(([key]) => key),
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching profile.',
      error: error.message,
    });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const userId = req.user?.id;
    const {
      full_name,
      mobile_number,
      age,
      gender,
      monthly_income,
      state,
      district,
      category,
    } = req.body;

    await pool.query(
      `UPDATE users SET full_name=?, mobile_number=?, age=?, gender=?,
       monthly_income=?, state=?, district=?, category=? WHERE id=?`,
      [full_name, mobile_number, age, gender, monthly_income, state, district, category, userId],
    );

    return res.status(200).json({ success: true, message: 'Profile updated.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateDocuments = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { documents } = req.body;
    const docNameMap = {
      aadhaarCard: 'Aadhaar Card',
      panCard: 'PAN Card',
      rationCard: 'Ration Card',
      incomeCertificate: 'Income Certificate',
      casteCertificate: 'Caste Certificate',
    };

    for (const [key, isAvailable] of Object.entries(documents || {})) {
      const docName = docNameMap[key];
      if (!docName) {
        continue;
      }

      await pool.query(
        `INSERT INTO user_documents (user_id, document_name, is_available)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE is_available = VALUES(is_available)`,
        [userId, docName, isAvailable ? 1 : 0],
      );
    }

    return res.status(200).json({ success: true, message: 'Documents updated.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};