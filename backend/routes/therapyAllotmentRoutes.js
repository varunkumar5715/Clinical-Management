// // ./routes/therapyAllotmentRoutes.js
// const express = require('express');
// const router = express.Router();
// const pool = require('../db');

// // Utility function for consistent DB queries
// const dbQuery = async (text, params) => {
//     try {
//         const res = await pool.query(text, params);
//         return res.rows;
//     } catch (err) {
//         console.error('DB Query Error:', err.message, 'Query:', text);
//         if (err.code) {
//             console.error('PostgreSQL Error Code:', err.code);
//         }
//         throw err;
//     }
// };

// // ==========================================================
// // A. STUDENT (CLINICIAN) ENDPOINTS - Base path: /api/therapy/students
// // ==========================================================

// // 1. GET ALL STUDENTS
// router.get('/students', async (req, res) => {
//     console.log('=== GET ALL STUDENTS REQUEST ===');
//     try {
//         const students = await dbQuery('SELECT * FROM students ORDER BY name ASC');
//         console.log(`✅ Found ${students.length} students`);
//         res.status(200).json(students);
//     } catch (error) {
//         console.error('❌ Error fetching students:', error);
//         res.status(500).json({ message: 'Failed to fetch students.', error: error.message });
//     }
// });

// // 2. POST (ADD) NEW STUDENT
// router.post('/students', async (req, res) => {
//     console.log('=== ADD STUDENT REQUEST ===');
//     console.log('Request Body:', JSON.stringify(req.body, null, 2));
    
//     const { student_id, name, course, year, session, start_date, end_date, languages } = req.body;

//     if (!student_id || !name || !course || !year) {
//         console.log('❌ Missing essential student fields');
//         return res.status(400).json({ message: 'Missing essential student fields: Student ID, name, course, and year.' });
//     }

//     try {
//         const insertQuery = `
//             INSERT INTO students (student_id, name, course, year, session, start_date, end_date, languages)
//             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
//             RETURNING *;
//         `;
//         const newStudent = await dbQuery(insertQuery, [student_id, name, course, year, session, start_date, end_date, languages]);
//         console.log(`✅ Student added successfully: ${newStudent[0].name}`);
//         res.status(201).json({ message: 'Student added successfully', data: newStudent[0] });
//     } catch (error) {
//         console.error('❌ Error adding student:', error);
//         if (error.code === '23505') {
//             return res.status(400).json({ message: 'A student with this Student ID or Name already exists.' });
//         }
//         res.status(500).json({ message: 'Failed to add student.', error: error.message });
//     }
// });

// // 3. PUT (UPDATE) EXISTING STUDENT 
// router.put('/students/:id', async (req, res) => {
//     console.log('=== UPDATE STUDENT REQUEST ===');
//     console.log('Student ID:', req.params.id);
//     console.log('Request Body:', JSON.stringify(req.body, null, 2));
    
//     const studentId = req.params.id;
//     const { student_id, name, course, year, session, start_date, end_date, languages } = req.body;
    
//     if (!student_id || !name || !course || !year) {
//         console.log('❌ Missing essential student fields for update');
//         return res.status(400).json({ message: 'Missing essential student fields for update.' });
//     }

//     try {
//         const updateQuery = `
//             UPDATE students
//             SET student_id = $1, name = $2, course = $3, year = $4, session = $5, start_date = $6, end_date = $7, languages = $8
//             WHERE id = $9
//             RETURNING *;
//         `;
//         const updatedStudent = await dbQuery(updateQuery, [student_id, name, course, year, session, start_date, end_date, languages, studentId]);

//         if (updatedStudent.length === 0) {
//             console.log('❌ Student not found for update');
//             return res.status(404).json({ message: 'Student not found for update.' });
//         }
//         console.log(`✅ Student updated successfully: ${updatedStudent[0].name}`);
//         res.status(200).json({ message: 'Student updated successfully', data: updatedStudent[0] });
//     } catch (error) {
//         console.error('❌ Error updating student:', error);
//         if (error.code === '23505') { 
//             return res.status(400).json({ message: 'Update failed: A student with this ID or Name already exists.' });
//         }
//         res.status(500).json({ message: 'Failed to update student.', error: error.message });
//     }
// });

// // 4. DELETE STUDENT
// router.delete('/students/:id', async (req, res) => {
//     console.log('=== DELETE STUDENT REQUEST ===');
//     console.log('Student ID:', req.params.id);
    
//     const studentId = req.params.id;

//     try {
//         const deleteQuery = 'DELETE FROM students WHERE id = $1 RETURNING *;';
//         const deletedStudent = await dbQuery(deleteQuery, [studentId]);

//         if (deletedStudent.length === 0) {
//             console.log('❌ Student not found for deletion');
//             return res.status(404).json({ message: 'Student not found.' });
//         }
//         console.log(`✅ Student deleted successfully: ${deletedStudent[0].name}`);
//         res.status(200).json({ message: 'Student deleted successfully', data: deletedStudent[0] });
//     } catch (error) {
//         console.error('❌ Error deleting student:', error);
//         if (error.code === '23503') { 
//             return res.status(400).json({ message: 'Cannot delete student. They are currently assigned to one or more therapy slots.' });
//         }
//         res.status(500).json({ message: 'Failed to delete student.', error: error.message });
//     }
// });

// // ==========================================================
// // B. SUPERVISOR ENDPOINTS - Base path: /api/therapy/supervisors
// // ==========================================================

// // 5. GET ALL SUPERVISORS
// router.get('/supervisors', async (req, res) => {
//     console.log('=== GET ALL SUPERVISORS REQUEST ===');
//     try {
//         const supervisors = await dbQuery('SELECT * FROM supervisors ORDER BY name ASC');
//         console.log(`✅ Found ${supervisors.length} supervisors`);
//         res.status(200).json(supervisors);
//     } catch (error) {
//         console.error('❌ Error fetching supervisors:', error);
//         res.status(500).json({ message: 'Failed to fetch supervisors.', error: error.message });
//     }
// });

// // 6. POST (ADD) NEW SUPERVISOR
// router.post('/supervisors', async (req, res) => {
//     console.log('=== ADD SUPERVISOR REQUEST ===');
//     console.log('Request Body:', JSON.stringify(req.body, null, 2));
    
//     const { name, languages } = req.body;

//     if (!name) {
//         console.log('❌ Missing supervisor name');
//         return res.status(400).json({ message: 'Missing required supervisor field: name.' });
//     }

//     try {
//         const insertQuery = `
//             INSERT INTO supervisors (name, languages)
//             VALUES ($1, $2)
//             RETURNING *;
//         `;
//         const newSupervisor = await dbQuery(insertQuery, [name, languages]);
//         console.log(`✅ Supervisor added successfully: ${newSupervisor[0].name}`);
//         res.status(201).json({ message: 'Supervisor added successfully', data: newSupervisor[0] });
//     } catch (error) {
//         console.error('❌ Error adding supervisor:', error);
//         if (error.code === '23505') {
//             return res.status(400).json({ message: 'A supervisor with this name already exists.' });
//         }
//         res.status(500).json({ message: 'Failed to add supervisor.', error: error.message });
//     }
// });

// // 7. PUT (UPDATE) EXISTING SUPERVISOR
// router.put('/supervisors/:id', async (req, res) => {
//     console.log('=== UPDATE SUPERVISOR REQUEST ===');
//     console.log('Supervisor ID:', req.params.id);
//     console.log('Request Body:', JSON.stringify(req.body, null, 2));
    
//     const supervisorId = req.params.id;
//     const { name, languages } = req.body;

//     if (!name) {
//         console.log('❌ Missing supervisor name for update');
//         return res.status(400).json({ message: 'Missing required supervisor field: name.' });
//     }

//     try {
//         const updateQuery = `
//             UPDATE supervisors
//             SET name = $1, languages = $2
//             WHERE id = $3
//             RETURNING *;
//         `;
//         const updatedSupervisor = await dbQuery(updateQuery, [name, languages, supervisorId]);

//         if (updatedSupervisor.length === 0) {
//             console.log('❌ Supervisor not found for update');
//             return res.status(404).json({ message: 'Supervisor not found for update.' });
//         }
//         console.log(`✅ Supervisor updated successfully: ${updatedSupervisor[0].name}`);
//         res.status(200).json({ message: 'Supervisor updated successfully', data: updatedSupervisor[0] });
//     } catch (error) {
//         console.error('❌ Error updating supervisor:', error);
//         if (error.code === '23505') { 
//             return res.status(400).json({ message: 'Update failed: A supervisor with this name already exists.' });
//         }
//         res.status(500).json({ message: 'Failed to update supervisor.', error: error.message });
//     }
// });

// // 8. DELETE SUPERVISOR
// router.delete('/supervisors/:id', async (req, res) => {
//     console.log('=== DELETE SUPERVISOR REQUEST ===');
//     console.log('Supervisor ID:', req.params.id);
    
//     const supervisorId = req.params.id;

//     try {
//         const deleteQuery = 'DELETE FROM supervisors WHERE id = $1 RETURNING *;';
//         const deletedSupervisor = await dbQuery(deleteQuery, [supervisorId]);

//         if (deletedSupervisor.length === 0) {
//             console.log('❌ Supervisor not found for deletion');
//             return res.status(404).json({ message: 'Supervisor not found.' });
//         }
//         console.log(`✅ Supervisor deleted successfully: ${deletedSupervisor[0].name}`);
//         res.status(200).json({ message: 'Supervisor deleted successfully', data: deletedSupervisor[0] });
//     } catch (error) {
//         console.error('❌ Error deleting supervisor:', error);
//         if (error.code === '23503') { 
//             return res.status(400).json({ message: 'Cannot delete supervisor. They are currently assigned to one or more therapy slots.' });
//         }
//         res.status(500).json({ message: 'Failed to delete supervisor.', error: error.message });
//     }
// });

// // ==========================================================
// // C. THERAPY SLOT ENDPOINTS - Base path: /api/therapy/slot
// // ==========================================================

// // 9. POST - Save Therapy Slot Allotment (WITH CONFLICT CHECKING)
// router.post('/slot', async (req, res) => {
//     console.log('=== THERAPY SLOT REQUEST RECEIVED ===');
//     console.log('Request Body:', JSON.stringify(req.body, null, 2));
    
//     const { 
//         unit, client_id, client_name, diagnosis, device, language, 
//         supervisor_name, clinicianCourse, clinicianYear, clinicianName, room,
//         fromDate, toDate, days_config, timings, session
//     } = req.body;

//     // Log all received fields
//     console.log('Parsed fields:');
//     console.log('- unit:', unit);
//     console.log('- client_id:', client_id);
//     console.log('- client_name:', client_name);
//     console.log('- clinicianName:', clinicianName);
//     console.log('- room:', room);
//     console.log('- days_config:', days_config);
//     console.log('- timings:', timings);
//     console.log('- fromDate:', fromDate);
//     console.log('- toDate:', toDate);
//     console.log('- language:', language);
//     console.log('- supervisor_name:', supervisor_name);
//     console.log('- clinicianCourse:', clinicianCourse);
//     console.log('- clinicianYear:', clinicianYear);
//     console.log('- diagnosis:', diagnosis);
//     console.log('- device:', device);
//     console.log('- session:', session);

//     // A. Basic Validation - Check essential fields
//     const essentialFields = [
//         { field: unit, name: 'unit' },
//         { field: client_id, name: 'client_id' },
//         { field: clinicianName, name: 'clinicianName' },
//         { field: room, name: 'room' },
//         { field: days_config, name: 'days_config' },
//         { field: timings, name: 'timings' },
//         { field: fromDate, name: 'fromDate' },
//         { field: toDate, name: 'toDate' },
//         { field: language, name: 'language' }
//     ];

//     const missingFields = essentialFields.filter(item => !item.field || (Array.isArray(item.field) && item.field.length === 0));
    
//     if (missingFields.length > 0) {
//         console.log('❌ Missing essential fields:', missingFields.map(f => f.name).join(', '));
//         return res.status(400).json({ 
//             message: 'Missing essential fields for therapy slot.',
//             missingFields: missingFields.map(f => f.name)
//         });
//     }

//     try {
//         // B. CONFLICT CHECK QUERY
//         console.log('🔍 Checking for schedule conflicts...');
//         const conflictQuery = `
//             SELECT 
//                 id, clinician_name, supervisor_name, room
//             FROM
//                 therapy_slots
//             WHERE
//                 days_config = $1 
//                 AND timings = $2 
//                 AND from_date <= $4 
//                 AND to_date >= $3
//                 AND
//                 (
//                     clinician_name = $5 
//                     OR supervisor_name = $6 
//                     OR room = $7
//                 )
//             LIMIT 1;
//         `;
        
//         const conflictValues = [
//             days_config, 
//             timings, 
//             fromDate, 
//             toDate,   
//             clinicianName, 
//             supervisor_name, 
//             room 
//         ];

//         console.log('Conflict check values:', conflictValues);
//         const conflictResult = await dbQuery(conflictQuery, conflictValues); 
        
//         // C. Handle Conflict
//         if (conflictResult.length > 0) {
//             const conflictRow = conflictResult[0];
//             let conflictSubject = 'A resource'; 
            
//             if (conflictRow.clinician_name === clinicianName) {
//                 conflictSubject = `Clinician: ${clinicianName}`;
//             } else if (conflictRow.supervisor_name === supervisor_name) {
//                 conflictSubject = `Supervisor: ${supervisor_name}`;
//             } else if (conflictRow.room === room) {
//                 conflictSubject = `Room: ${room}`;
//             }

//             console.log(`⚠️ Conflict detected: ${conflictSubject} already booked.`);
//             return res.status(409).json({ 
//                 message: `Schedule Conflict: ${conflictSubject} is already booked for ${days_config} at ${timings} during the requested dates.`,
//                 conflict_id: conflictRow.id
//             });
//         }
        
//         console.log('✅ No conflicts found. Proceeding with insertion...');
        
//         // D. No Conflict: Proceed with Insertion
//         const slotQuery = `
//             INSERT INTO therapy_slots (
//                 unit, client_id, client_name, diagnosis, device, language, 
//                 supervisor_name, clinician_course, clinician_year, clinician_name, room,
//                 from_date, to_date, days_config, timings, session
//             )
//             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
//             RETURNING id;
//         `;
//         const values = [
//             unit, client_id, client_name, diagnosis, device, language, 
//             supervisor_name, clinicianCourse, clinicianYear, clinicianName, room,
//             fromDate, toDate, days_config, timings, session
//         ];

//         console.log('Insertion values:', values);
//         const result = await dbQuery(slotQuery, values);
//         console.log(`✅ Therapy slot saved successfully with ID: ${result[0].id}`);
        
//         res.status(201).json({ message: `Therapy slot for Client ID: ${client_id} saved successfully.` });
//     } catch (error) {
//         console.error('❌ Error saving therapy slot:', error);
//         res.status(500).json({ message: 'Failed to save therapy slot due to a server or database error.' });
//     }
// });

// // ==========================================================
// // D. ATTENDANCE ENDPOINTS
// // ==========================================================

// // 10. GET /api/therapy/attendance-patients - Fetch Patients for Attendance Log
// router.get('/attendance-patients', async (req, res) => {
//     const { unit, startDate, endDate } = req.query;

//     console.log('=== ATTENDANCE PATIENTS REQUEST ===');
//     console.log('Query params:', { unit, startDate, endDate });

//     if (!unit || !startDate || !endDate) {
//         console.log('❌ Missing required query parameters');
//         return res.status(400).json({ message: 'Missing unit or date range for attendance fetch.' });
//     }

//     const fetchQuery = `
//         WITH LatestSlots AS (
//             SELECT
//                 client_id, 
//                 client_name, 
//                 clinician_name, 
//                 days_config, 
//                 timings,
//                 ROW_NUMBER() OVER(PARTITION BY client_id ORDER BY created_at DESC) as rn
//             FROM therapy_slots
//             WHERE 
//                 unit = $1 AND 
//                 from_date <= $3 AND 
//                 to_date >= $2
//         )
//         SELECT 
//             client_id, 
//             client_name, 
//             clinician_name, 
//             days_config, 
//             timings
//         FROM LatestSlots
//         WHERE rn = 1;
//     `; 

//     try {
//         console.log('🔍 Fetching patients for attendance...');
//         const patients = await dbQuery(fetchQuery, [unit, startDate, endDate]); 
//         console.log(`✅ Found ${patients.length} patients`);
//         res.status(200).json(patients);
//     } catch (error) {
//         console.error('❌ Error fetching patients for attendance:', error);
//         res.status(500).json({ message: 'Failed to fetch patient data.' });
//     }
// });

// // 11. POST /api/therapy/attendance - Save Attendance
// router.post('/attendance', async (req, res) => {
//     console.log('=== ATTENDANCE SAVE REQUEST ===');
//     console.log('Request Body:', JSON.stringify(req.body, null, 2));

//     const { unit, attendance_date, patientData } = req.body; 

//     if (!unit || !attendance_date || !patientData || patientData.length === 0) {
//         console.log('❌ Missing required attendance data');
//         return res.status(400).json({ message: 'Missing required data (unit, date, or patient data) for attendance log.' });
//     }

//     const attendanceInsertQuery = `
//         INSERT INTO attendance_logs 
//         (unit, attendance_date, client_id, client_name, is_present)
//         VALUES ($1, $2, $3, $4, $5);
//     `;

//     try {
//         console.log(`💾 Saving attendance for ${patientData.length} patients...`);
//         const savePromises = patientData.map(p => {
//             return dbQuery(attendanceInsertQuery, [
//                 unit,
//                 attendance_date,
//                 p.client_id,
//                 p.client_name,
//                 p.isPresent 
//             ]);
//         });
        
//         await Promise.all(savePromises);
//         console.log('✅ Attendance saved successfully');
//         res.status(201).json({ message: `Attendance for ${unit} recorded successfully for the period starting ${attendance_date}.` });
//     } catch (error) {
//         console.error('❌ Error saving attendance:', error);
//         res.status(500).json({ message: 'Failed to save attendance logs.' });
//     }
// });

// module.exports = router;

// ./routes/therapyAllotmentRoutes.js
const express = require('express');
const router = express.Router();
const pool = require('../db');

// Utility function for consistent DB queries
const dbQuery = async (text, params) => {
    try {
        const res = await pool.query(text, params);
        return res.rows;
    } catch (err) {
        console.error('DB Query Error:', err.message, 'Query:', text);
        if (err.code) {
            console.error('PostgreSQL Error Code:', err.code);
        }
        throw err;
    }
};

// ==========================================================
// A. STUDENT (CLINICIAN) ENDPOINTS - Base path: /api/therapy/students
// ==========================================================

// 1. GET ALL STUDENTS
router.get('/students', async (req, res) => {
    console.log('=== GET ALL STUDENTS REQUEST ===');
    try {
        const students = await dbQuery('SELECT * FROM students ORDER BY name ASC');
        console.log(`✅ Found ${students.length} students`);
        res.status(200).json(students);
    } catch (error) {
        console.error('❌ Error fetching students:', error);
        res.status(500).json({ message: 'Failed to fetch students.', error: error.message });
    }
});

// 2. POST (ADD) NEW STUDENT
router.post('/students', async (req, res) => {
    console.log('=== ADD STUDENT REQUEST ===');
    console.log('Request Body:', JSON.stringify(req.body, null, 2));
    
    const { student_id, name, course, year, session, start_date, end_date, languages } = req.body;

    if (!student_id || !name || !course || !year) {
        console.log('❌ Missing essential student fields');
        return res.status(400).json({ message: 'Missing essential student fields: Student ID, name, course, and year.' });
    }

    try {
        const insertQuery = `
            INSERT INTO students (student_id, name, course, year, session, start_date, end_date, languages)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING *;
        `;
        const newStudent = await dbQuery(insertQuery, [student_id, name, course, year, session, start_date, end_date, languages]);
        console.log(`✅ Student added successfully: ${newStudent[0].name}`);
        res.status(201).json({ message: 'Student added successfully', data: newStudent[0] });
    } catch (error) {
        console.error('❌ Error adding student:', error);
        if (error.code === '23505') {
            return res.status(400).json({ message: 'A student with this Student ID or Name already exists.' });
        }
        res.status(500).json({ message: 'Failed to add student.', error: error.message });
    }
});

// 3. PUT (UPDATE) EXISTING STUDENT 
router.put('/students/:id', async (req, res) => {
    console.log('=== UPDATE STUDENT REQUEST ===');
    console.log('Student ID:', req.params.id);
    console.log('Request Body:', JSON.stringify(req.body, null, 2));
    
    const studentId = req.params.id;
    const { student_id, name, course, year, session, start_date, end_date, languages } = req.body;
    
    if (!student_id || !name || !course || !year) {
        console.log('❌ Missing essential student fields for update');
        return res.status(400).json({ message: 'Missing essential student fields for update.' });
    }

    try {
        const updateQuery = `
            UPDATE students
            SET student_id = $1, name = $2, course = $3, year = $4, session = $5, start_date = $6, end_date = $7, languages = $8
            WHERE id = $9
            RETURNING *;
        `;
        const updatedStudent = await dbQuery(updateQuery, [student_id, name, course, year, session, start_date, end_date, languages, studentId]);

        if (updatedStudent.length === 0) {
            console.log('❌ Student not found for update');
            return res.status(404).json({ message: 'Student not found for update.' });
        }
        console.log(`✅ Student updated successfully: ${updatedStudent[0].name}`);
        res.status(200).json({ message: 'Student updated successfully', data: updatedStudent[0] });
    } catch (error) {
        console.error('❌ Error updating student:', error);
        if (error.code === '23505') { 
            return res.status(400).json({ message: 'Update failed: A student with this ID or Name already exists.' });
        }
        res.status(500).json({ message: 'Failed to update student.', error: error.message });
    }
});

// 4. DELETE STUDENT
router.delete('/students/:id', async (req, res) => {
    console.log('=== DELETE STUDENT REQUEST ===');
    console.log('Student ID:', req.params.id);
    
    const studentId = req.params.id;

    try {
        const deleteQuery = 'DELETE FROM students WHERE id = $1 RETURNING *;';
        const deletedStudent = await dbQuery(deleteQuery, [studentId]);

        if (deletedStudent.length === 0) {
            console.log('❌ Student not found for deletion');
            return res.status(404).json({ message: 'Student not found.' });
        }
     
        res.status(200).json({ message: 'Student deleted successfully', data: deletedStudent[0] });
    } catch (error) {
        console.error('❌ Error deleting student:', error);
        if (error.code === '23503') { 
            return res.status(400).json({ message: 'Cannot delete student. They are currently assigned to one or more therapy slots.' });
        }
        res.status(500).json({ message: 'Failed to delete student.', error: error.message });
    }
});

// ==========================================================
// B. SUPERVISOR ENDPOINTS - Base path: /api/therapy/supervisors
// ==========================================================

// 5. GET ALL SUPERVISORS
router.get('/supervisors', async (req, res) => {
    console.log('=== GET ALL SUPERVISORS REQUEST ===');
    try {
        const supervisors = await dbQuery('SELECT * FROM supervisors ORDER BY name ASC');
      
        res.status(200).json(supervisors);
    } catch (error) {
     
        res.status(500).json({ message: 'Failed to fetch supervisors.', error: error.message });
    }
});

// 6. POST (ADD) NEW SUPERVISOR
router.post('/supervisors', async (req, res) => {
    console.log('=== ADD SUPERVISOR REQUEST ===');
    console.log('Request Body:', JSON.stringify(req.body, null, 2));
    
    const { name, languages } = req.body;

    if (!name) {
        console.log('❌ Missing supervisor name');
        return res.status(400).json({ message: 'Missing required supervisor field: name.' });
    }

    try {
        const insertQuery = `
            INSERT INTO supervisors (name, languages)
            VALUES ($1, $2)
            RETURNING *;
        `;
        const newSupervisor = await dbQuery(insertQuery, [name, languages]);
        console.log(`✅ Supervisor added successfully: ${newSupervisor[0].name}`);
        res.status(201).json({ message: 'Supervisor added successfully', data: newSupervisor[0] });
    } catch (error) {
        console.error('❌ Error adding supervisor:', error);
        if (error.code === '23505') {
            return res.status(400).json({ message: 'A supervisor with this name already exists.' });
        }
        res.status(500).json({ message: 'Failed to add supervisor.', error: error.message });
    }
});

// 7. PUT (UPDATE) EXISTING SUPERVISOR
router.put('/supervisors/:id', async (req, res) => {
    console.log('=== UPDATE SUPERVISOR REQUEST ===');
    console.log('Supervisor ID:', req.params.id);
    console.log('Request Body:', JSON.stringify(req.body, null, 2));
    
    const supervisorId = req.params.id;
    const { name, languages } = req.body;

    if (!name) {
        console.log('❌ Missing supervisor name for update');
        return res.status(400).json({ message: 'Missing required supervisor field: name.' });
    }

    try {
        const updateQuery = `
            UPDATE supervisors
            SET name = $1, languages = $2
            WHERE id = $3
            RETURNING *;
        `;
        const updatedSupervisor = await dbQuery(updateQuery, [name, languages, supervisorId]);

        if (updatedSupervisor.length === 0) {
            console.log('❌ Supervisor not found for update');
            return res.status(404).json({ message: 'Supervisor not found for update.' });
        }
        console.log(`✅ Supervisor updated successfully: ${updatedSupervisor[0].name}`);
        res.status(200).json({ message: 'Supervisor updated successfully', data: updatedSupervisor[0] });
    } catch (error) {
        console.error('❌ Error updating supervisor:', error);
        if (error.code === '23505') { 
            return res.status(400).json({ message: 'Update failed: A supervisor with this name already exists.' });
        }
        res.status(500).json({ message: 'Failed to update supervisor.', error: error.message });
    }
});

// 8. DELETE SUPERVISOR
router.delete('/supervisors/:id', async (req, res) => {
    console.log('=== DELETE SUPERVISOR REQUEST ===');
    console.log('Supervisor ID:', req.params.id);
    
    const supervisorId = req.params.id;

    try {
        const deleteQuery = 'DELETE FROM supervisors WHERE id = $1 RETURNING *;';
        const deletedSupervisor = await dbQuery(deleteQuery, [supervisorId]);

        if (deletedSupervisor.length === 0) {
            console.log('❌ Supervisor not found for deletion');
            return res.status(404).json({ message: 'Supervisor not found.' });
        }
        console.log(`✅ Supervisor deleted successfully: ${deletedSupervisor[0].name}`);
        res.status(200).json({ message: 'Supervisor deleted successfully', data: deletedSupervisor[0] });
    } catch (error) {
        console.error('❌ Error deleting supervisor:', error);
        if (error.code === '23503') { 
            return res.status(400).json({ message: 'Cannot delete supervisor. They are currently assigned to one or more therapy slots.' });
        }
        res.status(500).json({ message: 'Failed to delete supervisor.', error: error.message });
    }
});

// ==========================================================
// C. THERAPY SLOT ENDPOINTS - Base path: /api/therapy/slot
// ==========================================================

// 9. POST - Save Therapy Slot Allotment (WITH CONFLICT CHECKING)
router.post('/slot', async (req, res) => {
    console.log('=== THERAPY SLOT REQUEST RECEIVED ===');
    console.log('Request Body:', JSON.stringify(req.body, null, 2));
    
    const { 
        unit, client_id, client_name, diagnosis, device, language, 
        supervisor_names, clinicianCourse, clinicianYear, clinicianNames, room,
        fromDate, toDate, days_config, timings, session
    } = req.body;

    // Log all received fields
    console.log('Parsed fields:');
    console.log('- unit:', unit);
    console.log('- client_id:', client_id);
    console.log('- client_name:', client_name);
    console.log('- clinicianNames:', clinicianNames);
    console.log('- room:', room);
    console.log('- days_config:', days_config);
    console.log('- timings:', timings);
    console.log('- fromDate:', fromDate);
    console.log('- toDate:', toDate);
    console.log('- language:', language);
    console.log('- supervisor_names:', supervisor_names);
    console.log('- clinicianCourse:', clinicianCourse);
    console.log('- clinicianYear:', clinicianYear);
    console.log('- diagnosis:', diagnosis);
    console.log('- device:', device);
    console.log('- session:', session);

    // A. Basic Validation - Check essential fields
    const essentialFields = [
        { field: unit, name: 'unit' },
        { field: client_id, name: 'client_id' },
        { field: clinicianNames, name: 'clinicianNames' },
        { field: room, name: 'room' },
        { field: days_config, name: 'days_config' },
        { field: timings, name: 'timings' },
        { field: fromDate, name: 'fromDate' },
        { field: toDate, name: 'toDate' },
        { field: language, name: 'language' }
    ];

    const missingFields = essentialFields.filter(item => !item.field || (Array.isArray(item.field) && item.field.length === 0));
    
    if (missingFields.length > 0) {
        console.log('❌ Missing essential fields:', missingFields.map(f => f.name).join(', '));
        return res.status(400).json({ 
            message: 'Missing essential fields for therapy slot.',
            missingFields: missingFields.map(f => f.name)
        });
    }

    try {
        // B. CONFLICT CHECK QUERY - Updated for multiple clinicians
        console.log('🔍 Checking for schedule conflicts...');
        const conflictQuery = `
            SELECT 
                id, clinician_names, supervisor_names, room
            FROM
                therapy_slots
            WHERE
                days_config = $1 
                AND timings = $2 
                AND from_date <= $4 
                AND to_date >= $3
                AND
                (
                    -- Check if any of the new clinicians conflict with existing ones
                    clinician_names && $5
                    OR supervisor_names && $6
                    OR room = $7
                )
            LIMIT 1;
        `;
        
        const conflictValues = [
            days_config, 
            timings, 
            fromDate, 
            toDate,   
            clinicianNames, // Array of clinician names
            supervisor_names, // Array of supervisor names
            room 
        ];

        console.log('Conflict check values:', conflictValues);
        const conflictResult = await dbQuery(conflictQuery, conflictValues); 
        
        // C. Handle Conflict
        if (conflictResult.length > 0) {
            const conflictRow = conflictResult[0];
            let conflictSubject = 'A resource'; 
            
            // Check for clinician conflict
            const clinicianConflict = conflictRow.clinician_names?.some(name => clinicianNames.includes(name));
            const supervisorConflict = conflictRow.supervisor_names?.some(name => supervisor_names.includes(name));
            
            if (clinicianConflict) {
                const conflictingClinicians = conflictRow.clinician_names.filter(name => clinicianNames.includes(name));
                conflictSubject = `Clinician(s): ${conflictingClinicians.join(', ')}`;
            } else if (supervisorConflict) {
                const conflictingSupervisors = conflictRow.supervisor_names.filter(name => supervisor_names.includes(name));
                conflictSubject = `Supervisor(s): ${conflictingSupervisors.join(', ')}`;
            } else if (conflictRow.room === room) {
                conflictSubject = `Room: ${room}`;
            }

            console.log(`⚠️ Conflict detected: ${conflictSubject} already booked.`);
            return res.status(409).json({ 
                message: `Schedule Conflict: ${conflictSubject} is already booked for ${days_config} at ${timings} during the requested dates.`,
                conflict_id: conflictRow.id
            });
        }
        
        console.log('✅ No conflicts found. Proceeding with insertion...');
        
        // D. No Conflict: Proceed with Insertion
        const slotQuery = `
            INSERT INTO therapy_slots (
                unit, client_id, client_name, diagnosis, device, language, 
                supervisor_names, clinician_course, clinician_year, clinician_names, room,
                from_date, to_date, days_config, timings, session
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
            RETURNING id;
        `;
        const values = [
            unit, client_id, client_name, diagnosis, device, language, 
            supervisor_names, clinicianCourse, clinicianYear, clinicianNames, room,
            fromDate, toDate, days_config, timings, session
        ];

        console.log('Insertion values:', values);
        const result = await dbQuery(slotQuery, values);
        console.log(`✅ Therapy slot saved successfully with ID: ${result[0].id}`);
        
        res.status(201).json({ message: `Therapy slot for Client ID: ${client_id} saved successfully.` });
    } catch (error) {
        console.error('❌ Error saving therapy slot:', error);
        res.status(500).json({ message: 'Failed to save therapy slot due to a server or database error.' });
    }
});

// ==========================================================
// D. ATTENDANCE ENDPOINTS
// ==========================================================

// 10. GET /api/therapy/attendance-patients - Fetch Patients for Attendance Log
router.get('/attendance-patients', async (req, res) => {
    const { unit, startDate, endDate } = req.query;

    console.log('=== ATTENDANCE PATIENTS REQUEST ===');
    console.log('Query params:', { unit, startDate, endDate });

    if (!unit || !startDate || !endDate) {
        console.log('❌ Missing required query parameters');
        return res.status(400).json({ message: 'Missing unit or date range for attendance fetch.' });
    }

    const fetchQuery = `
        WITH LatestSlots AS (
            SELECT
                client_id, 
                client_name, 
                clinician_names, 
                days_config, 
                timings,
                ROW_NUMBER() OVER(PARTITION BY client_id ORDER BY created_at DESC) as rn
            FROM therapy_slots
            WHERE 
                unit = $1 AND 
                from_date <= $3 AND 
                to_date >= $2
        )
        SELECT 
            client_id, 
            client_name, 
            clinician_names, 
            days_config, 
            timings
        FROM LatestSlots
        WHERE rn = 1;
    `; 

    try {
        console.log('🔍 Fetching patients for attendance...');
        const patients = await dbQuery(fetchQuery, [unit, startDate, endDate]); 
        console.log(`✅ Found ${patients.length} patients`);
        res.status(200).json(patients);
    } catch (error) {
        console.error('❌ Error fetching patients for attendance:', error);
        res.status(500).json({ message: 'Failed to fetch patient data.' });
    }
});

// 11. POST /api/therapy/attendance - Save Attendance
router.post('/attendance', async (req, res) => {
    console.log('=== ATTENDANCE SAVE REQUEST ===');
    console.log('Request Body:', JSON.stringify(req.body, null, 2));

    const { unit, attendance_date, patientData } = req.body; 

    if (!unit || !attendance_date || !patientData || patientData.length === 0) {
        console.log('❌ Missing required attendance data');
        return res.status(400).json({ message: 'Missing required data (unit, date, or patient data) for attendance log.' });
    }

    const attendanceInsertQuery = `
        INSERT INTO attendance_logs 
        (unit, attendance_date, client_id, client_name, is_present)
        VALUES ($1, $2, $3, $4, $5);
    `;

    try {
        console.log(`💾 Saving attendance for ${patientData.length} patients...`);
        const savePromises = patientData.map(p => {
            return dbQuery(attendanceInsertQuery, [
                unit,
                attendance_date,
                p.client_id,
                p.client_name,
                p.isPresent 
            ]);
        });
        
        await Promise.all(savePromises);
        console.log('✅ Attendance saved successfully');
        res.status(201).json({ message: `Attendance for ${unit} recorded successfully for the period starting ${attendance_date}.` });
    } catch (error) {
        console.error('❌ Error saving attendance:', error);
        res.status(500).json({ message: 'Failed to save attendance logs.' });
    }
});

module.exports = router;