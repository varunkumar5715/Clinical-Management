const express = require('express');
const router = express.Router();
const multer = require('multer');
const nodemailer = require('nodemailer');
const path = require('path');
const pool = require('../db');
require('dotenv').config();

// --- Multer Configuration ---
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        // Ensure the 'uploads/' directory exists
        cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const upload = multer({
    storage: storage,
    fileFilter: function (req, file, cb) {
        const filetypes = /pdf|doc|docx|txt/;
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = filetypes.test(file.mimetype);

        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Only PDF, DOC, DOCX, and TXT files are allowed'));
        }
    },
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

// --- Nodemailer Configuration & Helpers ---

const createTransporter = () => {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS || !process.env.SMTP_HOST) {
        console.error('❌ Email credentials (SMTP_USER, SMTP_PASS, or SMTP_HOST) are missing or .env file failed to load.');
        return null;
    }

    try {
        // 💡 IMPORTANT FIX: Remove spaces from the app password string
        const cleanPass = process.env.SMTP_PASS.replace(/\s/g, '');

        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: process.env.SMTP_PORT || 587,
            secure: process.env.SMTP_SECURE === 'true',
            auth: {
                user: process.env.SMTP_USER,
                pass: cleanPass // Use the cleaned password
            }
        });

        console.log('✅ Email transporter created successfully');
        return transporter;
    } catch (error) {
        console.error('❌ Error creating email transporter:', error);
        return null;
    }
};

const transporter = createTransporter();

const sendEmail = async (mailOptions) => {
    if (!transporter) {
        console.error('❌ Email transporter not available. Cannot send email.');
        return false;
    }

    try {
        await transporter.verify();
        console.log('✅ Email server is ready to take messages');

        const result = await transporter.sendMail(mailOptions);
        console.log('✅ Email sent successfully:', result.messageId);
        return true;
    } catch (error) {
        console.error('❌ Error sending email:', error.message);
        return false;
    }
};

// --- Supervisor Pretherapy Route (Database Fix Applied) ---

router.post('/supervisor-pretherapy', upload.single('pretherapy_file'), async (req, res) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const { op_number, case_name, age, language, device, student_name, email } = req.body;

        // Validate required fields
        if (!op_number || !case_name || !age || !language || !device || !student_name || !email || !req.file) {
            await client.query('ROLLBACK');
            return res.status(400).json({
                success: false,
                message: 'All fields and pretherapy file are required'
            });
        }

        const filePath = req.file.path;
        const originalFileName = req.file.originalname;
        const fileSize = req.file.size;

        // 💡 SQL FIX: Double-quoted identifiers and minified query to prevent hidden characters
        const insertQuery = `INSERT INTO "supervisor_pretherapy" ("op_number", "case_name", "age", "language", "device", "student_name", "email", "pretherapy_file_path", "original_file_name", "file_size") VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id`;

        const values = [op_number, case_name, age, language, device, student_name, email, filePath, originalFileName, fileSize];
        const result = await client.query(insertQuery, values);

        // Prepare email content
        const mailOptions = {
            from: process.env.SMTP_FROM,
            to: email,
            subject: 'Supervisor Pretherapy Submission - Confirmation',
            html: `
        <h2>Supervisor Pretherapy Submission Confirmation</h2>
        <p>Your pretherapy submission has been received successfully.</p>
     <h3>Submission Details:</h3>
 <ul>
 <li><strong>Submission ID:</strong> ${result.rows[0].id}</li>
          <li><strong>OP Number:</strong> ${op_number}</li>
          <li><strong>Case Name:</strong> ${case_name}</li>
          <li><strong>Age:</strong> ${age}</li>
          <li><strong>Language:</strong> ${language}</li>
          <li><strong>Device:</strong> ${device}</li>
          <li><strong>Student Name:</strong> ${student_name}</li>
          <li><strong>Submitted To:</strong> ${email}</li>
          <li><strong>File Name:</strong> ${originalFileName}</li>
        </ul>
        <p><strong>Submission Time:</strong> ${new Date().toLocaleString()}</p>
        <br/>
        <p>Thank you for your submission.</p>
      `,
            attachments: [{ filename: originalFileName, path: filePath }]
        };

        // Send email
        const emailSent = await sendEmail(mailOptions);

        await client.query('COMMIT');

        res.status(200).json({
            success: true,
            message: `Supervisor pretherapy submitted successfully${emailSent ? ' and email sent' : ' but email notification failed'}`,
            submissionId: result.rows[0].id,
            emailSent: emailSent
        });

    } catch (error) {
        await client.query('ROLLBACK');
        console.error('❌ Error in supervisor pretherapy:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error: ' + error.message
        });
    } finally {
        client.release();
    }
});

// --- Supervisor Lesson Plan Route (Database Fix Applied) ---

router.post('/supervisor-lesson-plans', upload.single('lesson_plan_file'), async (req, res) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const { op_number, case_name, age, device, student_name, email } = req.body;

        // Validate required fields
        if (!op_number || !case_name || !age || !device || !student_name || !email || !req.file) {
            await client.query('ROLLBACK');
            return res.status(400).json({
                success: false,
                message: 'All fields and lesson plan file are required'
            });
        }

        const filePath = req.file.path;
        const originalFileName = req.file.originalname;
        const fileSize = req.file.size;

        // 💡 SQL FIX: Double-quoted identifiers and minified query
        const insertQuery = `INSERT INTO "supervisor_lesson_plans" ("op_number", "case_name", "age", "device", "student_name", "email", "lesson_plan_file_path", "original_file_name", "file_size") VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`;

        const values = [op_number, case_name, age, device, student_name, email, filePath, originalFileName, fileSize];
        const result = await client.query(insertQuery, values);

        // Prepare email content
        const mailOptions = {
            from: process.env.SMTP_FROM,
            to: email,
            subject: 'Supervisor Lesson Plan Submission - Confirmation',
            html: `
        <h2>Supervisor Lesson Plan Submission Confirmation</h2>
        <p>Your lesson plan submission has been received successfully.</p>
        <h3>Submission Details:</h3>
        <ul>
          <li><strong>Submission ID:</strong> ${result.rows[0].id}</li>
          <li><strong>OP Number:</strong> ${op_number}</li>
          <li><strong>Case Name:</strong> ${case_name}</li>
          <li><strong>Age:</strong> ${age}</li>
          <li><strong>Device:</strong> ${device}</li>
          <li><strong>Student Name:</strong> ${student_name}</li>
          <li><strong>Submitted To:</strong> ${email}</li>
          <li><strong>File Name:</strong> ${originalFileName}</li>
        </ul>
        <p><strong>Submission Time:</strong> ${new Date().toLocaleString()}</p>
        <br/>
        <p>Thank you for your submission.</p>
      `,
            attachments: [{ filename: originalFileName, path: filePath }]
        };

        // Send email
        const emailSent = await sendEmail(mailOptions);

        await client.query('COMMIT');

        res.status(200).json({
            success: true,
            message: `Supervisor lesson plan submitted successfully${emailSent ? ' and email sent' : ' but email notification failed'}`,
            submissionId: result.rows[0].id,
            emailSent: emailSent
        });

    } catch (error) {
        await client.query('ROLLBACK');
        console.error('❌ Error in supervisor lesson plan:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error: ' + error.message
        });
    } finally {
        client.release();
    }
});

// --- Supervisor Progress Report Route (Database Fix Applied) ---

router.post('/supervisor-progress-reports', upload.single('report_file'), async (req, res) => {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const { op_number, case_name, age, device, student_name, email } = req.body;

        // Validate required fields
        if (!op_number || !case_name || !age || !device || !student_name || !email || !req.file) {
            await client.query('ROLLBACK');
            return res.status(400).json({
                success: false,
                message: 'All fields and progress report file are required'
            });
        }

        const filePath = req.file.path;
        const originalFileName = req.file.originalname;
        const fileSize = req.file.size;

        // 💡 SQL FIX: Double-quoted identifiers and minified query
        const insertQuery = `INSERT INTO "supervisor_progress_reports" ("op_number", "case_name", "age", "device", "student_name", "email", "report_file_path", "original_file_name", "file_size") VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`;

        const values = [op_number, case_name, age, device, student_name, email, filePath, originalFileName, fileSize];
        const result = await client.query(insertQuery, values);

        // Prepare email content
        const mailOptions = {
            from: process.env.SMTP_FROM,
            to: email,
            subject: 'Supervisor Progress Report Submission - Confirmation',
            html: `
        <h2>Supervisor Progress Report Submission Confirmation</h2>
        <p>Your progress report submission has been received successfully.</p>
        <h3>Submission Details:</h3>
        <ul>
          <li><strong>Submission ID:</strong> ${result.rows[0].id}</li>
          <li><strong>OP Number:</strong> ${op_number}</li>
          <li><strong>Case Name:</strong> ${case_name}</li>
          <li><strong>Age:</strong> ${age}</li>
          <li><strong>Device:</strong> ${device}</li>
          <li><strong>Student Name:</strong> ${student_name}</li>
          <li><strong>Submitted To:</strong> ${email}</li>
          <li><strong>File Name:</strong> ${originalFileName}</li>
        </ul>
        <p><strong>Submission Time:</strong> ${new Date().toLocaleString()}</p>
        <br/>
        <p>Thank you for your submission.</p>
      `,
            attachments: [{ filename: originalFileName, path: filePath }]
        };

        // Send email
        const emailSent = await sendEmail(mailOptions);

        await client.query('COMMIT');

        res.status(200).json({
            success: true,
            message: `Supervisor progress report submitted successfully${emailSent ? ' and email sent' : ' but email notification failed'}`,
            submissionId: result.rows[0].id,
            emailSent: emailSent
        });

    } catch (error) {
        await client.query('ROLLBACK');
        console.error('❌ Error in supervisor progress report:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error: ' + error.message
        });
    } finally {
        client.release();
    }
});

module.exports = router;