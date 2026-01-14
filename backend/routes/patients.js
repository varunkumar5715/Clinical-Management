const express = require('express');
const router = express.Router();
const pool = require('../db');

// Search patients by OP/IP number
router.get('/search', async (req, res) => {
  try {
    const { term } = req.query;
    
    if (!term) {
      return res.status(400).json({
        success: false,
        error: 'Search term is required'
      });
    }

    // Search for patients where the term matches either OP number or IP number
    const query = `
      SELECT 
        id, name, age, gender, phone, address, 
        op_number, ip_number, referred_by
      FROM patients 
      WHERE op_number ILIKE $1 OR ip_number ILIKE $1
      ORDER BY name
    `;

    const values = [`%${term}%`];
    
    const result = await pool.query(query, values);
    
    res.json({
      success: true,
      count: result.rows.length,
      data: result.rows
    });
  } catch (error) {
    console.error('Error searching patients:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Get patient by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const query = `
      SELECT 
        id, name, age, gender, phone, address, 
        op_number, ip_number, referred_by
      FROM patients 
      WHERE id = $1
    `;

    const result = await pool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Patient not found'
      });
    }
    
    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error fetching patient:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Create a new patient
router.post('/', async (req, res) => {
  try {
    const {
      name,
      age,
      gender,
      phone,
      address,
      op_number,
      ip_number,
      referred_by
    } = req.body;

    // Check if patient with same OP/IP number already exists
    if (op_number || ip_number) {
      const checkQuery = `
        SELECT id FROM patients 
        WHERE op_number = $1 OR ip_number = $2
      `;
      const checkResult = await pool.query(checkQuery, [op_number, ip_number]);
      
      if (checkResult.rows.length > 0) {
        return res.status(409).json({
          success: false,
          error: 'Patient with this OP/IP number already exists'
        });
      }
    }

    const query = `
      INSERT INTO patients 
        (name, age, gender, phone, address, op_number, ip_number, referred_by)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;

    const values = [
      name, age, gender, phone, address, 
      op_number, ip_number, referred_by
    ];
    
    const result = await pool.query(query, values);
    
    res.status(201).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error creating patient:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Update a patient
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      age,
      gender,
      phone,
      address,
      op_number,
      ip_number,
      referred_by
    } = req.body;

    // Check if another patient with same OP/IP number already exists
    if (op_number || ip_number) {
      const checkQuery = `
        SELECT id FROM patients 
        WHERE (op_number = $1 OR ip_number = $2) AND id != $3
      `;
      const checkResult = await pool.query(checkQuery, [op_number, ip_number, id]);
      
      if (checkResult.rows.length > 0) {
        return res.status(409).json({
          success: false,
          error: 'Another patient with this OP/IP number already exists'
        });
      }
    }

    const query = `
      UPDATE patients 
      SET 
        name = $1, age = $2, gender = $3, phone = $4, 
        address = $5, op_number = $6, ip_number = $7, 
        referred_by = $8, updated_at = CURRENT_TIMESTAMP
      WHERE id = $9
      RETURNING *
    `;

    const values = [
      name, age, gender, phone, address, 
      op_number, ip_number, referred_by, id
    ];
    
    const result = await pool.query(query, values);
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Patient not found'
      });
    }
    
    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating patient:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

// Get all patients (with optional pagination)
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const offset = (page - 1) * limit;

    let query, values;
    
    if (search) {
      query = `
        SELECT 
          id, name, age, gender, phone, address, 
          op_number, ip_number, referred_by
        FROM patients 
        WHERE name ILIKE $1 OR op_number ILIKE $1 OR ip_number ILIKE $1
        ORDER BY created_at DESC
        LIMIT $2 OFFSET $3
      `;
      values = [`%${search}%`, limit, offset];
    } else {
      query = `
        SELECT 
          id, name, age, gender, phone, address, 
          op_number, ip_number, referred_by
        FROM patients 
        ORDER BY created_at DESC
        LIMIT $1 OFFSET $2
      `;
      values = [limit, offset];
    }
    
    const result = await pool.query(query, values);
    
    // Get total count for pagination
    let countQuery;
    if (search) {
      countQuery = `
        SELECT COUNT(*) FROM patients 
        WHERE name ILIKE $1 OR op_number ILIKE $1 OR ip_number ILIKE $1
      `;
    } else {
      countQuery = 'SELECT COUNT(*) FROM patients';
    }
    
    const countResult = await pool.query(
      search ? countQuery : countQuery, 
      search ? [`%${search}%`] : []
    );
    const total = parseInt(countResult.rows[0].count);
    
    res.json({
      success: true,
      data: result.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching patients:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error'
    });
  }
});

module.exports = router;