const express = require('express');
const router = express.Router();
const pool = require('../db');
const multer = require('multer');
const path = require('path');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/demographic/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/') || file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only images and PDF files are allowed!'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024
  }
});

const uploadFields = upload.fields([
  { name: 'audiological', maxCount: 1 },
  { name: 'radiological', maxCount: 1 },
  { name: 'psychological', maxCount: 1 },
  { name: 'therapyProgress', maxCount: 1 },
  { name: 'aidedAudiogram', maxCount: 1 },
  { name: 'aadharCard', maxCount: 1 },
  { name: 'incomeCasteCert', maxCount: 1 },
  { name: 'birthCert', maxCount: 1 },
  { name: 'disabilityCert', maxCount: 1 },
  { name: 'entClearance', maxCount: 1 },
  { name: 'speechEvaluation', maxCount: 1 }
]);

// POST - Save demographic data with file upload (DEBUG VERSION)
router.post('/', (req, res, next) => {
  uploadFields(req, res, function (err) {
    if (err) {
      console.error('File upload error:', err);
      return res.status(400).json({ 
        error: 'File upload failed', 
        details: err.message 
      });
    }
    next();
  });
}, async (req, res) => {
  const client = await pool.connect();
  try {
    const formData = req.body.formData ? JSON.parse(req.body.formData) : req.body;
    const formattedDOB = formData.dob === '' ? null : formData.dob;

    // Let's manually count and log each section
    const columnSections = {
      personal: ['serial_no', 'name', 'case_number', 'dob', 'age', 'gender'],
      parent: ['father_name', 'father_education', 'father_occupation', 'mother_name', 'mother_education', 'mother_occupation', 'guardian_name', 'guardian_education'],
      additional: ['education', 'occupation', 'address', 'phone_no', 'family_income', 'onset_type', 'acquired_age'],
      comorbidities: ['comorbidity_id', 'comorbidity_autism', 'comorbidity_syndrome', 'comorbidity_heart_disease', 'comorbidity_adhd', 'comorbidity_others', 'comorbidity_others_text'],
      hearingRight: ['right_hearing_aid_type', 'right_hearing_aid_duration_days', 'right_hearing_aid_duration_months', 'right_hearing_aid_duration_years', 'right_hearing_aid_usage', 'right_hearing_aid_hours'],
      hearingLeft: ['left_hearing_aid_type', 'left_hearing_aid_duration_days', 'left_hearing_aid_duration_months', 'left_hearing_aid_duration_years', 'left_hearing_aid_usage', 'left_hearing_aid_hours'],
      medical: ['provisional_diagnosis', 'right_ear_diagnosis', 'left_ear_diagnosis'],
      documents: ['document_audiological', 'document_radiological', 'document_psychological', 'document_therapy_progress', 'document_aided_audiogram', 'document_aadhar_card', 'document_income_caste_cert', 'document_birth_cert', 'document_disability_cert', 'document_ent_clearance', 'document_speech_evaluation']
    };

    let totalColumns = 0;
    Object.values(columnSections).forEach(section => {
      totalColumns += section.length;
    });

    console.log('Column count by section:');
    console.log('- Personal:', columnSections.personal.length);
    console.log('- Parent:', columnSections.personal.length);
    console.log('- Additional:', columnSections.additional.length);
    console.log('- Comorbidities:', columnSections.comorbidities.length);
    console.log('- Hearing Right:', columnSections.hearingRight.length);
    console.log('- Hearing Left:', columnSections.hearingLeft.length);
    console.log('- Medical:', columnSections.medical.length);
    console.log('- Documents:', columnSections.documents.length);
    console.log('TOTAL COLUMNS:', totalColumns);

    // Build the query dynamically
    const allColumns = [
      ...columnSections.personal,
      ...columnSections.parent,
      ...columnSections.additional,
      ...columnSections.comorbidities,
      ...columnSections.hearingRight,
      ...columnSections.hearingLeft,
      ...columnSections.medical,
      ...columnSections.documents
    ];

    const placeholders = allColumns.map((_, index) => `$${index + 1}`).join(', ');

    const query = `
      INSERT INTO demographic_data (${allColumns.join(', ')})
      VALUES (${placeholders})
      RETURNING *;
    `;

    console.log('Final query columns:', allColumns.length);
    console.log('Query:', query);

    const values = [
      // Personal Information (6)
      formData.serialNo, formData.name, formData.caseNumber, formattedDOB, formData.age, formData.gender,
      
      // Parent Details (8)
      formData.parents.father.name, formData.parents.father.education, formData.parents.father.occupation,
      formData.parents.mother.name, formData.parents.mother.education, formData.parents.mother.occupation,
      formData.parents.guardian.name, formData.parents.guardian.education,
      
      // Additional Information (7)
      formData.education, formData.occupation, formData.address, formData.phoneNo, formData.familyIncome,
      formData.onsetType, formData.acquiredAge,
      
      // Comorbidities (7)
      formData.comorbidities.ID, formData.comorbidities.Autism, formData.comorbidities.Syndrome,
      formData.comorbidities.HeartDisease, formData.comorbidities.ADHD, formData.comorbidities.others,
      formData.comorbidities.othersText,
      
      // Hearing Aid - Right Ear (6)
      formData.hearingAid.right.type, formData.hearingAid.right.duration.days,
      formData.hearingAid.right.duration.months, formData.hearingAid.right.duration.years,
      formData.hearingAid.right.usage, formData.hearingAid.right.hours,
      
      // Hearing Aid - Left Ear (6)
      formData.hearingAid.left.type, formData.hearingAid.left.duration.days,
      formData.hearingAid.left.duration.months, formData.hearingAid.left.duration.years,
      formData.hearingAid.left.usage, formData.hearingAid.left.hours,
      
      // Medical Information (3)
      formData.provisionalDiagnosis, formData.provisionalDiagnosisEar.right, formData.provisionalDiagnosisEar.left,
      
      // Document Paths (11)
      req.files?.audiological ? req.files.audiological[0].filename : null,
      req.files?.radiological ? req.files.radiological[0].filename : null,
      req.files?.psychological ? req.files.psychological[0].filename : null,
      req.files?.therapyProgress ? req.files.therapyProgress[0].filename : null,
      req.files?.aidedAudiogram ? req.files.aidedAudiogram[0].filename : null,
      req.files?.aadharCard ? req.files.aadharCard[0].filename : null,
      req.files?.incomeCasteCert ? req.files.incomeCasteCert[0].filename : null,
      req.files?.birthCert ? req.files.birthCert[0].filename : null,
      req.files?.disabilityCert ? req.files.disabilityCert[0].filename : null,
      req.files?.entClearance ? req.files.entClearance[0].filename : null,
      req.files?.speechEvaluation ? req.files.speechEvaluation[0].filename : null
    ];

    console.log('Final values count:', values.length);
    console.log('Values:', values);

    const result = await client.query(query, values);
    
    res.status(201).json({
      message: 'Demographic data saved successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error saving demographic data:', error);
    res.status(500).json({ 
      error: 'Failed to save demographic data',
      details: error.message 
    });
  } finally {
    client.release();
  }
});

// GET - Search demographic records
router.get('/search/:term', async (req, res) => {
  const client = await pool.connect();
  try {
    const { term } = req.params;
    const query = `
      SELECT id, serial_no, name, case_number, dob, age, gender, phone_no, created_at 
      FROM demographic_data 
      WHERE name ILIKE $1 OR case_number ILIKE $1 OR serial_no ILIKE $1 OR phone_no ILIKE $1
      ORDER BY created_at DESC
    `;
    const result = await client.query(query, [`%${term}%`]);
    res.json(result.rows);
  } catch (error) {
    console.error('Error searching demographic records:', error);
    res.status(500).json({ error: 'Failed to search demographic records' });
  } finally {
    client.release();
  }
});

module.exports = router;