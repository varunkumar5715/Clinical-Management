const express = require('express');
const router = express.Router();
const pool = require('../db');
const multer = require('multer');
const path = require('path');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/intraoperative/');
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

// POST route to save intraoperative data
router.post('/', upload.fields([
  { name: 'impedanceDocument', maxCount: 1 },
  { name: 'thresholdDocument', maxCount: 1 }
]), async (req, res) => {
  try {
    const {
      opNumber,
      dateOfAssessment,
      scheme,
      ciCompany,
      sideOfImplant,
      modelOfImplant,
      speechProcessorModel,
      surgeryDate,
      surgeonName,
      surgeryCenter,
      surgeryType,
      audiologistName,
      intraOpTest,
      thresholdRight,
      thresholdLeft
    } = req.body;

    // Parse JSON strings if needed
    const intraOpTestData = typeof intraOpTest === 'string' ? JSON.parse(intraOpTest) : intraOpTest;
    const thresholdRightData = typeof thresholdRight === 'string' ? JSON.parse(thresholdRight) : thresholdRight;
    const thresholdLeftData = typeof thresholdLeft === 'string' ? JSON.parse(thresholdLeft) : thresholdLeft;

    // Get file paths
    const impedanceDocumentPath = req.files && req.files['impedanceDocument'] ? req.files['impedanceDocument'][0].path : null;
    const thresholdDocumentPath = req.files && req.files['thresholdDocument'] ? req.files['thresholdDocument'][0].path : null;

    // Check if a record with this OP number already exists
    const existingRecord = await pool.query(
      'SELECT * FROM intraoperative_ci WHERE op_number = $1',
      [opNumber]
    );

    if (existingRecord.rows.length > 0) {
      // Update existing record
      const query = `
        UPDATE intraoperative_ci SET
          date_of_assessment = $1, scheme = $2, ci_company = $3, side_of_implant = $4,
          model_of_implant = $5, speech_processor_model = $6, surgery_date = $7,
          surgeon_name = $8, surgery_center = $9, surgery_type = $10, audiologist_name = $11,
          box_test_right_status = $12, box_test_right_electrodes_count = $13, box_test_right_specify_electrodes = $14,
          box_test_left_status = $15, box_test_left_electrodes_count = $16, box_test_left_specify_electrodes = $17,
          impedance_right_status = $18, impedance_right_electrodes_count = $19, impedance_right_specify_electrodes = $20,
          impedance_left_status = $21, impedance_left_electrodes_count = $22, impedance_left_specify_electrodes = $23,
          threshold_right = $24, threshold_left = $25,
          impedance_document_path = $26, threshold_document_path = $27,
          updated_at = CURRENT_TIMESTAMP
        WHERE op_number = $28
        RETURNING *
      `;

      const values = [
        dateOfAssessment, scheme, ciCompany, sideOfImplant,
        modelOfImplant, speechProcessorModel, surgeryDate,
        surgeonName, surgeryCenter, surgeryType, audiologistName,
        intraOpTestData.boxTestRight?.status, intraOpTestData.boxTestRight?.noOfElectrodes, intraOpTestData.boxTestRight?.specifyElectrodes,
        intraOpTestData.boxTestLeft?.status, intraOpTestData.boxTestLeft?.noOfElectrodes, intraOpTestData.boxTestLeft?.specifyElectrodes,
        intraOpTestData.impedanceRight?.status, intraOpTestData.impedanceRight?.noOfElectrodes, intraOpTestData.impedanceRight?.specifyElectrodes,
        intraOpTestData.impedanceLeft?.status, intraOpTestData.impedanceLeft?.noOfElectrodes, intraOpTestData.impedanceLeft?.specifyElectrodes,
        thresholdRightData, thresholdLeftData,
        impedanceDocumentPath, thresholdDocumentPath,
        opNumber
      ];

      const result = await pool.query(query, values);
      res.json({
        message: 'Intraoperative data updated successfully',
        data: result.rows[0]
      });
    } else {
      // Insert new record
      const query = `
        INSERT INTO intraoperative_ci (
          op_number, date_of_assessment, scheme, ci_company, side_of_implant,
          model_of_implant, speech_processor_model, surgery_date,
          surgeon_name, surgery_center, surgery_type, audiologist_name,
          box_test_right_status, box_test_right_electrodes_count, box_test_right_specify_electrodes,
          box_test_left_status, box_test_left_electrodes_count, box_test_left_specify_electrodes,
          impedance_right_status, impedance_right_electrodes_count, impedance_right_specify_electrodes,
          impedance_left_status, impedance_left_electrodes_count, impedance_left_specify_electrodes,
          threshold_right, threshold_left,
          impedance_document_path, threshold_document_path
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12,
          $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24,
          $25, $26, $27, $28
        ) RETURNING *
      `;

      const values = [
        opNumber, dateOfAssessment, scheme, ciCompany, sideOfImplant,
        modelOfImplant, speechProcessorModel, surgeryDate,
        surgeonName, surgeryCenter, surgeryType, audiologistName,
        intraOpTestData.boxTestRight?.status, intraOpTestData.boxTestRight?.noOfElectrodes, intraOpTestData.boxTestRight?.specifyElectrodes,
        intraOpTestData.boxTestLeft?.status, intraOpTestData.boxTestLeft?.noOfElectrodes, intraOpTestData.boxTestLeft?.specifyElectrodes,
        intraOpTestData.impedanceRight?.status, intraOpTestData.impedanceRight?.noOfElectrodes, intraOpTestData.impedanceRight?.specifyElectrodes,
        intraOpTestData.impedanceLeft?.status, intraOpTestData.impedanceLeft?.noOfElectrodes, intraOpTestData.impedanceLeft?.specifyElectrodes,
        thresholdRightData, thresholdLeftData,
        impedanceDocumentPath, thresholdDocumentPath
      ];

      const result = await pool.query(query, values);
      res.json({
        message: 'Intraoperative data saved successfully',
        data: result.rows[0]
      });
    }
  } catch (error) {
    console.error('Error saving intraoperative data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET route to search patient by OP number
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

// GET route to retrieve intraoperative data by OP number
router.get('/:opNumber', async (req, res) => {
  try {
    const { opNumber } = req.params;
    const result = await pool.query(
      'SELECT * FROM intraoperative_ci WHERE op_number = $1',
      [opNumber]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Intraoperative data not found for this OP number' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching intraoperative data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET route to retrieve all intraoperative data
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT ic.*, r.name, r.age, r.phone, r.ip_number, r.op_number
      FROM intraoperative_ci ic
      LEFT JOIN registrations r ON ic.op_number = r.op_number
      ORDER BY ic.created_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching intraoperative data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;