const express = require('express');
const router = express.Router();
const pool = require('../db');

// Helper function to convert empty strings to null for date fields
const sanitizeDate = (dateString) => {
  return dateString === '' ? null : dateString;
};

// POST route to save mapping data
router.post('/', async (req, res) => {
  try {
    const {
      opNumber,
      date,
      impedance,
      impedanceRemark,
      mappingTable,
      nextAppointment,
      scheme,
      recommendations,
      validationAppointment
    } = req.body;

    console.log('Received mapping data for OP:', opNumber);

    // Parse JSON strings if needed
    const mappingTableParsed = typeof mappingTable === 'string' ? JSON.parse(mappingTable) : mappingTable;
    const recommendationsParsed = typeof recommendations === 'string' ? JSON.parse(recommendations) : recommendations;
    const validationAppointmentParsed = typeof validationAppointment === 'string' ? JSON.parse(validationAppointment) : validationAppointment;

    // Sanitize date fields - convert empty strings to null
    const sanitizedDate = sanitizeDate(date);
    const sanitizedNextAppointment = sanitizeDate(nextAppointment);
    const sanitizedValidationDate = sanitizeDate(validationAppointmentParsed.date);

    // Check if a record with this OP number already exists
    const existingRecord = await pool.query(
      'SELECT * FROM mapping_ci WHERE op_number = $1',
      [opNumber]
    );

    if (existingRecord.rows.length > 0) {
      // Update existing record
      const query = `
        UPDATE mapping_ci SET
          date_of_mapping = $1, impedance = $2, impedance_remark = $3,
          mapping_table = $4, scheme = $5,
          listening_training = $6, speech_therapy = $7, re_evaluation = $8,
          hearing_aid_optimization = $9, other_recommendations = $10,
          validation_date = $11, validation_program = $12, validation_map_no = $13,
          validation_details = $14,
          updated_at = CURRENT_TIMESTAMP
        WHERE op_number = $15
        RETURNING *
      `;

      const values = [
        sanitizedDate, 
        impedance, 
        impedanceRemark || null,
        JSON.stringify(mappingTableParsed), 
        scheme,
        recommendationsParsed.listeningTraining || false,
        recommendationsParsed.speechTherapy || false,
        recommendationsParsed.reEvaluation || false,
        recommendationsParsed.hearingAidOptimization || false,
        recommendationsParsed.others || null,
        sanitizedValidationDate,
        validationAppointmentParsed.program || null,
        validationAppointmentParsed.mapNo || null,
        validationAppointmentParsed.details || null,
        opNumber
      ];

      const result = await pool.query(query, values);
      res.json({
        message: 'Mapping data updated successfully',
        data: result.rows[0]
      });
    } else {
      // Insert new record
      const query = `
        INSERT INTO mapping_ci (
          op_number, date_of_mapping, impedance, impedance_remark,
          mapping_table, scheme,
          listening_training, speech_therapy, re_evaluation,
          hearing_aid_optimization, other_recommendations,
          validation_date, validation_program, validation_map_no,
          validation_details
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12,
          $13, $14, $15
        ) RETURNING *
      `;

      const values = [
        opNumber, 
        sanitizedDate, 
        impedance, 
        impedanceRemark || null,
        JSON.stringify(mappingTableParsed), 
        scheme,
        recommendationsParsed.listeningTraining || false,
        recommendationsParsed.speechTherapy || false,
        recommendationsParsed.reEvaluation || false,
        recommendationsParsed.hearingAidOptimization || false,
        recommendationsParsed.others || null,
        sanitizedValidationDate,
        validationAppointmentParsed.program || null,
        validationAppointmentParsed.mapNo || null,
        validationAppointmentParsed.details || null
      ];

      const result = await pool.query(query, values);
      res.json({
        message: 'Mapping data saved successfully',
        data: result.rows[0]
      });
    }
  } catch (error) {
    console.error('Error saving mapping data:', error);
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// GET route to search patient by OP number
router.get('/search/:opNumber', async (req, res) => {
  try {
    const { opNumber } = req.params;
    console.log('Searching for patient with OP number:', opNumber);
    
    if (!opNumber) {
      return res.status(400).json({ error: 'OP number is required' });
    }

    const result = await pool.query(
      `SELECT * FROM registrations 
       WHERE op_number = $1 OR ip_number = $1 OR op_number ILIKE $2 OR ip_number ILIKE $2`,
      [opNumber, `%${opNumber}%`]
    );

    console.log('Search result count:', result.rows.length);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Patient not found with this OP number' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error searching for patient:', error);
    res.status(500).json({ 
      error: 'Internal server error',
      details: error.message 
    });
  }
});

// GET route to retrieve mapping data by OP number
router.get('/:opNumber', async (req, res) => {
  try {
    const { opNumber } = req.params;
    console.log('Fetching mapping data for OP:', opNumber);
    
    const result = await pool.query(
      'SELECT * FROM mapping_ci WHERE op_number = $1',
      [opNumber]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Mapping data not found for this OP number' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching mapping data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET route to retrieve all mapping data
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT mc.*, r.name, r.age, r.phone, r.ip_number, r.op_number, r.address, r.history
      FROM mapping_ci mc
      LEFT JOIN registrations r ON mc.op_number = r.op_number
      ORDER BY mc.created_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching mapping data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;