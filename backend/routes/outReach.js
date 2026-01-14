// const express = require('express');
// const router = express.Router();
// const pool = require('../db');

// // POST - Save outreach evaluation
// router.post('/', async (req, res) => {
//   const client = await pool.connect();
//   try {
//     const {
//       dateOfAssessment,
//       serviceType,
//       demographic,
//       questionnaire,
//       otoscopy,
//       tympanometry,
//       hearingTest,
//       diagnosis,
//       recommendations,
//       hearingAid
//     } = req.body;

//     // Convert empty date strings to null
//     const formattedDate = dateOfAssessment === '' ? null : dateOfAssessment;

//     // Extract individual threshold values
//     const thresholds = hearingTest.thresholds || Array(10).fill('');

//     const query = `
//       INSERT INTO outreach_evaluations (
//         date_of_assessment, service_type,
//         name, age, gender, address, education, marital_status, area, 
//         socio_economic_status, systemic_illness, associated_problems, 
//         under_medication, habits_type, habits_frequency,
//         self_report_hearing_difficulties, self_report_speech_perception, 
//         self_report_tinnitus, self_report_vertigo, self_report_noise_exposure, 
//         self_report_ear_pain, self_report_ear_discharge,
//         hearing_aid_used, hearing_aid_ear, hearing_aid_duration, 
//         hearing_aid_pattern, hearing_aid_hours,
//         scap_a, mmse, moca_visospatial, moca_naming, moca_memory, 
//         moca_attention, moca_language, moca_abstraction, moca_delayed_recall, 
//         moca_orientation, moca_total, moca_interpretation,
//         otoscopy_ear, otoscopy_right_result, otoscopy_right_notes, 
//         otoscopy_left_result, otoscopy_left_notes,
//         tympanometry_ear, tympanometry_right, tympanometry_left,
//         hearing_test_ear, hearing_test_mode, 
//         hearing_test_threshold_250, hearing_test_threshold_500, 
//         hearing_test_threshold_750, hearing_test_threshold_1000, 
//         hearing_test_threshold_1500, hearing_test_threshold_2000, 
//         hearing_test_threshold_3000, hearing_test_threshold_4000, 
//         hearing_test_threshold_6000, hearing_test_threshold_8000,
//         diagnosis_right, diagnosis_left, diagnosis_medical,
//         recommendations_audiological, recommendations_psychological, 
//         recommendations_medical, recommendations_hat, recommendations_speech_evaluation,
//         hat_ear, hat_condition, hat_stimuli, hat_questions, hat_words
//       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, $37, $38, $39, $40, $41, $42, $43, $44, $45, $46, $47, $48, $49, $50, $51, $52, $53, $54, $55, $56, $57, $58, $59, $60, $61, $62, $63, $64, $65, $66, $67, $68, $69, $70, $71, $72)
//       RETURNING *;
//     `;

//     const values = [
//       // General Information (2)
//       formattedDate, serviceType,
      
//       // Demographic Information (13)
//       demographic.name, demographic.age, demographic.gender, demographic.address, 
//       demographic.education, demographic.maritalStatus, demographic.area,
//       demographic.socioEconomicStatus, demographic.systemicIllness, 
//       demographic.associatedProblems, demographic.underMedication,
//       demographic.habits.type, demographic.habits.frequency,
      
//       // Self Report (7)
//       demographic.selfReport.hearingDifficulties, demographic.selfReport.speechPerception,
//       demographic.selfReport.tinnitus, demographic.selfReport.vertigo,
//       demographic.selfReport.noiseExposure, demographic.selfReport.earPain,
//       demographic.selfReport.earDischarge,
      
//       // Hearing Aid Information (5)
//       demographic.hearingAidUsed, demographic.hearingAidEar, demographic.hearingAidDuration,
//       demographic.hearingAidPattern, demographic.hearingAidHours,
      
//       // Questionnaire (12)
//       questionnaire.scapA, questionnaire.mmse, questionnaire.moca.visospatial,
//       questionnaire.moca.naming, questionnaire.moca.memory, questionnaire.moca.attention,
//       questionnaire.moca.language, questionnaire.moca.abstraction, 
//       questionnaire.moca.delayedRecall, questionnaire.moca.orientation,
//       questionnaire.moca.total, questionnaire.mocaInterpretation,
      
//       // Otoscopy (5)
//       otoscopy.ear, otoscopy.right.result, otoscopy.right.notes,
//       otoscopy.left.result, otoscopy.left.notes,
      
//       // Tympanometry (3)
//       tympanometry.ear, tympanometry.right, tympanometry.left,
      
//       // Hearing Test (12)
//       hearingTest.ear, hearingTest.mode, 
//       thresholds[0] || '', thresholds[1] || '', thresholds[2] || '', 
//       thresholds[3] || '', thresholds[4] || '', thresholds[5] || '', 
//       thresholds[6] || '', thresholds[7] || '', thresholds[8] || '', 
//       thresholds[9] || '',
      
//       // Diagnosis (3)
//       diagnosis.right, diagnosis.left, diagnosis.medical,
      
//       // Recommendations (5)
//       recommendations.audiological, recommendations.psychological,
//       recommendations.medical, recommendations.HAT, recommendations.SpeechEvaluation,
      
//       // Hearing Aid Trial (5)
//       hearingAid?.ear || null, hearingAid?.condition || null, 
//       hearingAid?.stimuli || null, hearingAid?.questions || null, 
//       hearingAid?.words || null
//     ];

//     console.log('Number of values:', values.length); // Should be 72
//     console.log('Number of placeholders in query:', query.split('$').length - 1); // Should be 72

//     const result = await client.query(query, values);
//     res.status(201).json({
//       message: 'Outreach evaluation saved successfully',
//       data: result.rows[0]
//     });
//   } catch (error) {
//     console.error('Error saving outreach evaluation:', error);
//     res.status(500).json({ 
//       error: 'Failed to save outreach evaluation',
//       details: error.message 
//     });
//   } finally {
//     client.release();
//   }
// });

// // GET - Retrieve all outreach evaluations
// router.get('/', async (req, res) => {
//   const client = await pool.connect();
//   try {
//     const query = 'SELECT * FROM outreach_evaluations ORDER BY created_at DESC';
//     const result = await client.query(query);
//     res.json(result.rows);
//   } catch (error) {
//     console.error('Error fetching outreach evaluations:', error);
//     res.status(500).json({ error: 'Failed to fetch outreach evaluations' });
//   } finally {
//     client.release();
//   }
// });

// // GET - Retrieve specific outreach evaluation by ID
// router.get('/:id', async (req, res) => {
//   const client = await pool.connect();
//   try {
//     const { id } = req.params;
//     const query = 'SELECT * FROM outreach_evaluations WHERE id = $1';
//     const result = await client.query(query, [id]);
    
//     if (result.rows.length === 0) {
//       return res.status(404).json({ error: 'Outreach evaluation not found' });
//     }
    
//     res.json(result.rows[0]);
//   } catch (error) {
//     console.error('Error fetching outreach evaluation:', error);
//     res.status(500).json({ error: 'Failed to fetch outreach evaluation' });
//   } finally {
//     client.release();
//   }
// });

// module.exports = router;
const express = require('express');
const router = express.Router();
const pool = require('../db');

// POST - Save outreach evaluation
router.post('/', async (req, res) => {
  const client = await pool.connect();
  try {
    const {
      dateOfAssessment,
      serviceType,
      demographic,
      questionnaire,
      otoscopy,
      tympanometry,
      hearingTest,
      diagnosis,
      recommendations,
      hearingAid
    } = req.body;

    // Convert empty date strings to null
    const formattedDate = dateOfAssessment === '' ? null : dateOfAssessment;

    // Extract hearing test arrays (with defaults)
    const rightAC = hearingTest?.rightAC || Array(10).fill('');
    const rightBC = hearingTest?.rightBC || Array(10).fill('');
    const leftAC = hearingTest?.leftAC || Array(10).fill('');
    const leftBC = hearingTest?.leftBC || Array(10).fill('');

    // Convert associatedProblems to PostgreSQL array format
    const associatedProblems = demographic?.associatedProblems || [];
    const pgArray = associatedProblems.length > 0 ? 
      `{${associatedProblems.map(item => `"${item}"`).join(',')}}` : 
      '{}';

    // Build the query with 98 columns
    const query = `
      INSERT INTO outreach_evaluations (
        date_of_assessment, service_type,
        name, age, gender, address, education, marital_status, area, 
        socio_economic_status, systemic_illness, associated_problems, 
        under_medication, habits_type, habits_frequency,
        self_report_hearing_difficulties, self_report_speech_perception, 
        self_report_tinnitus, self_report_vertigo, self_report_noise_exposure, 
        self_report_ear_pain, self_report_ear_discharge,
        hearing_aid_used, hearing_aid_ear, hearing_aid_duration, 
        hearing_aid_pattern, hearing_aid_hours,
        scap_a, mmse, moca_visospatial, moca_naming, moca_memory, 
        moca_attention, moca_language, moca_abstraction, moca_delayed_recall, 
        moca_orientation, moca_total, moca_interpretation,
        otoscopy_ear, otoscopy_right_result, otoscopy_left_result,
        tympanometry_ear, tympanometry_right, tympanometry_left,
        -- Right AC thresholds (10)
        right_ac_250, right_ac_500, right_ac_750, right_ac_1000,
        right_ac_1500, right_ac_2000, right_ac_3000, right_ac_4000,
        right_ac_6000, right_ac_8000,
        -- Right BC thresholds (10)
        right_bc_250, right_bc_500, right_bc_750, right_bc_1000,
        right_bc_1500, right_bc_2000, right_bc_3000, right_bc_4000,
        right_bc_6000, right_bc_8000,
        -- Left AC thresholds (10)
        left_ac_250, left_ac_500, left_ac_750, left_ac_1000,
        left_ac_1500, left_ac_2000, left_ac_3000, left_ac_4000,
        left_ac_6000, left_ac_8000,
        -- Left BC thresholds (10)
        left_bc_250, left_bc_500, left_bc_750, left_bc_1000,
        left_bc_1500, left_bc_2000, left_bc_3000, left_bc_4000,
        left_bc_6000, left_bc_8000,
        diagnosis_right, diagnosis_left, diagnosis_medical,
        recommendations_audiological, recommendations_psychological, 
        recommendations_medical, recommendations_hat, recommendations_speech_evaluation,
        hat_ear, hat_condition, hat_stimuli, hat_questions, hat_words
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 
        $11, $12, $13, $14, $15, $16, $17, $18, $19, $20,
        $21, $22, $23, $24, $25, $26, $27, $28, $29, $30,
        $31, $32, $33, $34, $35, $36, $37, $38, $39, $40,
        $41, $42, $43, $44, $45, $46, $47, $48, $49, $50,
        $51, $52, $53, $54, $55, $56, $57, $58, $59, $60,
        $61, $62, $63, $64, $65, $66, $67, $68, $69, $70,
        $71, $72, $73, $74, $75, $76, $77, $78, $79, $80,
        $81, $82, $83, $84, $85, $86, $87, $88, $89, $90,
        $91, $92, $93, $94, $95, $96, $97, $98
      )
      RETURNING *;
    `;

    const values = [
      // General Information (2)
      formattedDate, serviceType || 'oldAgeHome',
      
      // Demographic Information (13)
      demographic?.name || '', 
      demographic?.age || '', 
      demographic?.gender || '', 
      demographic?.address || '', 
      demographic?.education || '', 
      demographic?.maritalStatus || '', 
      demographic?.area || '',
      demographic?.socioEconomicStatus || '', 
      demographic?.systemicIllness || '', 
      pgArray, // PostgreSQL array format, NOT JSON string
      demographic?.underMedication || false,
      demographic?.habits?.type || '', 
      demographic?.habits?.frequency || '',
      
      // Self Report (7)
      demographic?.selfReport?.hearingDifficulties || '',
      demographic?.selfReport?.speechPerception || '',
      demographic?.selfReport?.tinnitus || '',
      demographic?.selfReport?.vertigo || '',
      demographic?.selfReport?.noiseExposure || '',
      demographic?.selfReport?.earPain || '',
      demographic?.selfReport?.earDischarge || '',
      
      // Hearing Aid Information (5)
      demographic?.hearingAidUsed || false, 
      demographic?.hearingAidEar || '', 
      demographic?.hearingAidDuration || '',
      demographic?.hearingAidPattern || '', 
      demographic?.hearingAidHours || '',
      
      // Questionnaire (12)
      questionnaire?.scapA || '',
      questionnaire?.mmse || '',
      questionnaire?.moca?.visospatial || '',
      questionnaire?.moca?.naming || '',
      questionnaire?.moca?.memory || '',
      questionnaire?.moca?.attention || '',
      questionnaire?.moca?.language || '',
      questionnaire?.moca?.abstraction || '', 
      questionnaire?.moca?.delayedRecall || '',
      questionnaire?.moca?.orientation || '',
      questionnaire?.moca?.total || '',
      questionnaire?.mocaInterpretation || '',
      
      // Otoscopy (3)
      otoscopy?.ear || 'right',
      otoscopy?.right?.result || '',
      otoscopy?.left?.result || '',
      
      // Tympanometry (3)
      tympanometry?.ear || 'right',
      tympanometry?.right || '',
      tympanometry?.left || '',
      
      // Right AC thresholds (10)
      rightAC[0] || '', rightAC[1] || '', rightAC[2] || '', rightAC[3] || '',
      rightAC[4] || '', rightAC[5] || '', rightAC[6] || '', rightAC[7] || '',
      rightAC[8] || '', rightAC[9] || '',
      
      // Right BC thresholds (10)
      rightBC[0] || '', rightBC[1] || '', rightBC[2] || '', rightBC[3] || '',
      rightBC[4] || '', rightBC[5] || '', rightBC[6] || '', rightBC[7] || '',
      rightBC[8] || '', rightBC[9] || '',
      
      // Left AC thresholds (10)
      leftAC[0] || '', leftAC[1] || '', leftAC[2] || '', leftAC[3] || '',
      leftAC[4] || '', leftAC[5] || '', leftAC[6] || '', leftAC[7] || '',
      leftAC[8] || '', leftAC[9] || '',
      
      // Left BC thresholds (10)
      leftBC[0] || '', leftBC[1] || '', leftBC[2] || '', leftBC[3] || '',
      leftBC[4] || '', leftBC[5] || '', leftBC[6] || '', leftBC[7] || '',
      leftBC[8] || '', leftBC[9] || '',
      
      // Diagnosis (3)
      diagnosis?.right || '',
      diagnosis?.left || '',
      diagnosis?.medical || '',
      
      // Recommendations (5)
      recommendations?.audiological || false,
      recommendations?.psychological || false,
      recommendations?.medical || false,
      recommendations?.HAT || false,
      recommendations?.SpeechEvaluation || false,
      
      // Hearing Aid Trial (5)
      hearingAid?.ear || null, 
      hearingAid?.condition || null, 
      hearingAid?.stimuli || null, 
      hearingAid?.questions || null, 
      hearingAid?.words || null
    ];

    console.log('DEBUG: Number of values:', values.length);
    console.log('DEBUG: Number of placeholders:', query.split('$').length - 1);
    console.log('DEBUG: Associated problems array:', pgArray);

    const result = await client.query(query, values);
    res.status(201).json({
      message: 'Outreach evaluation saved successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error saving outreach evaluation:', error);
    res.status(500).json({ 
      error: 'Failed to save outreach evaluation',
      details: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  } finally {
    client.release();
  }
});

// GET - Retrieve all outreach evaluations
router.get('/', async (req, res) => {
  const client = await pool.connect();
  try {
    const query = `
      SELECT *,
        ARRAY[
          right_ac_250, right_ac_500, right_ac_750, right_ac_1000,
          right_ac_1500, right_ac_2000, right_ac_3000, right_ac_4000,
          right_ac_6000, right_ac_8000
        ] as right_ac_thresholds,
        ARRAY[
          right_bc_250, right_bc_500, right_bc_750, right_bc_1000,
          right_bc_1500, right_bc_2000, right_bc_3000, right_bc_4000,
          right_bc_6000, right_bc_8000
        ] as right_bc_thresholds,
        ARRAY[
          left_ac_250, left_ac_500, left_ac_750, left_ac_1000,
          left_ac_1500, left_ac_2000, left_ac_3000, left_ac_4000,
          left_ac_6000, left_ac_8000
        ] as left_ac_thresholds,
        ARRAY[
          left_bc_250, left_bc_500, left_bc_750, left_bc_1000,
          left_bc_1500, left_bc_2000, left_bc_3000, left_bc_4000,
          left_bc_6000, left_bc_8000
        ] as left_bc_thresholds
      FROM outreach_evaluations 
      ORDER BY created_at DESC
    `;
    const result = await client.query(query);
    
    // Format the results - associated_problems is already an array
    const formattedResults = result.rows.map(row => {
      return {
        ...row,
        hearingTest: {
          rightAC: row.right_ac_thresholds,
          rightBC: row.right_bc_thresholds,
          leftAC: row.left_ac_thresholds,
          leftBC: row.left_bc_thresholds
        }
      };
    });
    
    res.json(formattedResults);
  } catch (error) {
    console.error('Error fetching outreach evaluations:', error);
    res.status(500).json({ 
      error: 'Failed to fetch outreach evaluations',
      details: error.message 
    });
  } finally {
    client.release();
  }
});

// GET - Retrieve specific outreach evaluation by ID
router.get('/:id', async (req, res) => {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    const query = `
      SELECT *,
        ARRAY[
          right_ac_250, right_ac_500, right_ac_750, right_ac_1000,
          right_ac_1500, right_ac_2000, right_ac_3000, right_ac_4000,
          right_ac_6000, right_ac_8000
        ] as right_ac_thresholds,
        ARRAY[
          right_bc_250, right_bc_500, right_bc_750, right_bc_1000,
          right_bc_1500, right_bc_2000, right_bc_3000, right_bc_4000,
          right_bc_6000, right_bc_8000
        ] as right_bc_thresholds,
        ARRAY[
          left_ac_250, left_ac_500, left_ac_750, left_ac_1000,
          left_ac_1500, left_ac_2000, left_ac_3000, left_ac_4000,
          left_ac_6000, left_ac_8000
        ] as left_ac_thresholds,
        ARRAY[
          left_bc_250, left_bc_500, left_bc_750, left_bc_1000,
          left_bc_1500, left_bc_2000, left_bc_3000, left_bc_4000,
          left_bc_6000, left_bc_8000
        ] as left_bc_thresholds
      FROM outreach_evaluations WHERE id = $1
    `;
    const result = await client.query(query, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Outreach evaluation not found' });
    }
    
    const row = result.rows[0];
    
    const formattedResult = {
      ...row,
      hearingTest: {
        rightAC: row.right_ac_thresholds,
        rightBC: row.right_bc_thresholds,
        leftAC: row.left_ac_thresholds,
        leftBC: row.left_bc_thresholds
      }
    };
    
    res.json(formattedResult);
  } catch (error) {
    console.error('Error fetching outreach evaluation:', error);
    res.status(500).json({ 
      error: 'Failed to fetch outreach evaluation',
      details: error.message 
    });
  } finally {
    client.release();
  }
});

module.exports = router;