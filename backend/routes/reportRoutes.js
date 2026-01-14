const express = require('express');
const router = express.Router();
const pool = require('../db');
const multer = require('multer');
const nodemailer = require('nodemailer');

// NOTE: Ensure you are loading environment variables (like using the 'dotenv' package) 
// in your main application entry point (e.g., server.js) for process.env to work.

// Configure multer for memory storage
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit for reports
  },
  fileFilter: (req, file, cb) => {
    // Allow all file types for reports
    cb(null, true);
  }
});

// Configure nodemailer using environment variables
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.example.com', // Use your mail server
  port: process.env.SMTP_PORT || 587,
  // Use secure: true for port 465, secure: false for ports 587/25/2525
  secure: process.env.SMTP_SECURE === 'true', 
  auth: {
    user: process.env.SMTP_USER, // Loaded from process.env
    pass: process.env.SMTP_PASS  // Loaded from process.env
  }
});

// Utility function for consistent DB queries
const dbQuery = async (text, params) => {
  try {
    const res = await pool.query(text, params);
    return res.rows;
  } catch (err) {
    console.error('DB Query Error:', err.message, 'Query:', text);
    throw err;
  }
};

// Email template function
const sendReportEmail = async (toEmail, reportType, reportData, attachment = null) => {
  const subject = `${reportType} Submitted Successfully`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #1976d2;">Therapy Report Submission</h2>
      <p>Your ${reportType} has been submitted successfully and is attached to this email.</p>
      
      <div style="background: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <h3 style="margin-top: 0;">Report Details:</h3>
        <p><strong>OP Number:</strong> ${reportData.op_number}</p>
        <p><strong>Case Name:</strong> ${reportData.case_name}</p>
        <p><strong>Submitted At:</strong> ${new Date().toLocaleString()}</p>
        ${reportData.student_clinician ? `<p><strong>Student Clinician:</strong> ${reportData.student_clinician}</p>` : ''}
        ${reportData.supervisor ? `<p><strong>Supervisor:</strong> ${reportData.supervisor}</p>` : ''}
        ${reportData.supervisor_name ? `<p><strong>Supervisor:</strong> ${reportData.supervisor_name}</p>` : ''}
        ${reportData.age_gender ? `<p><strong>Age/Gender:</strong> ${reportData.age_gender}</p>` : ''}
        ${reportData.device ? `<p><strong>Device:</strong> ${reportData.device}</p>` : ''}
        ${reportData.languages ? `<p><strong>Languages:</strong> ${reportData.languages.join(', ')}</p>` : ''}
      </div>
      
      <p style="color: #666; font-size: 14px;">
        This is an automated confirmation email. Please do not reply.
      </p>
    </div>
  `;
  
  // --- Attachment Logic Added Here ---
  let attachments = [];
  if (attachment && attachment.buffer && attachment.filename && attachment.mimetype) {
      attachments.push({
          filename: attachment.filename,
          content: attachment.buffer,
          contentType: attachment.mimetype
      });
  }
  // --- End Attachment Logic ---

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || 'therapy-reports@yourdomain.com',
      to: toEmail,
      subject: subject,
      html: html,
      attachments: attachments // Pass attachments to sendMail
    });
    console.log(`✅ Email sent successfully to ${toEmail}`);
    return true;
  } catch (error) {
    console.error('❌ Error sending email:', error);
    return false;
  }
};

// ==========================================================
// PRE-THERAPY REPORT ENDPOINTS
// ==========================================================

// Submit Pre-therapy Report
router.post('/pretherapy', upload.single('report_file'), async (req, res) => {
  console.log('=== PRE-THERAPY REPORT SUBMISSION ===');
  
  const {
    op_number,
    case_name,
    student_clinician,
    supervisor,
    age_gender,
    languages, // This will be a JSON string of array
    device,
    email
  } = req.body;

  // Validation
  if (!op_number || !case_name || !student_clinician || !supervisor || !age_gender || !device || !email) {
    return res.status(400).json({
      message: 'All fields are required including email.'
    });
  }

  if (!req.file) {
    return res.status(400).json({
      message: 'Report file is required.'
    });
  }

  try {
    // Parse languages from JSON string to array
    let languagesArray = [];
    try {
      languagesArray = JSON.parse(languages || '[]');
    } catch (e) {
      console.error('Error parsing languages:', e);
    }

    // Insert into database
    const insertQuery = `
      INSERT INTO pretherapy_reports (
        op_number, case_name, student_clinician, supervisor, 
        age_gender, languages, device, report_file, 
        file_name, file_size, file_mime_type, email
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *;
    `;

    const values = [
      op_number,
      case_name,
      student_clinician,
      supervisor,
      age_gender,
      languagesArray,
      device,
      req.file.buffer,
      req.file.originalname,
      req.file.size,
      req.file.mimetype,
      email
    ];

    const result = await dbQuery(insertQuery, values);

    // --- Prepare attachment data ---
    const attachmentData = {
        buffer: req.file.buffer,
        filename: req.file.originalname,
        mimetype: req.file.mimetype,
    };
    // --- End attachment data ---
    
    // Send email with attachment
    const emailSent = await sendReportEmail(
        email, 
        'Pre-therapy Report', 
        {
            op_number,
            case_name,
            student_clinician,
            supervisor,
            age_gender,
            languages: languagesArray,
            device
        },
        attachmentData // Pass the attachment
    );

    console.log(`✅ Pre-therapy report submitted successfully for ${case_name}`);
    
    res.status(201).json({
      message: 'Pre-therapy report submitted successfully!' + (emailSent ? ' Confirmation email sent.' : ' But failed to send email.'),
      data: result[0],
      emailSent: emailSent
    });

  } catch (error) {
    console.error('❌ Error submitting pre-therapy report:', error);
    res.status(500).json({
      message: 'Failed to submit pre-therapy report.',
      error: error.message
    });
  }
});

// ==========================================================
// LESSON PLAN ENDPOINTS
// ==========================================================

// Submit Lesson Plan
router.post('/lesson-plan', upload.single('report_file'), async (req, res) => {
  console.log('=== LESSON PLAN SUBMISSION ===');
  
  const {
    op_number,
    case_name,
    age_gender,
    device,
    supervisor_name,
    email
  } = req.body;

  // Validation
  if (!op_number || !case_name || !age_gender || !device || !supervisor_name || !email) {
    return res.status(400).json({
      message: 'All fields are required including email.'
    });
  }

  if (!req.file) {
    return res.status(400).json({
      message: 'Lesson plan file is required.'
    });
  }

  try {
    // Insert into database
    const insertQuery = `
      INSERT INTO lesson_plans (
        op_number, case_name, age_gender, device, 
        supervisor_name, report_file, file_name, 
        file_size, file_mime_type, email
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *;
    `;

    const values = [
      op_number,
      case_name,
      age_gender,
      device,
      supervisor_name,
      req.file.buffer,
      req.file.originalname,
      req.file.size,
      req.file.mimetype,
      email
    ];

    const result = await dbQuery(insertQuery, values);

    // --- Prepare attachment data ---
    const attachmentData = {
        buffer: req.file.buffer,
        filename: req.file.originalname,
        mimetype: req.file.mimetype,
    };
    // --- End attachment data ---
    
    // Send email with attachment
    const emailSent = await sendReportEmail(
        email, 
        'Lesson Plan', 
        {
            op_number,
            case_name,
            age_gender,
            device,
            supervisor_name
        },
        attachmentData // Pass the attachment
    );

    console.log(`✅ Lesson plan submitted successfully for ${case_name}`);
    
    res.status(201).json({
      message: 'Lesson plan submitted successfully!' + (emailSent ? ' Confirmation email sent.' : ' But failed to send email.'),
      data: result[0],
      emailSent: emailSent
    });

  } catch (error) {
    console.error('❌ Error submitting lesson plan:', error);
    res.status(500).json({
      message: 'Failed to submit lesson plan.',
      error: error.message
    });
  }
});

// ==========================================================
// PROGRESS REPORT ENDPOINTS
// ==========================================================

// Submit Progress Report
router.post('/progress-report', upload.single('report_file'), async (req, res) => {
  console.log('=== PROGRESS REPORT SUBMISSION ===');
  
  const {
    op_number,
    case_name,
    age_gender,
    device,
    supervisor_name,
    email
  } = req.body;

  // Validation
  if (!op_number || !case_name || !age_gender || !device || !supervisor_name || !email) {
    return res.status(400).json({
      message: 'All fields are required including email.'
    });
  }

  if (!req.file) {
    return res.status(400).json({
      message: 'Progress report file is required.'
    });
  }

  try {
    // Insert into database
    const insertQuery = `
      INSERT INTO progress_reports (
        op_number, case_name, age_gender, device, 
        supervisor_name, report_file, file_name, 
        file_size, file_mime_type, email
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *;
    `;

    const values = [
      op_number,
      case_name,
      age_gender,
      device,
      supervisor_name,
      req.file.buffer,
      req.file.originalname,
      req.file.size,
      req.file.mimetype,
      email
    ];

    const result = await dbQuery(insertQuery, values);

    // --- Prepare attachment data ---
    const attachmentData = {
        buffer: req.file.buffer,
        filename: req.file.originalname,
        mimetype: req.file.mimetype,
    };
    // --- End attachment data ---
    
    // Send email with attachment
    const emailSent = await sendReportEmail(
        email, 
        'Progress Report', 
        {
            op_number,
            case_name,
            age_gender,
            device,
            supervisor_name
        },
        attachmentData // Pass the attachment
    );

    console.log(`✅ Progress report submitted successfully for ${case_name}`);
    
    res.status(201).json({
      message: 'Progress report submitted successfully!' + (emailSent ? ' Confirmation email sent.' : ' But failed to send email.'),
      data: result[0],
      emailSent: emailSent
    });

  } catch (error) {
    console.error('❌ Error submitting progress report:', error);
    res.status(500).json({
      message: 'Failed to submit progress report.',
      error: error.message
    });
  }
});

// ==========================================================
// GET ENDPOINTS FOR REPORTS (Optional - for viewing reports)
// ==========================================================

// Get Pre-therapy Reports
router.get('/pretherapy', async (req, res) => {
  try {
    const reports = await dbQuery(`
      SELECT id, op_number, case_name, student_clinician, supervisor, 
             age_gender, languages, device, file_name, file_size, 
             email, submitted_at
      FROM pretherapy_reports 
      ORDER BY submitted_at DESC
    `);
    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching pre-therapy reports', error: error.message });
  }
});

// Get Lesson Plans
router.get('/lesson-plan', async (req, res) => {
  try {
    const reports = await dbQuery(`
      SELECT id, op_number, case_name, age_gender, device, 
             supervisor_name, file_name, file_size, email, submitted_at
      FROM lesson_plans 
      ORDER BY submitted_at DESC
    `);
    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching lesson plans', error: error.message });
  }
});

// Get Progress Reports
router.get('/progress-report', async (req, res) => {
  try {
    const reports = await dbQuery(`
      SELECT id, op_number, case_name, age_gender, device, 
             supervisor_name, file_name, file_size, email, submitted_at
      FROM progress_reports 
      ORDER BY submitted_at DESC
    `);
    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching progress reports', error: error.message });
  }
});

// Download Report File
router.get('/download/:type/:id', async (req, res) => {
  const { type, id } = req.params;
  
  let tableName;
  switch (type) {
    case 'pretherapy': tableName = 'pretherapy_reports'; break;
    case 'lesson-plan': tableName = 'lesson_plans'; break;
    case 'progress-report': tableName = 'progress_reports'; break;
    default: return res.status(400).json({ message: 'Invalid report type' });
  }

  try {
    const result = await dbQuery(
      `SELECT report_file, file_name, file_mime_type FROM ${tableName} WHERE id = $1`,
      [id]
    );

    if (result.length === 0) {
      return res.status(404).json({ message: 'Report not found' });
    }

    const { report_file, file_name, file_mime_type } = result[0];

    res.setHeader('Content-Type', file_mime_type);
    res.setHeader('Content-Disposition', `attachment; filename="${file_name}"`);
    res.send(report_file);

  } catch (error) {
    res.status(500).json({ message: 'Error downloading file', error: error.message });
  }
});

module.exports = router;