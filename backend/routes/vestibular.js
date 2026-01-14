// const express = require('express');
// const router = express.Router();
// const pool = require('../db');

// // ---------- SEARCH PATIENT AND EXISTING ASSESSMENT ----------
// router.get('/search/:identifier', async (req, res) => {
//   try {
//     const { identifier } = req.params;
    
//     if (!identifier) {
//       return res.status(400).json({ error: 'Identifier is required' });
//     }

//     // Search for patient in registrations table
//     const patientQuery = `
//       SELECT * FROM registrations 
//       WHERE op_number = $1 OR ip_number = $1 OR op_number ILIKE $2 OR ip_number ILIKE $2
//       LIMIT 1
//     `;
    
//     const patientResult = await pool.query(patientQuery, [identifier, `%${identifier}%`]);
    
//     if (patientResult.rows.length === 0) {
//       return res.status(404).json({ error: 'Patient not found with this identifier' });
//     }

//     const patient = patientResult.rows[0];

//     // Search for existing vestibular assessment
//     const assessmentQuery = `
//       SELECT * FROM vestibular_assessments 
//       WHERE patient_identifier = $1 
//       ORDER BY created_at DESC 
//       LIMIT 1
//     `;
    
//     const assessmentResult = await pool.query(assessmentQuery, [patient.op_number || patient.ip_number]);

//     return res.json({
//       patient: {
//         name: patient.name,
//         age: patient.age,
//         ip_number: patient.ip_number,
//         op_number: patient.op_number,
//         phone: patient.phone,
//         address: patient.address
//       },
//       assessment: assessmentResult.rows.length > 0 ? assessmentResult.rows[0] : null
//     });

//   } catch (error) {
//     console.error('Error searching for patient:', error);
//     return res.status(500).json({ error: 'Internal server error', details: error.message });
//   }
// });

// // ---------- SAVE INDIVIDUAL SECTION ----------
// router.post('/save-section', async (req, res) => {
//   try {
//     const {
//       identifier,
//       dateOfAssessment,
//       assessmentId,
//       patient_details,
//       problem_description,
//       health_status,
//       behavioral_assessment,
//       screening_scales,
//       vemp_data,
//       head_impulse_data,
//       vng_data,
//       positional_tests
//     } = req.body;

//     if (!identifier) {
//       return res.status(400).json({ error: 'Patient identifier is required' });
//     }

//     // Determine which section is being updated
//     const sectionData = {};
//     let sectionName = '';

//     if (patient_details) {
//       sectionData.patient_details = patient_details;
//       sectionName = 'patient_details';
//     } else if (problem_description) {
//       sectionData.problem_description = problem_description;
//       sectionName = 'problem_description';
//     } else if (health_status) {
//       sectionData.health_status = health_status;
//       sectionName = 'health_status';
//     } else if (behavioral_assessment) {
//       sectionData.behavioral_assessment = behavioral_assessment;
//       sectionName = 'behavioral_assessment';
//     } else if (screening_scales) {
//       sectionData.screening_scales = screening_scales;
//       sectionName = 'screening_scales';
//     } else if (vemp_data) {
//       sectionData.vemp_data = vemp_data;
//       sectionName = 'vemp_data';
//     } else if (head_impulse_data) {
//       sectionData.head_impulse_data = head_impulse_data;
//       sectionName = 'head_impulse_data';
//     } else if (vng_data) {
//       sectionData.vng_data = vng_data;
//       sectionName = 'vng_data';
//     } else if (positional_tests) {
//       sectionData.positional_tests = positional_tests;
//       sectionName = 'positional_tests';
//     }

//     if (Object.keys(sectionData).length === 0) {
//       return res.status(400).json({ error: 'No section data provided' });
//     }

//     let result;
    
//     if (assessmentId) {
//       // Update existing assessment
//       const updateFields = Object.keys(sectionData).map((key, index) => 
//         `${key} = $${index + 2}`
//       ).join(', ');
      
//       const updateQuery = `
//         UPDATE vestibular_assessments 
//         SET ${updateFields}, updated_at = CURRENT_TIMESTAMP
//         WHERE id = $1
//         RETURNING *
//       `;
      
//       const values = [assessmentId, ...Object.values(sectionData)];
//       result = await pool.query(updateQuery, values);
//     } else {
//       // Create new assessment
//       const insertQuery = `
//         INSERT INTO vestibular_assessments (
//           patient_identifier, date_of_assessment, ${Object.keys(sectionData).join(', ')}
//         ) 
//         VALUES ($1, $2, ${Object.keys(sectionData).map((_, i) => `$${i + 3}`).join(', ')})
//         RETURNING *
//       `;
      
//       const values = [identifier, dateOfAssessment, ...Object.values(sectionData)];
//       result = await pool.query(insertQuery, values);
//     }

//     return res.json({
//       message: `${sectionName} saved successfully`,
//       assessmentId: result.rows[0].id,
//       data: result.rows[0]
//     });

//   } catch (error) {
//     console.error('Error saving section:', error);
//     return res.status(500).json({ error: 'Internal server error', details: error.message });
//   }
// });

// // ---------- SUBMIT COMPLETE ASSESSMENT ----------
// router.post('/submit', async (req, res) => {
//   try {
//     const {
//       identifier,
//       dateOfAssessment,
//       assessmentId,
//       patient_details,
//       problem_description,
//       health_status,
//       behavioral_assessment,
//       screening_scales,
//       vemp_data,
//       head_impulse_data,
//       vng_data,
//       positional_tests
//     } = req.body;

//     if (!identifier) {
//       return res.status(400).json({ error: 'Patient identifier is required' });
//     }

//     let result;

//     if (assessmentId) {
//       // Update complete assessment
//       const updateQuery = `
//         UPDATE vestibular_assessments 
//         SET 
//           patient_details = $1,
//           problem_description = $2,
//           health_status = $3,
//           behavioral_assessment = $4,
//           screening_scales = $5,
//           vemp_data = $6,
//           head_impulse_data = $7,
//           vng_data = $8,
//           positional_tests = $9,
//           date_of_assessment = $10,
//           updated_at = CURRENT_TIMESTAMP
//         WHERE id = $11
//         RETURNING *
//       `;
      
//       const values = [
//         patient_details,
//         problem_description,
//         health_status,
//         behavioral_assessment,
//         screening_scales,
//         vemp_data,
//         head_impulse_data,
//         vng_data,
//         positional_tests,
//         dateOfAssessment,
//         assessmentId
//       ];
      
//       result = await pool.query(updateQuery, values);
//     } else {
//       // Create new complete assessment
//       const insertQuery = `
//         INSERT INTO vestibular_assessments (
//           patient_identifier, date_of_assessment,
//           patient_details, problem_description, health_status,
//           behavioral_assessment, screening_scales, vemp_data,
//           head_impulse_data, vng_data, positional_tests
//         ) 
//         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
//         RETURNING *
//       `;
      
//       const values = [
//         identifier,
//         dateOfAssessment,
//         patient_details,
//         problem_description,
//         health_status,
//         behavioral_assessment,
//         screening_scales,
//         vemp_data,
//         head_impulse_data,
//         vng_data,
//         positional_tests
//       ];
      
//       result = await pool.query(insertQuery, values);
//     }

//     return res.json({
//       message: 'Assessment submitted successfully',
//       assessmentId: result.rows[0].id,
//       data: result.rows[0]
//     });

//   } catch (error) {
//     console.error('Error submitting assessment:', error);
//     return res.status(500).json({ error: 'Internal server error', details: error.message });
//   }
// });

// // ---------- GET ASSESSMENT BY ID ----------
// router.get('/assessment/:id', async (req, res) => {
//   try {
//     const { id } = req.params;
    
//     const result = await pool.query('SELECT * FROM vestibular_assessments WHERE id = $1', [id]);
    
//     if (result.rows.length === 0) {
//       return res.status(404).json({ error: 'Assessment not found' });
//     }
    
//     return res.json(result.rows[0]);
//   } catch (error) {
//     console.error('Error fetching assessment:', error);
//     return res.status(500).json({ error: 'Internal server error' });
//   }
// });

// // ---------- GET ALL ASSESSMENTS FOR PATIENT ----------
// router.get('/patient/:identifier', async (req, res) => {
//   try {
//     const { identifier } = req.params;
    
//     const result = await pool.query(
//       'SELECT * FROM vestibular_assessments WHERE patient_identifier = $1 ORDER BY created_at DESC',
//       [identifier]
//     );
    
//     return res.json(result.rows);
//   } catch (error) {
//     console.error('Error fetching patient assessments:', error);
//     return res.status(500).json({ error: 'Internal server error' });
//   }
// });

// module.exports = router;

const express = require('express');
const router = express.Router();
const pool = require('../db');

// ---------- SEARCH PATIENT AND EXISTING ASSESSMENT ----------
router.get('/search/:identifier', async (req, res) => {
  try {
    const { identifier } = req.params;
    
    if (!identifier) {
      return res.status(400).json({ error: 'Identifier is required' });
    }

    // Search for patient in registrations table
    const patientQuery = `
      SELECT * FROM registrations 
      WHERE op_number = $1 OR ip_number = $1 OR op_number ILIKE $2 OR ip_number ILIKE $2
      LIMIT 1
    `;
    
    const patientResult = await pool.query(patientQuery, [identifier, `%${identifier}%`]);
    
    if (patientResult.rows.length === 0) {
      return res.status(404).json({ error: 'Patient not found with this identifier' });
    }

    const patient = patientResult.rows[0];

    // Search for existing vestibular assessments (get all, not just latest)
    const assessmentQuery = `
      SELECT * FROM vestibular_assessments 
      WHERE patient_identifier = $1 
      ORDER BY date_of_assessment DESC, created_at DESC
    `;
    
    const assessmentResult = await pool.query(assessmentQuery, [patient.op_number || patient.ip_number]);

    return res.json({
      patient: {
        name: patient.name,
        age: patient.age,
        ip_number: patient.ip_number,
        op_number: patient.op_number,
        phone: patient.phone,
        address: patient.address
      },
      assessments: assessmentResult.rows // Return all assessments, not just latest
    });

  } catch (error) {
    console.error('Error searching for patient:', error);
    return res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// ---------- SAVE INDIVIDUAL SECTION ----------
router.post('/save-section', async (req, res) => {
  try {
    const {
      identifier,
      dateOfAssessment,
      assessmentId,
      patient_details,
      problem_description,
      health_status,
      behavioral_assessment,
      screening_scales,
      vemp_data,
      head_impulse_data,
      vng_data,
      positional_tests
    } = req.body;

    if (!identifier || !dateOfAssessment) {
      return res.status(400).json({ error: 'Patient identifier and assessment date are required' });
    }

    // Determine which section is being updated
    const sectionData = {};
    let sectionName = '';

    if (patient_details) {
      sectionData.patient_details = patient_details;
      sectionName = 'patient_details';
    } else if (problem_description) {
      sectionData.problem_description = problem_description;
      sectionName = 'problem_description';
    } else if (health_status) {
      sectionData.health_status = health_status;
      sectionName = 'health_status';
    } else if (behavioral_assessment) {
      sectionData.behavioral_assessment = behavioral_assessment;
      sectionName = 'behavioral_assessment';
    } else if (screening_scales) {
      sectionData.screening_scales = screening_scales;
      sectionName = 'screening_scales';
    } else if (vemp_data) {
      sectionData.vemp_data = vemp_data;
      sectionName = 'vemp_data';
    } else if (head_impulse_data) {
      sectionData.head_impulse_data = head_impulse_data;
      sectionName = 'head_impulse_data';
    } else if (vng_data) {
      sectionData.vng_data = vng_data;
      sectionName = 'vng_data';
    } else if (positional_tests) {
      sectionData.positional_tests = positional_tests;
      sectionName = 'positional_tests';
    }

    if (Object.keys(sectionData).length === 0) {
      return res.status(400).json({ error: 'No section data provided' });
    }

    let result;

    if (assessmentId) {
      // Check if the assessment exists and get its current date
      const existingAssessment = await pool.query(
        'SELECT date_of_assessment FROM vestibular_assessments WHERE id = $1',
        [assessmentId]
      );

      if (existingAssessment.rows.length === 0) {
        return res.status(404).json({ error: 'Assessment not found' });
      }

      const existingDate = new Date(existingAssessment.rows[0].date_of_assessment).toISOString().split('T')[0];
      const newDate = new Date(dateOfAssessment).toISOString().split('T')[0];

      // If date is different, create a new assessment instead of updating
      if (existingDate !== newDate) {
        // Get the complete existing assessment data
        const fullAssessment = await pool.query(
          'SELECT * FROM vestibular_assessments WHERE id = $1',
          [assessmentId]
        );

        if (fullAssessment.rows.length === 0) {
          return res.status(404).json({ error: 'Assessment not found' });
        }

        const existingData = fullAssessment.rows[0];

        // Create new assessment with existing data and updated section + new date
        const insertQuery = `
          INSERT INTO vestibular_assessments (
            patient_identifier, date_of_assessment,
            patient_details, problem_description, health_status,
            behavioral_assessment, screening_scales, vemp_data,
            head_impulse_data, vng_data, positional_tests
          ) 
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
          RETURNING *
        `;
        
        const values = [
          identifier,
          dateOfAssessment,
          sectionName === 'patient_details' ? patient_details : existingData.patient_details,
          sectionName === 'problem_description' ? problem_description : existingData.problem_description,
          sectionName === 'health_status' ? health_status : existingData.health_status,
          sectionName === 'behavioral_assessment' ? behavioral_assessment : existingData.behavioral_assessment,
          sectionName === 'screening_scales' ? screening_scales : existingData.screening_scales,
          sectionName === 'vemp_data' ? vemp_data : existingData.vemp_data,
          sectionName === 'head_impulse_data' ? head_impulse_data : existingData.head_impulse_data,
          sectionName === 'vng_data' ? vng_data : existingData.vng_data,
          sectionName === 'positional_tests' ? positional_tests : existingData.positional_tests
        ];
        
        result = await pool.query(insertQuery, values);
      } else {
        // Same date, update existing assessment
        const updateFields = Object.keys(sectionData).map((key, index) => 
          `${key} = $${index + 2}`
        ).join(', ');
        
        const updateQuery = `
          UPDATE vestibular_assessments 
          SET ${updateFields}, updated_at = CURRENT_TIMESTAMP
          WHERE id = $1
          RETURNING *
        `;
        
        const values = [assessmentId, ...Object.values(sectionData)];
        result = await pool.query(updateQuery, values);
      }
    } else {
      // Create new assessment
      const insertQuery = `
        INSERT INTO vestibular_assessments (
          patient_identifier, date_of_assessment, ${Object.keys(sectionData).join(', ')}
        ) 
        VALUES ($1, $2, ${Object.keys(sectionData).map((_, i) => `$${i + 3}`).join(', ')})
        RETURNING *
      `;
      
      const values = [identifier, dateOfAssessment, ...Object.values(sectionData)];
      result = await pool.query(insertQuery, values);
    }

    return res.json({
      message: `${sectionName} saved successfully`,
      assessmentId: result.rows[0].id,
      data: result.rows[0]
    });

  } catch (error) {
    console.error('Error saving section:', error);
    return res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// ---------- SUBMIT COMPLETE ASSESSMENT ----------
router.post('/submit', async (req, res) => {
  try {
    const {
      identifier,
      dateOfAssessment,
      assessmentId,
      patient_details,
      problem_description,
      health_status,
      behavioral_assessment,
      screening_scales,
      vemp_data,
      head_impulse_data,
      vng_data,
      positional_tests
    } = req.body;

    if (!identifier || !dateOfAssessment) {
      return res.status(400).json({ error: 'Patient identifier and assessment date are required' });
    }

    let result;

    if (assessmentId) {
      // Check if the assessment exists and get its current date
      const existingAssessment = await pool.query(
        'SELECT date_of_assessment FROM vestibular_assessments WHERE id = $1',
        [assessmentId]
      );

      if (existingAssessment.rows.length === 0) {
        return res.status(404).json({ error: 'Assessment not found' });
      }

      const existingDate = new Date(existingAssessment.rows[0].date_of_assessment).toISOString().split('T')[0];
      const newDate = new Date(dateOfAssessment).toISOString().split('T')[0];

      // If date is different, create a new assessment instead of updating
      if (existingDate !== newDate) {
        // Create new assessment with new date
        const insertQuery = `
          INSERT INTO vestibular_assessments (
            patient_identifier, date_of_assessment,
            patient_details, problem_description, health_status,
            behavioral_assessment, screening_scales, vemp_data,
            head_impulse_data, vng_data, positional_tests
          ) 
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
          RETURNING *
        `;
        
        const values = [
          identifier,
          dateOfAssessment,
          patient_details,
          problem_description,
          health_status,
          behavioral_assessment,
          screening_scales,
          vemp_data,
          head_impulse_data,
          vng_data,
          positional_tests
        ];
        
        result = await pool.query(insertQuery, values);
      } else {
        // Same date, update existing assessment
        const updateQuery = `
          UPDATE vestibular_assessments 
          SET 
            patient_details = $1,
            problem_description = $2,
            health_status = $3,
            behavioral_assessment = $4,
            screening_scales = $5,
            vemp_data = $6,
            head_impulse_data = $7,
            vng_data = $8,
            positional_tests = $9,
            date_of_assessment = $10,
            updated_at = CURRENT_TIMESTAMP
          WHERE id = $11
          RETURNING *
        `;
        
        const values = [
          patient_details,
          problem_description,
          health_status,
          behavioral_assessment,
          screening_scales,
          vemp_data,
          head_impulse_data,
          vng_data,
          positional_tests,
          dateOfAssessment,
          assessmentId
        ];
        
        result = await pool.query(updateQuery, values);
      }
    } else {
      // Create new assessment
      const insertQuery = `
        INSERT INTO vestibular_assessments (
          patient_identifier, date_of_assessment,
          patient_details, problem_description, health_status,
          behavioral_assessment, screening_scales, vemp_data,
          head_impulse_data, vng_data, positional_tests
        ) 
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING *
      `;
      
      const values = [
        identifier,
        dateOfAssessment,
        patient_details,
        problem_description,
        health_status,
        behavioral_assessment,
        screening_scales,
        vemp_data,
        head_impulse_data,
        vng_data,
        positional_tests
      ];
      
      result = await pool.query(insertQuery, values);
    }

    return res.json({
      message: 'Assessment submitted successfully',
      assessmentId: result.rows[0].id,
      data: result.rows[0]
    });

  } catch (error) {
    console.error('Error submitting assessment:', error);
    return res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// ---------- GET ASSESSMENT BY ID ----------
router.get('/assessment/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query('SELECT * FROM vestibular_assessments WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Assessment not found' });
    }
    
    return res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching assessment:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// ---------- GET ALL ASSESSMENTS FOR PATIENT ----------
router.get('/patient/:identifier', async (req, res) => {
  try {
    const { identifier } = req.params;
    
    const result = await pool.query(
      'SELECT * FROM vestibular_assessments WHERE patient_identifier = $1 ORDER BY date_of_assessment DESC, created_at DESC',
      [identifier]
    );
    
    return res.json(result.rows);
  } catch (error) {
    console.error('Error fetching patient assessments:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;