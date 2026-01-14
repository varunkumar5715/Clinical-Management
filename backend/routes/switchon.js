const express = require('express');
const router = express.Router();
const pool = require('../db');
const multer = require('multer');
const path = require('path');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/switchon/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// POST route to save switch-on data
router.post('/', upload.fields([
  { name: 'kitCounselling', maxCount: 1 },
  { name: 'dischargeSummary', maxCount: 1 },
  { name: 'postOpXray', maxCount: 1 },
  { name: 'mapReport', maxCount: 1 }
]), async (req, res) => {
  try {
    const {
      opNumber,
      dateOfSwitchOn,
      switchOnCenter,
      surgeonName,
      surgeryCenter,
      audiologistName,
      referralLetter,
      earData,
      remarks
    } = req.body;

    // Parse JSON strings if needed
    const earDataParsed = typeof earData === 'string' ? JSON.parse(earData) : earData;

    // Get file paths
    const kitCounsellingPath = req.files && req.files['kitCounselling'] ? req.files['kitCounselling'][0].path : null;
    const dischargeSummaryPath = req.files && req.files['dischargeSummary'] ? req.files['dischargeSummary'][0].path : null;
    const postOpXrayPath = req.files && req.files['postOpXray'] ? req.files['postOpXray'][0].path : null;
    const mapReportPath = req.files && req.files['mapReport'] ? req.files['mapReport'][0].path : null;

    // Check if a record with this OP number already exists
    const existingRecord = await pool.query(
      'SELECT * FROM switch_on_ci WHERE op_number = $1',
      [opNumber]
    );

    if (existingRecord.rows.length > 0) {
      // Update existing record
      const query = `
        UPDATE switch_on_ci SET
          date_of_switch_on = $1, switch_on_center = $2, surgeon_name = $3, 
          surgery_center = $4, audiologist_name = $5, referral_letter = $6,
          right_model_of_implant = $7, right_model_of_speech_processor = $8, 
          right_subjective = $9, right_objective_nrt = $10, right_objective_esrt = $11, right_objective_ecap = $12,
          left_model_of_implant = $13, left_model_of_speech_processor = $14, 
          left_subjective = $15, left_objective_nrt = $16, left_objective_esrt = $17, left_objective_ecap = $18,
          kit_counselling_path = $19, discharge_summary_path = $20, 
          post_op_xray_path = $21, map_report_path = $22, remarks = $23,
          updated_at = CURRENT_TIMESTAMP
        WHERE op_number = $24
        RETURNING *
      `;

      const values = [
        dateOfSwitchOn, switchOnCenter, surgeonName, 
        surgeryCenter, audiologistName, referralLetter,
        earDataParsed.right?.modelOfImplant, earDataParsed.right?.modelOfSpeechProcessor,
        earDataParsed.right?.subjective, earDataParsed.right?.objective?.nrt, 
        earDataParsed.right?.objective?.esrt, earDataParsed.right?.objective?.ecap,
        earDataParsed.left?.modelOfImplant, earDataParsed.left?.modelOfSpeechProcessor,
        earDataParsed.left?.subjective, earDataParsed.left?.objective?.nrt, 
        earDataParsed.left?.objective?.esrt, earDataParsed.left?.objective?.ecap,
        kitCounsellingPath, dischargeSummaryPath, postOpXrayPath, mapReportPath, remarks,
        opNumber
      ];

      const result = await pool.query(query, values);
      res.json({
        message: 'Switch-on data updated successfully',
        data: result.rows[0]
      });
    } else {
      // Insert new record
      const query = `
        INSERT INTO switch_on_ci (
          op_number, date_of_switch_on, switch_on_center, surgeon_name, 
          surgery_center, audiologist_name, referral_letter,
          right_model_of_implant, right_model_of_speech_processor, 
          right_subjective, right_objective_nrt, right_objective_esrt, right_objective_ecap,
          left_model_of_implant, left_model_of_speech_processor, 
          left_subjective, left_objective_nrt, left_objective_esrt, left_objective_ecap,
          kit_counselling_path, discharge_summary_path, 
          post_op_xray_path, map_report_path, remarks
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, 
          $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24
        ) RETURNING *
      `;

      const values = [
        opNumber, dateOfSwitchOn, switchOnCenter, surgeonName, 
        surgeryCenter, audiologistName, referralLetter,
        earDataParsed.right?.modelOfImplant, earDataParsed.right?.modelOfSpeechProcessor,
        earDataParsed.right?.subjective, earDataParsed.right?.objective?.nrt, 
        earDataParsed.right?.objective?.esrt, earDataParsed.right?.objective?.ecap,
        earDataParsed.left?.modelOfImplant, earDataParsed.left?.modelOfSpeechProcessor,
        earDataParsed.left?.subjective, earDataParsed.left?.objective?.nrt, 
        earDataParsed.left?.objective?.esrt, earDataParsed.left?.objective?.ecap,
        kitCounsellingPath, dischargeSummaryPath, postOpXrayPath, mapReportPath, remarks
      ];

      const result = await pool.query(query, values);
      res.json({
        message: 'Switch-on data saved successfully',
        data: result.rows[0]
      });
    }
  } catch (error) {
    console.error('Error saving switch-on data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET route to search patient by OP number (same as intraoperative)
router.get('/search/:opNumber', async (req, res) => {
  try {
    const { opNumber } = req.params;
    
    // Search in registrations table
    const result = await pool.query(
      'SELECT * FROM registrations WHERE op_number = $1 OR ip_number = $1',
      [opNumber]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Patient not found with this OP number' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error searching for patient:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET route to retrieve switch-on data by OP number
router.get('/:opNumber', async (req, res) => {
  try {
    const { opNumber } = req.params;
    const result = await pool.query(
      'SELECT * FROM switch_on_ci WHERE op_number = $1',
      [opNumber]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Switch-on data not found for this OP number' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching switch-on data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET route to retrieve all switch-on data
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT sc.*, r.name, r.age, r.phone, r.ip_number, r.op_number
      FROM switch_on_ci sc
      LEFT JOIN registrations r ON sc.op_number = r.op_number
      ORDER BY sc.created_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching switch-on data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;