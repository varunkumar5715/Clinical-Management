

// const express = require('express');
// const cors = require('cors');
// const bodyParser = require('body-parser');
// const pool = require('./db'); // PostgreSQL connection file
// const app = express();
// const PORT = 5000;
// const multer = require('multer');
// const path = require('path'); // ADD THIS LINE - This was missing!

// const caseHistoryAdultRoutes = require('./routes/caseHistoryAdult');
// const caseHistoryChildRoutes = require('./routes/caseHistoryChild');
// const tinnitusRoutes = require('./routes/tinnitus');
// const hyperacusisRoutes = require('./routes/hyperacusis');
// const patientsRoutes = require('./routes/patients');
// const HearingEvaluationRoutes = require('./routes/hearingEvaluation');
// const prenatalHistoryRoutes = require('./routes/prenatalHistory');
// const prenatalTestsRoutes = require('./routes/prenatalTests');
// const hearingAidTrainingRoutes = require('./routes/hearingAidTraining');
// const outreachRoutes = require('./routes/outReach');
// const hearingWellnessRoutes = require('./routes/hearingWellness');
// const schoolScreeningRoutes = require('./routes/schoolScreening');
// const newbornRoutes = require('./routes/newborn');
// const demographicRoutes = require('./routes/demographic');
// const intraoperativeRoutes = require('./routes/intraoperative');

// const switchonRoutes = require('./routes/switchon')
// const mappingRoutes = require('./routes/mapping');
// const outcomeRoutes = require('./routes/outcome');
// const vestibularRoutes = require('./routes/vestibular');

// // Middleware

// app.use(cors());
// app.use(bodyParser.json());
// app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
// //---------------------- case history of adult ---------------------
// app.use('/api/casehistory/adult', caseHistoryAdultRoutes);

// //-------------------- case history child -----------------
// app.use('/api/casehistory/child', caseHistoryChildRoutes);

// //-------------------- tinnitus routes -----------------
// app.use('/api/tinnitus', tinnitusRoutes);

// //-------------------- hyperacusis routes -----------------
// app.use('/api/hyperacusis', hyperacusisRoutes);
// //-------------------- patients routes -----------------
// app.use('/api/patients', patientsRoutes);
// //-------------------- hearing evaluation routes -----------------
// app.use('/api/hearing-evaluation', HearingEvaluationRoutes);
// //-------------------- prenatal history routes -----------------

// app.use('/api/prenatal-history', prenatalHistoryRoutes);
// //-------------------- prenatal tests routes -----------------
//  app.use('/api/prenatal-tests', prenatalTestsRoutes);
// //-------------------- hearing aid training routes -----------------
// // Use the route
// app.use('/api/hearing-aid-training', hearingAidTrainingRoutes);

// //-------------------- outreach routes -----------------

// app.use('/api/outreach', outreachRoutes);
// //-------------------- hearing wellness routes -----------------  
// app.use('/api/hearing-wellness', hearingWellnessRoutes);

// //-------------------- school screening routes -----------------
// app.use('/api/school-screening', schoolScreeningRoutes);

// //-------------------- newborn routes -----------------
// app.use('/api/newborn', newbornRoutes);

// //-------------------- demographic routes -----------------
// app.use('/api/demographic', demographicRoutes); 

// // Use the routes
// app.use('/api/intraoperative', intraoperativeRoutes);

// // Make uploads folder accessible
// app.use('/uploads', express.static('uploads'));

// app.use('/api/switchon', switchonRoutes);

// app.use('/api/mapping', mappingRoutes);

// app.use('/api/outcome', outcomeRoutes);

// app.use('/api/vestibular', vestibularRoutes);




// // ------------------ LOGIN ROUTE ------------------
// app.post('/api/login', (req, res) => {
//   const { department, username, password } = req.body;

//   // Example hardcoded login (you can replace with DB validation later)
//   if (username === '1234' && password === '1234') {
//     res.status(200).json({ message: 'Login successful', department });
//   } else {
//     res.status(401).json({ message: 'Invalid credentials' });
//   }
// });

// // ------------------ REGISTRATION ROUTE ------------------
// app.post('/api/register', async (req, res) => {
//   const {
//     name,
//     age,
//     address,
//     phone,
//     ipNumber,
//     opNumber,
//     referredBy,
//     referredByDetail,
//   } = req.body;

//   // Basic validation
//   if (!name || !age || !address || !phone) {
//     return res.status(400).json({ message: 'Please fill all required fields' });
//   }

//   try {
//     const result = await pool.query(
//       `INSERT INTO registrations
//         (name, age, address, phone, ip_number, op_number, referred_by, referred_by_detail)
//        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
//        RETURNING *`,
//       [name, age, address, phone, ipNumber, opNumber, referredBy, referredByDetail]
//     );

//     res.status(201).json({
//       message: 'Registered successfully',
//       data: result.rows[0],
//     });
//   } catch (err) {
//     console.error('❌ Error inserting registration:', err.message);
//     res.status(500).json({ message: 'Database error', error: err.message });
//   }
// });

// // ------------------ GET ALL REGISTRATIONS ------------------
// app.get('/api/registrations', async (req, res) => {
//   try {
//     const result = await pool.query(
//       'SELECT * FROM registrations ORDER BY id DESC'
//     );
//     res.json(result.rows);
//   } catch (err) {
//     console.error('❌ Error fetching registrations:', err.message);
//     res.status(500).json({ message: 'Database error', error: err.message });
//   }
// });

// // ------------------ CHECK EXISTING PATIENT ------------------
// app.get('/api/check-patient', async (req, res) => {
//   const { phone, opNumber } = req.query;

//   try {
//     let query = 'SELECT * FROM registrations WHERE ';
//     let params = [];
    
//     if (phone) {
//       query += 'phone = $1';
//       params.push(phone);
//     }
    
//     if (opNumber) {
//       if (phone) {
//         query += ' OR op_number = $2';
//         params.push(opNumber);
//       } else {
//         query += 'op_number = $1';
//         params.push(opNumber);
//       }
//     }

//     const result = await pool.query(query, params);
    
//     res.json({ 
//       exists: result.rows.length > 0,
//       patients: result.rows
//     });
//   } catch (err) {
//     console.error('Error checking patient:', err.message);
//     res.status(500).json({ message: 'Database error', error: err.message });
//   }
// });
// // ------------------ GET PATIENT FORMS ------------------
// app.get('/api/patient-forms/:patientId', async (req, res) => {
//   const patientId = req.params.patientId;

//   try {
//     // This query will need to be adjusted based on your actual database schema
//     // This is a simplified example that checks multiple tables for forms
//     const query = `
//       SELECT 'CaseHistoryAdult' as form_type, created_at, data 
//       FROM case_history_adult 
//       WHERE patient_id = $1
//       UNION ALL
//       SELECT 'CaseHistoryChild' as form_type, created_at, data 
//       FROM case_history_child 
//       WHERE patient_id = $1
//       UNION ALL
//       SELECT 'Tinnitus' as form_type, created_at, data 
//       FROM tinnitus_forms 
//       WHERE patient_id = $1
//       UNION ALL
//       SELECT 'ListeningTrainingUnit' as form_type, created_at, data 
//       FROM ltu_forms 
//       WHERE patient_id = $1
//       ORDER BY created_at DESC
//     `;

//     const result = await pool.query(query, [patientId]);
//     res.json(result.rows);
//   } catch (err) {
//     console.error('❌ Error fetching patient forms:', err.message);
//     res.status(500).json({ message: 'Database error', error: err.message });
//   }
// });

// // ------------------ GET PATIENT BY IDENTIFIER ------------------
// app.get('/api/patient/:identifier', async (req, res) => {
//   const identifier = req.params.identifier;

//   try {
//     const result = await pool.query(
//       `SELECT * FROM registrations 
//        WHERE ip_number = $1 OR op_number = $1 OR internal_number = $1`,
//       [identifier]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: 'Patient not found' });
//     }

//     res.json(result.rows[0]);
//   } catch (err) {
//     console.error('Error fetching patient:', err.message);
//     res.status(500).json({ message: 'Database error', error: err.message });
//   }
// });

// // Add this to your backend (server.js or app.js)
// // ------------------ GET PATIENT BY IDENTIFIER ------------------
// app.get('/api/patient/:identifier', async (req, res) => {
//   const identifier = req.params.identifier;

//   try {
//     const result = await pool.query(
//       `SELECT * FROM registrations 
//        WHERE ip_number = $1 OR op_number = $1 OR internal_number = $1`,
//       [identifier]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: 'Patient not found' });
//     }

//     res.json(result.rows[0]);
//   } catch (err) {
//     console.error('Error fetching patient:', err.message);
//     res.status(500).json({ 
//       message: 'Database error', 
//       error: err.message,
//       detail: 'Check if the registrations table exists with the correct columns'
//     });
//   }
// });

// // ------------------ CHECK EXISTING PATIENT ------------------
// app.get('/api/check-patient', async (req, res) => {
//   const { phone, opNumber } = req.query;

//   try {
//     if (!phone && !opNumber) {
//       return res.status(400).json({ 
//         message: 'Either phone or opNumber query parameter is required' 
//       });
//     }

//     let query = 'SELECT * FROM registrations WHERE ';
//     let params = [];
//     let conditions = [];
    
//     if (phone) {
//       conditions.push('phone = $' + (params.length + 1));
//       params.push(phone);
//     }
    
//     if (opNumber) {
//       conditions.push('op_number = $' + (params.length + 1));
//       params.push(opNumber);
//     }

//     query += conditions.join(' OR ');

//     const result = await pool.query(query, params);
    
//     res.json({ 
//       exists: result.rows.length > 0,
//       patients: result.rows
//     });
//   } catch (err) {
//     console.error('Error checking patient:', err.message);
//     res.status(500).json({ message: 'Database error', error: err.message });
//   }
// });
// // ------------------ GET PATIENT BY SEARCH TERM ------------------
// app.get('/api/patient/:search', async (req, res) => {
//   const searchTerm = req.params.search;

//   try {
//     const result = await pool.query(
//       `SELECT * FROM registrations 
//        WHERE ip_number = $1 OR op_number = $1 OR internal_number = $1`,
//       [searchTerm]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ message: 'Patient not found' });
//     }

//     res.json(result.rows[0]);
//   } catch (err) {
//     console.error('Error fetching patient:', err.message);
//     res.status(500).json({ message: 'Database error', error: err.message });
//   }
// });

// // ------------------ START SERVER ------------------
// app.listen(PORT, () => {
//   console.log(`🚀 Backend server running at http://localhost:${PORT}`);
// });




const express = require('express');

const cors = require('cors');
const bodyParser = require('body-parser');
const pool = require('./db'); // PostgreSQL connection file
const app = express();
const PORT = 5000;
const multer = require('multer');
const path = require('path');
require('dotenv').config();
// Your existing route imports...
const caseHistoryAdultRoutes = require('./routes/caseHistoryAdult');
const caseHistoryChildRoutes = require('./routes/caseHistoryChild');
const tinnitusRoutes = require('./routes/tinnitus');
const hyperacusisRoutes = require('./routes/hyperacusis');
const patientsRoutes = require('./routes/patients');
const HearingEvaluationRoutes = require('./routes/hearingEvaluation');
const prenatalHistoryRoutes = require('./routes/prenatalHistory');
const prenatalTestsRoutes = require('./routes/prenatalTests');
const hearingAidTrainingRoutes = require('./routes/hearingAidTraining');
const outreachRoutes = require('./routes/outReach');
const hearingWellnessRoutes = require('./routes/hearingWellness');
const schoolScreeningRoutes = require('./routes/schoolScreening');
const newbornRoutes = require('./routes/newborn');
const demographicRoutes = require('./routes/demographic');
const intraoperativeRoutes = require('./routes/intraoperative');
const switchonRoutes = require('./routes/switchon');
const mappingRoutes = require('./routes/mapping');
const outcomeRoutes = require('./routes/outcome');
const vestibularRoutes = require('./routes/vestibular');
const listeningTrainingRoutes = require('./routes/listeningTrainingRoutes');
const therapyAllotmentRoutes = require('./routes/therapyAllotmentRoutes');
const therapyVideosRoutes = require('./routes/therapyVideosRoutes');
const reportRoutes = require('./routes/reportRoutes');  
const CorrectedReportRoutes = require('./routes/correctedReportRoutes');
const reportDownloadRoutes = require('./routes/reportDownload');
const genericFormDownloadRoutes = require('./routes/genericFormDownload');


// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Your existing route middlewares...
app.use('/api/casehistory/adult', caseHistoryAdultRoutes);
app.use('/api/casehistory/child', caseHistoryChildRoutes);
app.use('/api/tinnitus', tinnitusRoutes);
app.use('/api/hyperacusis', hyperacusisRoutes);
app.use('/api/patients', patientsRoutes);
app.use('/api/hearing-evaluation', HearingEvaluationRoutes);
app.use('/api/prenatal-history', prenatalHistoryRoutes);
app.use('/api/prenatal-tests', prenatalTestsRoutes);
app.use('/api/hearing-aid-training', hearingAidTrainingRoutes);
app.use('/api/outreach', outreachRoutes);
app.use('/api/hearing-wellness', hearingWellnessRoutes);
app.use('/api/school-screening', schoolScreeningRoutes);
app.use('/api/newborn', newbornRoutes);
app.use('/api/demographic', demographicRoutes);
app.use('/api/intraoperative', intraoperativeRoutes);
app.use('/api/switchon', switchonRoutes);
app.use('/api/mapping', mappingRoutes);
app.use('/api/outcome', outcomeRoutes);
app.use('/api/vestibular', vestibularRoutes);
app.use('/api/listening-training', listeningTrainingRoutes);
app.use('/api/therapy', therapyAllotmentRoutes);
app.use('/api/therapy-videos', therapyVideosRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/corrected-report', CorrectedReportRoutes);
app.use('/api/reports', reportDownloadRoutes);
app.use("/api/reports", genericFormDownloadRoutes);


// Make uploads folder accessible
app.use('/uploads', express.static('uploads'));
app.use('/uploads/videos', express.static(path.join(__dirname, 'uploads/videos')));
// ------------------ LOGIN ROUTE ------------------
app.post('/api/login', (req, res) => {
  const { department, username, password } = req.body;

  if (username === '1234' && password === 'Varun@6361') {
    res.status(200).json({ message: 'Login successful', department });
  } else {
    res.status(401).json({ message: 'Invalid credentials' });
  }
});

// ------------------ REGISTRATION ROUTE ------------------
app.post('/api/register', async (req, res) => {
  const {
    name,
    age,
    address,
    phone,
    ipNumber,
    opNumber,
    internalNumber,
    referredBy,
    referredByDetail,
  } = req.body;

  // Basic validation
  if (!name || !age || !address || !phone) {
    return res.status(400).json({ message: 'Please fill all required fields' });
  }

  try {
    // Check for duplicates before inserting
    const duplicateCheck = await pool.query(
      `SELECT * FROM registrations 
       WHERE phone = $1 OR op_number = $2 OR ip_number = $3`,
      [phone, opNumber, ipNumber]
    );

    if (duplicateCheck.rows.length > 0) {
      const existingPatient = duplicateCheck.rows[0];
      let duplicateField = '';
      
      if (existingPatient.phone === phone) duplicateField = 'phone number';
      else if (existingPatient.op_number === opNumber) duplicateField = 'OP number';
      else if (existingPatient.ip_number === ipNumber) duplicateField = 'IP number';
      
      return res.status(400).json({ 
        message: `Patient with this ${duplicateField} already exists` 
      });
    }

    const result = await pool.query(
      `INSERT INTO registrations
        (name, age, address, phone, ip_number, op_number, referred_by, referred_by_detail)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [name, age, address, phone, ipNumber, opNumber, referredBy, referredByDetail]
    );

    res.status(201).json({
      message: 'Registered successfully',
      data: result.rows[0],
    });
  } catch (err) {
    console.error('❌ Error inserting registration:', err.message);
    
    // Handle duplicate key errors
    if (err.code === '23505') { // PostgreSQL unique violation
      return res.status(400).json({ 
        message: 'Patient with this phone number or identifier already exists' 
      });
    }
    
    res.status(500).json({ message: 'Database error', error: err.message });
  }
});

// ------------------ GET ALL REGISTRATIONS ------------------
app.get('/api/registrations', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM registrations ORDER BY id DESC'
    );
    res.json(result.rows);
  } catch (err) {
    console.error('❌ Error fetching registrations:', err.message);
    res.status(500).json({ message: 'Database error', error: err.message });
  }
});

// ------------------ CHECK EXISTING PATIENT ------------------
app.get('/api/check-patient', async (req, res) => {
  const { phone, opNumber } = req.query;

  try {
    let query = 'SELECT * FROM registrations WHERE ';
    let params = [];
    
    if (phone) {
      query += 'phone = $1';
      params.push(phone);
    }
    
    if (opNumber) {
      if (phone) {
        query += ' OR op_number = $2';
        params.push(opNumber);
      } else {
        query += 'op_number = $1';
        params.push(opNumber);
      }
    }

    const result = await pool.query(query, params);
    
    res.json({ 
      exists: result.rows.length > 0,
      patients: result.rows
    });
  } catch (err) {
    console.error('Error checking patient:', err.message);
    res.status(500).json({ message: 'Database error', error: err.message });
  }
});

// ------------------ GET PATIENT FORMS ------------------
app.get('/api/patient-forms/:patientId', async (req, res) => {
  const patientId = req.params.patientId;

  try {
    const query = `
      SELECT 'CaseHistoryAdult' as form_type, created_at, data 
      FROM case_history_adult 
      WHERE patient_id = $1
      UNION ALL
      SELECT 'CaseHistoryChild' as form_type, created_at, data 
      FROM case_history_child 
      WHERE patient_id = $1
      UNION ALL
      SELECT 'Tinnitus' as form_type, created_at, data 
      FROM tinnitus_forms 
      WHERE patient_id = $1
      UNION ALL
      SELECT 'ListeningTrainingUnit' as form_type, created_at, data 
      FROM ltu_forms 
      WHERE patient_id = $1
      ORDER BY created_at DESC
    `;

    const result = await pool.query(query, [patientId]);
    res.json(result.rows);
  } catch (err) {

    res.status(500).json({ message: 'Database error', error: err.message });
  }
});

// ------------------ REVISIT PATIENT BY IDENTIFIER (FIXED - NO internal_number) ------------------
app.get('/api/revisit-patient/:identifier', async (req, res) => {
  const identifier = req.params.identifier.trim();

  try {
  

    // Check if identifier is empty
    if (!identifier) {
      return res.status(400).json({ 
        message: 'Please provide an identifier (IP or OP Number)' 
      });
    }

    const result = await pool.query(
      `SELECT * FROM registrations 
       WHERE ip_number = $1 OR op_number = $1
       LIMIT 1`,
      [identifier]
    );

    if (result.rows.length === 0) {
    


      
      return res.status(404).json({ 
        message: 'Patient not found with this identifier. Please check the number and try again.' 
      });
    }

   
    res.json(result.rows[0]);
  } catch (err) {
    console.error('❌ Error in revisit-patient:', err.message);
    console.error('Full error:', err);
    
    // More specific error handling
    if (err.code === '23505') { // PostgreSQL unique violation
      return res.status(400).json({ 
        message: 'Duplicate patient record found' 
      });
    }
    
    res.status(500).json({ 
      message: 'Database error while searching for patient', 
      error: err.message 
    });
  }
});

// ------------------ SEARCH PATIENT (Flexible Search) ------------------
app.get('/api/search-patient/:searchTerm', async (req, res) => {
  const searchTerm = `%${req.params.searchTerm}%`;

  try {
    const result = await pool.query(
      `SELECT * FROM registrations 
       WHERE name ILIKE $1 OR ip_number ILIKE $1 OR op_number ILIKE $1
       ORDER BY id DESC
       LIMIT 10`,
      [searchTerm]
    );

    res.json(result.rows);
  } catch (err) {
    console.error('Error searching patients:', err.message);
    res.status(500).json({ message: 'Database error', error: err.message });
  }
});

// ------------------ GET PATIENT BY EXACT IDENTIFIER ------------------
app.get('/api/patient/:identifier', async (req, res) => {
  const identifier = req.params.identifier;

  try {
    const result = await pool.query(
      `SELECT * FROM registrations 
       WHERE ip_number = $1 OR op_number = $1
       LIMIT 1`,
      [identifier]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error fetching patient:', err.message);
    res.status(500).json({ 
      message: 'Database error', 
      error: err.message 
    });
  }
});

// ------------------ TEST ENDPOINT FOR DEBUGGING ------------------
app.get('/api/test-patient-search/:identifier', async (req, res) => {
  const identifier = req.params.identifier;
  
  try {

    const result = await pool.query(
      `SELECT * FROM registrations 
       WHERE ip_number = $1 OR op_number = $1`,
      [identifier]
    );
    
    res.json({
      identifier: identifier,
      found: result.rows.length > 0,
      patients: result.rows,
      count: result.rows.length
    });
  } catch (err) {
    console.error('Test search error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ------------------ GET TABLE STRUCTURE (for debugging) ------------------
app.get('/api/debug/table-structure', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns 
      WHERE table_name = 'registrations'
      ORDER BY ordinal_position
    `);
    
    res.json({
      table: 'registrations',
      columns: result.rows
    });
  } catch (err) {
    console.error('Error fetching table structure:', err);
    res.status(500).json({ error: err.message });
  }
});

// ------------------ GET PATIENT FORMS (ENHANCED) ------------------
app.get('/api/patient-forms/:patientId', async (req, res) => {
  const patientId = req.params.patientId;

  try {
  

    const query = `
      -- Case History Forms
      SELECT 'CaseHistoryAdult' as form_type, created_at, data, id as form_id
      FROM case_history_adult 
      WHERE patient_id = $1
      UNION ALL
      SELECT 'CaseHistoryChild' as form_type, created_at, data, id as form_id
      FROM case_history_child 
      WHERE patient_id = $1
      UNION ALL
      
      -- Tinnitus and Hyperacusis
      SELECT 'Tinnitus' as form_type, created_at, data, id as form_id
      FROM tinnitus_forms 
      WHERE patient_id = $1
      UNION ALL
      SELECT 'Hyperacusis' as form_type, created_at, data, id as form_id
      FROM hyperacusis_forms 
      WHERE patient_id = $1
      UNION ALL
      
      -- Hearing Evaluation
      SELECT 'HearingEvaluationAdult' as form_type, created_at, data, id as form_id
      FROM hearing_evaluation_adult 
      WHERE patient_id = $1
      UNION ALL
      SELECT 'HearingEvaluationChild' as form_type, created_at, data, id as form_id
      FROM hearing_evaluation_child 
      WHERE patient_id = $1
      UNION ALL
      
      -- Hearing Aid
      SELECT 'HearingAidTraining' as form_type, created_at, data, id as form_id
      FROM hearing_aid_training 
      WHERE patient_id = $1
      UNION ALL
      SELECT 'ProcuringHearingAid' as form_type, created_at, data, id as form_id
      FROM procuring_hearing_aid 
      WHERE patient_id = $1
      UNION ALL
      SELECT 'HearingFollow' as form_type, created_at, data, id as form_id
      FROM hearing_follow 
      WHERE patient_id = $1
      UNION ALL
      
      -- LTU
      SELECT 'ListeningTrainingUnit' as form_type, created_at, data, id as form_id
      FROM ltu_forms 
      WHERE patient_id = $1
      UNION ALL
      
      -- Outreach and Screening
      SELECT 'Outreach' as form_type, created_at, data, id as form_id
      FROM outreach_forms 
      WHERE patient_id = $1
      UNION ALL
      SELECT 'SchoolScreening' as form_type, created_at, data, id as form_id
      FROM school_screening_forms 
      WHERE patient_id = $1
      UNION ALL
      SELECT 'HearingWellness' as form_type, created_at, data, id as form_id
      FROM hearing_wellness_forms 
      WHERE patient_id = $1
      UNION ALL
      SELECT 'Newborn' as form_type, created_at, data, id as form_id
      FROM newborn_forms 
      WHERE patient_id = $1
      UNION ALL
      
      -- Vestibular
      SELECT 'Vestibular' as form_type, created_at, data, id as form_id
      FROM vestibular_forms 
      WHERE patient_id = $1
      UNION ALL
      
      -- Cochlear Implant
      SELECT 'Demographic' as form_type, created_at, data, id as form_id
      FROM demographic_forms 
      WHERE patient_id = $1
      UNION ALL
      SELECT 'Intraoperative' as form_type, created_at, data, id as form_id
      FROM intraoperative_forms 
      WHERE patient_id = $1
      UNION ALL
      SELECT 'Switchon' as form_type, created_at, data, id as form_id
      FROM switchon_forms 
      WHERE patient_id = $1
      UNION ALL
      SELECT 'Mapping' as form_type, created_at, data, id as form_id
      FROM mapping_forms 
      WHERE patient_id = $1
      UNION ALL
      SELECT 'Outcome' as form_type, created_at, data, id as form_id
      FROM outcome_forms 
      WHERE patient_id = $1
      UNION ALL
      
      -- Prenatal
      SELECT 'PrenatalHistory' as form_type, created_at, data, id as form_id
      FROM prenatal_history 
      WHERE patient_id = $1
      UNION ALL
      SELECT 'PrenatalTests' as form_type, created_at, data, id as form_id
      FROM prenatal_tests 
      WHERE patient_id = $1
      
      ORDER BY created_at DESC
    `;

    const result = await pool.query(query, [patientId]);
    
   
    
    res.json(result.rows);
  } catch (err) {
  
 
    res.status(500).json({ 
      message: 'Database error while fetching patient forms', 
      error: err.message 
    });
  }
});
// ------------------ DEBUG: CHECK ALL FORMS FOR PATIENT ------------------
app.get('/api/debug/patient-forms/:patientId', async (req, res) => {
  const patientId = req.params.patientId;

  try {
   

    // Check each table individually
    const tables = [
      'case_history_adult', 'case_history_child', 'tinnitus_forms', 
      'hyperacusis_forms', 'hearing_evaluation_adult', 'hearing_evaluation_child',
      'hearing_aid_training', 'procuring_hearing_aid', 'hearing_follow',
      'ltu_forms', 'outreach_forms', 'school_screening_forms',
      'hearing_wellness_forms', 'newborn_forms', 'vestibular_forms',
      'demographic_forms', 'intraoperative_forms', 'switchon_forms',
      'mapping_forms', 'outcome_forms', 'prenatal_history', 'prenatal_tests'
    ];

    let allForms = [];
    
    for (let table of tables) {
      try {
        const result = await pool.query(
          `SELECT '${table}' as table_name, COUNT(*) as count 
           FROM ${table} WHERE patient_id = $1`,
          [patientId]
        );
        
        if (result.rows[0].count > 0) {
          console.log(`✅ ${table}: ${result.rows[0].count} forms found`);
          
          // Get the actual forms
          const forms = await pool.query(
            `SELECT * FROM ${table} WHERE patient_id = $1 ORDER BY created_at DESC`,
            [patientId]
          );
          
          forms.rows.forEach(form => {
            allForms.push({
              table: table,
              form_id: form.id,
              created_at: form.created_at,
              data: form.data
            });
          });
        } else {
          console.log(`❌ ${table}: No forms found`);
        }
      } catch (tableErr) {
        console.log(`⚠️ ${table}: Table might not exist - ${tableErr.message}`);
      }
    }

    res.json({
      patientId: patientId,
      totalFormsFound: allForms.length,
      formsByTable: allForms
    });
  } catch (err) {
    console.error('❌ Error in debug endpoint:', err.message);
    res.status(500).json({ error: err.message });
  }
});
// ------------------ HEALTH CHECK ------------------
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// ------------------ START SERVER ------------------
app.listen(PORT, () => {
  console.log(`🚀 Backend server running at http://localhost:${PORT}`);

});