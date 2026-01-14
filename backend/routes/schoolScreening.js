const express = require('express');
const router = express.Router();
const pool = require('../db');

// POST - Save school screening data
router.post('/', async (req, res) => {
  const client = await pool.connect();
  try {
    const {
      studentData,
      earExamination,
      screeningTests,
      questionnaire,
      overallResult
    } = req.body;

    // Convert empty date strings to null
    const formattedDate = studentData.date === '' ? null : studentData.date;

    const query = `
      INSERT INTO school_screening (
        name, age, gender, date, school_name, class_grade, school_type, 
        medium, board, socio_economic_status, parents_education,
        right_otoscopic, left_otoscopic, right_discharge, left_discharge, 
        right_pain, left_pain, right_deformity, left_deformity, deformity_specify,
        audiometry_right_500, audiometry_left_500, audiometry_right_1k, audiometry_left_1k,
        audiometry_right_2k, audiometry_left_2k, audiometry_right_4k, audiometry_left_4k,
        audiometry_result_right, audiometry_result_left,
        tympanometry_right, tympanometry_left,
        oae_right, oae_left,
        selected_age_group, questionnaire_answers, overall_result
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, $37)
      RETURNING *;
    `;

    const values = [
      // Student Details (11)
      studentData.name, studentData.age, studentData.gender, formattedDate,
      studentData.schoolName, studentData.classGrade, studentData.schoolType,
      studentData.medium, studentData.board, studentData.socioEconomicStatus,
      studentData.parentsEducation,
      
      // Otoscopic Examination (9)
      earExamination.rightOtoscopic, earExamination.leftOtoscopic,
      earExamination.rightDischarge, earExamination.leftDischarge,
      earExamination.rightPain, earExamination.leftPain,
      earExamination.rightDeformity, earExamination.leftDeformity,
      earExamination.deformitySpecify || '',
      
      // Screening Tests - Audiometry (10)
      screeningTests.audiometryRight500 || null,
      screeningTests.audiometryLeft500 || null,
      screeningTests.audiometryRight1k || null,
      screeningTests.audiometryLeft1k || null,
      screeningTests.audiometryRight2k || null,
      screeningTests.audiometryLeft2k || null,
      screeningTests.audiometryRight4k || null,
      screeningTests.audiometryLeft4k || null,
      screeningTests.audiometryResultRight || '',
      screeningTests.audiometryResultLeft || '',
      
      // Screening Tests - Tympanometry (2)
      screeningTests.tympanometryRight || '',
      screeningTests.tympanometryLeft || '',
      
      // Screening Tests - OAE (2)
      screeningTests.oaeRight || '',
      screeningTests.oaeLeft || '',
      
      // Questionnaire (2)
      questionnaire.selectedAgeGroup,
      JSON.stringify(questionnaire.answers), // Store answers as JSON
      
      // Overall Result (1)
      overallResult
    ];

    console.log('Number of values:', values.length); // Should be 37
    console.log('Values being inserted:', values);

    const result = await client.query(query, values);
    res.status(201).json({
      message: 'School screening data saved successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error saving school screening data:', error);
    res.status(500).json({ 
      error: 'Failed to save school screening data',
      details: error.message 
    });
  } finally {
    client.release();
  }
});

// GET - Retrieve all school screening records
router.get('/', async (req, res) => {
  const client = await pool.connect();
  try {
    const query = `
      SELECT id, name, age, gender, date, school_name, class_grade, 
             overall_result, created_at 
      FROM school_screening 
      ORDER BY created_at DESC
    `;
    const result = await client.query(query);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching school screening records:', error);
    res.status(500).json({ error: 'Failed to fetch school screening records' });
  } finally {
    client.release();
  }
});

// GET - Retrieve specific school screening record by ID
router.get('/:id', async (req, res) => {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    const query = 'SELECT * FROM school_screening WHERE id = $1';
    const result = await client.query(query, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'School screening record not found' });
    }
    
    // Parse JSON data
    const record = result.rows[0];
    if (record.questionnaire_answers) {
      record.questionnaire_answers = JSON.parse(record.questionnaire_answers);
    }
    
    res.json(record);
  } catch (error) {
    console.error('Error fetching school screening record:', error);
    res.status(500).json({ error: 'Failed to fetch school screening record' });
  } finally {
    client.release();
  }
});

// GET - Search by school name or student name
router.get('/search/:term', async (req, res) => {
  const client = await pool.connect();
  try {
    const { term } = req.params;
    const query = `
      SELECT id, name, age, gender, date, school_name, class_grade, 
             overall_result, created_at 
      FROM school_screening 
      WHERE name ILIKE $1 OR school_name ILIKE $1
      ORDER BY created_at DESC
    `;
    const result = await client.query(query, [`%${term}%`]);
    res.json(result.rows);
  } catch (error) {
    console.error('Error searching school screening records:', error);
    res.status(500).json({ error: 'Failed to search school screening records' });
  } finally {
    client.release();
  }
});

// PUT - Update school screening record
router.put('/:id', async (req, res) => {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    const {
      studentData,
      earExamination,
      screeningTests,
      questionnaire,
      overallResult
    } = req.body;

    const formattedDate = studentData.date === '' ? null : studentData.date;

    const query = `
      UPDATE school_screening SET
        name = $1, age = $2, gender = $3, date = $4, school_name = $5, 
        class_grade = $6, school_type = $7, medium = $8, board = $9, 
        socio_economic_status = $10, parents_education = $11,
        right_otoscopic = $12, left_otoscopic = $13, right_discharge = $14, 
        left_discharge = $15, right_pain = $16, left_pain = $17, 
        right_deformity = $18, left_deformity = $19, deformity_specify = $20,
        audiometry_right_500 = $21, audiometry_left_500 = $22, 
        audiometry_right_1k = $23, audiometry_left_1k = $24,
        audiometry_right_2k = $25, audiometry_left_2k = $26, 
        audiometry_right_4k = $27, audiometry_left_4k = $28,
        audiometry_result_right = $29, audiometry_result_left = $30,
        tympanometry_right = $31, tympanometry_left = $32,
        oae_right = $33, oae_left = $34,
        selected_age_group = $35, questionnaire_answers = $36, 
        overall_result = $37, updated_at = CURRENT_TIMESTAMP
      WHERE id = $38
      RETURNING *;
    `;

    const values = [
      studentData.name, studentData.age, studentData.gender, formattedDate,
      studentData.schoolName, studentData.classGrade, studentData.schoolType,
      studentData.medium, studentData.board, studentData.socioEconomicStatus,
      studentData.parentsEducation,
      earExamination.rightOtoscopic, earExamination.leftOtoscopic,
      earExamination.rightDischarge, earExamination.leftDischarge,
      earExamination.rightPain, earExamination.leftPain,
      earExamination.rightDeformity, earExamination.leftDeformity,
      earExamination.deformitySpecify || '',
      screeningTests.audiometryRight500 || null,
      screeningTests.audiometryLeft500 || null,
      screeningTests.audiometryRight1k || null,
      screeningTests.audiometryLeft1k || null,
      screeningTests.audiometryRight2k || null,
      screeningTests.audiometryLeft2k || null,
      screeningTests.audiometryRight4k || null,
      screeningTests.audiometryLeft4k || null,
      screeningTests.audiometryResultRight || '',
      screeningTests.audiometryResultLeft || '',
      screeningTests.tympanometryRight || '',
      screeningTests.tympanometryLeft || '',
      screeningTests.oaeRight || '',
      screeningTests.oaeLeft || '',
      questionnaire.selectedAgeGroup,
      JSON.stringify(questionnaire.answers),
      overallResult,
      id
    ];

    const result = await client.query(query, values);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'School screening record not found' });
    }

    // Parse JSON data
    const record = result.rows[0];
    if (record.questionnaire_answers) {
      record.questionnaire_answers = JSON.parse(record.questionnaire_answers);
    }

    res.json({
      message: 'School screening record updated successfully',
      data: record
    });
  } catch (error) {
    console.error('Error updating school screening record:', error);
    res.status(500).json({ error: 'Failed to update school screening record' });
  } finally {
    client.release();
  }
});

// DELETE - Remove school screening record
router.delete('/:id', async (req, res) => {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    const query = 'DELETE FROM school_screening WHERE id = $1 RETURNING *';
    const result = await client.query(query, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'School screening record not found' });
    }
    
    res.json({ message: 'School screening record deleted successfully' });
  } catch (error) {
    console.error('Error deleting school screening record:', error);
    res.status(500).json({ error: 'Failed to delete school screening record' });
  } finally {
    client.release();
  }
});

module.exports = router;