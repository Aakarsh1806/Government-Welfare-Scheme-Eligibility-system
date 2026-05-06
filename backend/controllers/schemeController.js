import pool from '../config/db.js';

export const getAllSchemes = async (req, res) => {
  try {
    const [schemes] = await pool.query('SELECT * FROM schemes');
    return res.status(200).json({ success: true, count: schemes.length, schemes });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching schemes.',
      error: error.message,
    });
  }
};

export const getRecommendations = async (req, res) => {
  try {
    const userId = req.user?.id;
    const rawSectors = req.query?.sectors;
    const sectors = (Array.isArray(rawSectors)
      ? rawSectors.flatMap((value) => String(value || '').split(','))
      : String(rawSectors || '').split(','))
      .map((value) => value.trim())
      .filter(Boolean);

    const [userRows] = await pool.query('SELECT age, monthly_income, state FROM users WHERE id = ? LIMIT 1', [userId]);
    if (userRows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    const user = userRows[0];

    const conditions = ['is_active = TRUE'];
    const params = [];

    if (user.age !== null && user.age !== undefined) {
      conditions.push('? BETWEEN COALESCE(min_age, 0) AND COALESCE(max_age, 120)');
      params.push(user.age);
    }

    if (user.monthly_income !== null && user.monthly_income !== undefined) {
      conditions.push('? <= COALESCE(max_income_limit, 99999999)');
      params.push(user.monthly_income);
    }

    if (user.state) {
      conditions.push("(target_state = 'All' OR LOWER(target_state) = LOWER(?))");
      params.push(user.state);
    } else {
      conditions.push("target_state = 'All'");
    }

    if (sectors && sectors.length > 0) {
      conditions.push(`category IN (${sectors.map(() => '?').join(',')})`);
      params.push(...sectors);
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;
    const [schemes] = await pool.query(`SELECT * FROM schemes ${whereClause}`, params);

    return res.status(200).json({
      success: true,
      criteria: {
        age: user.age,
        monthly_income: user.monthly_income,
        state: user.state,
        sectors,
      },
      count: schemes.length,
      schemes,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error while fetching recommendations.',
      error: error.message,
    });
  }
};

export const getSchemeById = async (req, res) => {
  try {
    const { id } = req.params;
    const [schemeRows] = await pool.query(
      'SELECT * FROM schemes WHERE id = ? AND is_active = TRUE LIMIT 1',
      [id],
    );

    if (schemeRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Scheme not found.' });
    }

    const [reqRows] = await pool.query(
      'SELECT document_name FROM scheme_requirements WHERE scheme_id = ?',
      [id],
    );

    const scheme = schemeRows[0];
    scheme.required_docs = reqRows.map((row) => row.document_name);
    scheme.application_steps = typeof scheme.steps_to_apply === 'string'
      ? scheme.steps_to_apply.split(/\d+\.\s+/).filter((step) => step.trim().length > 0)
      : [];

    return res.status(200).json({ success: true, scheme });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
