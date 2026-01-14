const express = require('express');
const multer = require('multer');
const path = require('path');
const pool = require('../db');
const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadPath = 'uploads/';
    if (file.fieldname === 'videoFile') {
      uploadPath += 'therapy-videos/';
    } else if (file.fieldname === 'lessonPlanFile') {
      uploadPath += 'lesson-plans/';
    } else if (file.fieldname === 'reportFile') {
      uploadPath += 'progress-reports/';
    }
    
    // Create directory if it doesn't exist
    const fs = require('fs');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 100 * 1024 * 1024 // 100MB limit for videos
  }
});

// ==================== STUDENT ROUTES ====================

// Get all students
router.get('/students', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM listening_training_unit 
       WHERE record_type = 'student' 
       ORDER BY created_at DESC`
    );
    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({ 
      success: false,
      error: 'Internal server error' 
    });
  }
});

// Create new student
router.post('/students', async (req, res) => {
  try {
    const {
      name,
      id: student_id,
      course,
      year,
      session,
      languages,
      startDate,
      endDate
    } = req.body;

    // Convert languages array to string if it's an array
    const languagesValue = Array.isArray(languages) ? languages.join(', ') : languages;

    const result = await pool.query(
      `INSERT INTO listening_training_unit 
       (record_type, name, student_id, course, year, session, languages, start_date, end_date)
       VALUES ('student', $1, $2, $3, $4, $5, $6, $7, $8) 
       RETURNING *`,
      [name, student_id, course, year, session, languagesValue, startDate, endDate]
    );

    res.status(201).json({
      success: true,
      message: 'Student created successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error creating student:', error);
    
    if (error.code === '23505') {
      return res.status(400).json({ 
        success: false,
        error: 'Student ID already exists' 
      });
    }
    
    res.status(500).json({ 
      success: false,
      error: 'Internal server error' 
    });
  }
});

// Update student
router.put('/students/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      id: student_id,
      course,
      year,
      session,
      languages,
      startDate,
      endDate
    } = req.body;

    const languagesValue = Array.isArray(languages) ? languages.join(', ') : languages;

    const result = await pool.query(
      `UPDATE listening_training_unit 
       SET name = $1, student_id = $2, course = $3, year = $4, session = $5, 
           languages = $6, start_date = $7, end_date = $8, updated_at = CURRENT_TIMESTAMP
       WHERE id = $9 AND record_type = 'student'
       RETURNING *`,
      [name, student_id, course, year, session, languagesValue, startDate, endDate, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ 
        success: false,
        error: 'Student not found' 
      });
    }

    res.json({
      success: true,
      message: 'Student updated successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating student:', error);
    res.status(500).json({ 
      success: false,
      error: 'Internal server error' 
    });
  }
});

// Delete student
router.delete('/students/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query(
      `DELETE FROM listening_training_unit 
       WHERE id = $1 AND record_type = 'student' 
       RETURNING *`, 
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ 
        success: false,
        error: 'Student not found' 
      });
    }

    res.json({ 
      success: true,
      message: 'Student deleted successfully' 
    });
  } catch (error) {
    console.error('Error deleting student:', error);
    res.status(500).json({ 
      success: false,
      error: 'Internal server error' 
    });
  }
});

// ==================== SUPERVISOR ROUTES ====================

// Get all supervisors
router.get('/supervisors', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM listening_training_unit 
       WHERE record_type = 'supervisor' 
       ORDER BY created_at DESC`
    );
    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error fetching supervisors:', error);
    res.status(500).json({ 
      success: false,
      error: 'Internal server error' 
    });
  }
});

// Create new supervisor
router.post('/supervisors', async (req, res) => {
  try {
    const { name, languages } = req.body;

    const languagesValue = Array.isArray(languages) ? languages.join(', ') : languages;

    const result = await pool.query(
      `INSERT INTO listening_training_unit (record_type, name, languages)
       VALUES ('supervisor', $1, $2) 
       RETURNING *`,
      [name, languagesValue]
    );

    res.status(201).json({
      success: true,
      message: 'Supervisor added successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error creating supervisor:', error);
    res.status(500).json({ 
      success: false,
      error: 'Internal server error' 
    });
  }
});

// Delete supervisor
router.delete('/supervisors/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query(
      `DELETE FROM listening_training_unit 
       WHERE id = $1 AND record_type = 'supervisor' 
       RETURNING *`, 
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ 
        success: false,
        error: 'Supervisor not found' 
      });
    }

    res.json({ 
      success: true,
      message: 'Supervisor deleted successfully' 
    });
  } catch (error) {
    console.error('Error deleting supervisor:', error);
    res.status(500).json({ 
      success: false,
      error: 'Internal server error' 
    });
  }
});

// ==================== THERAPY SLOTS ROUTES ====================

// Get all therapy slots
router.get('/therapy-slots', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM listening_training_unit 
       WHERE record_type = 'therapy_slot' 
       ORDER BY created_at DESC`
    );
    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error fetching therapy slots:', error);
    res.status(500).json({ 
      success: false,
      error: 'Internal server error' 
    });
  }
});

// Create new therapy slot
router.post('/therapy-slots', async (req, res) => {
  try {
    const {
      unit,
      id: client_id,
      client: client_name,
      diagnosis,
      device,
      language,
      session: session_type,
      supervisor: supervisor_name,
      clinicianCourse,
      clinicianYear,
      clinicianName,
      room,
      fromDate,
      toDate,
      days,
      timings
    } = req.body;

    const result = await pool.query(
      `INSERT INTO listening_training_unit (
        record_type, unit, client_id, client_name, diagnosis, device, language, 
        session_type, supervisor_name, clinician_course, clinician_year, 
        clinician_name, room, from_date, to_date, days, timings
      ) VALUES ('therapy_slot', $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16) 
      RETURNING *`,
      [
        unit, client_id, client_name, diagnosis, device, language, session_type,
        supervisor_name, clinicianCourse, clinicianYear, clinicianName, room,
        fromDate, toDate, days, timings
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Therapy slot created successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error creating therapy slot:', error);
    res.status(500).json({ 
      success: false,
      error: 'Internal server error' 
    });
  }
});

// ==================== THERAPY VIDEO ROUTES ====================

// Get all therapy videos
router.get('/therapy-videos', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM listening_training_unit 
       WHERE record_type = 'therapy_video' 
       ORDER BY created_at DESC`
    );
    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error fetching therapy videos:', error);
    res.status(500).json({ 
      success: false,
      error: 'Internal server error' 
    });
  }
});

// Upload therapy video
router.post('/therapy-videos', upload.single('videoFile'), async (req, res) => {
  try {
    const {
      opNumber,
      caseName,
      studentClinician,
      date,
      description
    } = req.body;

    const video_path = req.file ? req.file.path : null;

    const result = await pool.query(
      `INSERT INTO listening_training_unit 
       (record_type, op_number, case_name, student_clinician, video_date, video_path, description)
       VALUES ('therapy_video', $1, $2, $3, $4, $5, $6) 
       RETURNING *`,
      [opNumber, caseName, studentClinician, date, video_path, description]
    );

    res.status(201).json({
      success: true,
      message: 'Therapy video uploaded successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error uploading therapy video:', error);
    res.status(500).json({ 
      success: false,
      error: 'Internal server error' 
    });
  }
});

// ==================== REPORT SUBMISSION ROUTES ====================

// Pretherapy Reports
router.get('/reports/pretherapy', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM listening_training_unit 
       WHERE record_type = 'pretherapy' 
       ORDER BY created_at DESC`
    );
    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error fetching pretherapy reports:', error);
    res.status(500).json({ 
      success: false,
      error: 'Internal server error' 
    });
  }
});

router.post('/reports/pretherapy', async (req, res) => {
  try {
    const {
      opNumber,
      caseName,
      studentClinician,
      supervisor,
      ageGender,
      language,
      device,
      time,
      days,
      roomNo
    } = req.body;

    const result = await pool.query(
      `INSERT INTO listening_training_unit (
        record_type, op_number, case_name, student_clinician, supervisor_name, 
        age_gender, language, device, time_slot, days, room_no
      ) VALUES ('pretherapy', $1, $2, $3, $4, $5, $6, $7, $8, $9, $10) 
      RETURNING *`,
      [opNumber, caseName, studentClinician, supervisor, ageGender,
       language, device, time, days, roomNo]
    );

    res.status(201).json({
      success: true,
      message: 'Pretherapy report submitted successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error submitting pretherapy report:', error);
    res.status(500).json({ 
      success: false,
      error: 'Internal server error' 
    });
  }
});

// Lesson Plans
router.get('/reports/lesson-plans', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM listening_training_unit 
       WHERE record_type = 'lesson_plan' 
       ORDER BY created_at DESC`
    );
    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error fetching lesson plans:', error);
    res.status(500).json({ 
      success: false,
      error: 'Internal server error' 
    });
  }
});

router.post('/reports/lesson-plans', upload.single('lessonPlanFile'), async (req, res) => {
  try {
    const {
      opNumber,
      caseName,
      ageGender,
      device,
      supervisorName,
      time,
      days,
      roomNo
    } = req.body;

    const file_path = req.file ? req.file.path : null;

    const result = await pool.query(
      `INSERT INTO listening_training_unit (
        record_type, op_number, case_name, age_gender, device,
        supervisor_name, time_slot, days, room_no, file_path
      ) VALUES ('lesson_plan', $1, $2, $3, $4, $5, $6, $7, $8, $9) 
      RETURNING *`,
      [opNumber, caseName, ageGender, device, supervisorName, time, days, roomNo, file_path]
    );

    res.status(201).json({
      success: true,
      message: 'Lesson plan submitted successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error submitting lesson plan:', error);
    res.status(500).json({ 
      success: false,
      error: 'Internal server error' 
    });
  }
});

// Progress Reports
router.get('/reports/progress-reports', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM listening_training_unit 
       WHERE record_type = 'progress_report' 
       ORDER BY created_at DESC`
    );
    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error fetching progress reports:', error);
    res.status(500).json({ 
      success: false,
      error: 'Internal server error' 
    });
  }
});

router.post('/reports/progress-reports', upload.single('reportFile'), async (req, res) => {
  try {
    const {
      opNumber,
      caseName,
      ageGender,
      device,
      supervisorName,
      time,
      days,
      roomNo
    } = req.body;

    const file_path = req.file ? req.file.path : null;

    const result = await pool.query(
      `INSERT INTO listening_training_unit (
        record_type, op_number, case_name, age_gender, device,
        supervisor_name, time_slot, days, room_no, file_path
      ) VALUES ('progress_report', $1, $2, $3, $4, $5, $6, $7, $8, $9) 
      RETURNING *`,
      [opNumber, caseName, ageGender, device, supervisorName, time, days, roomNo, file_path]
    );

    res.status(201).json({
      success: true,
      message: 'Progress report submitted successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error submitting progress report:', error);
    res.status(500).json({ 
      success: false,
      error: 'Internal server error' 
    });
  }
});

// ==================== OVERALL SUBMISSION ROUTE ====================

router.post('/submit-all', upload.fields([
  { name: 'videoFile', maxCount: 1 },
  { name: 'lessonPlanFile', maxCount: 1 },
  { name: 'reportFile', maxCount: 1 }
]), async (req, res) => {
  try {
    const {
      students,
      supervisors,
      therapySlots,
      therapyVideo,
      pretherapy,
      lessonPlan,
      progressReport
    } = req.body;

    const results = {};

    // Submit Students
    if (students && students.length > 0) {
      for (const student of students) {
        if (student.name && student.id) {
          const languagesValue = Array.isArray(student.languages) ? student.languages.join(', ') : student.languages;
          await pool.query(
            `INSERT INTO listening_training_unit 
             (record_type, name, student_id, course, year, session, languages, start_date, end_date)
             VALUES ('student', $1, $2, $3, $4, $5, $6, $7, $8)`,
            [student.name, student.id, student.course, student.year, student.session, languagesValue, student.startDate, student.endDate]
          );
        }
      }
      results.students = { success: true, message: `${students.length} students submitted` };
    }

    // Submit Supervisors
    if (supervisors && supervisors.length > 0) {
      for (const supervisor of supervisors) {
        if (supervisor.name) {
          const languagesValue = Array.isArray(supervisor.languages) ? supervisor.languages.join(', ') : supervisor.languages;
          await pool.query(
            `INSERT INTO listening_training_unit (record_type, name, languages)
             VALUES ('supervisor', $1, $2)`,
            [supervisor.name, languagesValue]
          );
        }
      }
      results.supervisors = { success: true, message: `${supervisors.length} supervisors submitted` };
    }

    // Submit Therapy Slots
    if (therapySlots && therapySlots.unit) {
      await pool.query(
        `INSERT INTO listening_training_unit (
          record_type, unit, client_id, client_name, diagnosis, device, language, 
          session_type, supervisor_name, clinician_course, clinician_year, 
          clinician_name, room, from_date, to_date, days, timings
        ) VALUES ('therapy_slot', $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)`,
        [
          therapySlots.unit, therapySlots.id, therapySlots.client, therapySlots.diagnosis, 
          therapySlots.device, therapySlots.language, therapySlots.session, therapySlots.supervisor,
          therapySlots.clinicianCourse, therapySlots.clinicianYear, therapySlots.clinicianName, 
          therapySlots.room, therapySlots.fromDate, therapySlots.toDate, therapySlots.days, therapySlots.timings
        ]
      );
      results.therapySlots = { success: true, message: 'Therapy slot submitted' };
    }

    // Submit Therapy Video
    if (therapyVideo && therapyVideo.opNumber) {
      const videoFile = req.files && req.files['videoFile'] ? req.files['videoFile'][0] : null;
      const video_path = videoFile ? videoFile.path : null;
      
      await pool.query(
        `INSERT INTO listening_training_unit 
         (record_type, op_number, case_name, student_clinician, video_date, video_path, description)
         VALUES ('therapy_video', $1, $2, $3, $4, $5, $6)`,
        [therapyVideo.opNumber, therapyVideo.caseName, therapyVideo.studentClinician, therapyVideo.date, video_path, therapyVideo.description]
      );
      results.therapyVideo = { success: true, message: 'Therapy video submitted' };
    }

    // Submit Pretherapy
    if (pretherapy && pretherapy.opNumber) {
      await pool.query(
        `INSERT INTO listening_training_unit (
          record_type, op_number, case_name, student_clinician, supervisor_name, 
          age_gender, language, device, time_slot, days, room_no
        ) VALUES ('pretherapy', $1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [pretherapy.opNumber, pretherapy.caseName, pretherapy.studentClinician, pretherapy.supervisor, pretherapy.ageGender,
         pretherapy.language, pretherapy.device, pretherapy.time, pretherapy.days, pretherapy.roomNo]
      );
      results.pretherapy = { success: true, message: 'Pretherapy submitted' };
    }

    // Submit Lesson Plan
    if (lessonPlan && lessonPlan.opNumber) {
      const lessonPlanFile = req.files && req.files['lessonPlanFile'] ? req.files['lessonPlanFile'][0] : null;
      const file_path = lessonPlanFile ? lessonPlanFile.path : null;

      await pool.query(
        `INSERT INTO listening_training_unit (
          record_type, op_number, case_name, age_gender, device,
          supervisor_name, time_slot, days, room_no, file_path
        ) VALUES ('lesson_plan', $1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [lessonPlan.opNumber, lessonPlan.caseName, lessonPlan.ageGender, lessonPlan.device, lessonPlan.supervisorName, lessonPlan.time, lessonPlan.days, lessonPlan.roomNo, file_path]
      );
      results.lessonPlan = { success: true, message: 'Lesson plan submitted' };
    }

    // Submit Progress Report
    if (progressReport && progressReport.opNumber) {
      const reportFile = req.files && req.files['reportFile'] ? req.files['reportFile'][0] : null;
      const file_path = reportFile ? reportFile.path : null;

      await pool.query(
        `INSERT INTO listening_training_unit (
          record_type, op_number, case_name, age_gender, device,
          supervisor_name, time_slot, days, room_no, file_path
        ) VALUES ('progress_report', $1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [progressReport.opNumber, progressReport.caseName, progressReport.ageGender, progressReport.device, progressReport.supervisorName, progressReport.time, progressReport.days, progressReport.roomNo, file_path]
      );
      results.progressReport = { success: true, message: 'Progress report submitted' };
    }

    res.status(201).json({
      success: true,
      message: 'All data submitted successfully',
      data: results
    });
  } catch (error) {
    console.error('Error in overall submission:', error);
    res.status(500).json({ 
      success: false,
      error: 'Internal server error in overall submission' 
    });
  }
});

// Health check endpoint
router.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ 
      success: true,
      message: 'Listening Training Unit API is running',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: 'Database connection failed' 
    });
  }
});

module.exports = router;