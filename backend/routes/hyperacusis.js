// // const express = require('express');
// // const router = express.Router();
// // const pool = require('../db');

// // // POST route to save hyperacusis data
// // router.post('/', async (req, res) => {
// //   try {
// //     const {
// //       patientId,
// //       date,
// //       otologicalCause,
// //       otologicalOther,
// //       neurologicalCause,
// //       neurologicalOther,
// //       psychologicalCause,
// //       psychologicalOther,
// //       hearingLossPresent,
// //       hearingLossEar,
// //       hearingLossType,
// //       hearingLossDegree,
// //       hearingLossConfig,
// //       hearingLossDuration,
// //       jhqSeverity,
// //       jhqValue,
// //       hqStatus,
// //       hqValue,
// //       recommendations
// //     } = req.body;

// //     const query = `
// //       INSERT INTO hyperacusis_data (
// //         patient_id, date,
// //         otological_cause, otological_other, neurological_cause, neurological_other,
// //         psychological_cause, psychological_other,
// //         hearing_loss_present, hearing_loss_ear, hearing_loss_type, hearing_loss_degree,
// //         hearing_loss_configuration, hearing_loss_duration,
// //         jhq_severity, jhq_score, hq_status, hq_score,
// //         ent_referral, sound_therapy, psychology_counseling, neurology_consultation,
// //         psychiatric_evaluation, yoga_meditation
// //       ) VALUES (
// //         $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24
// //       )
// //       RETURNING *
// //     `;

// //     const values = [
// //       patientId,
// //       date,
// //       otologicalCause,
// //       otologicalOther,
// //       neurologicalCause,
// //       neurologicalOther,
// //       psychologicalCause,
// //       psychologicalOther,
// //       hearingLossPresent,
// //       hearingLossEar,
// //       hearingLossType,
// //       hearingLossDegree,
// //       hearingLossConfig,
// //       hearingLossDuration,
// //       jhqSeverity,
// //       jhqValue,
// //       hqStatus,
// //       hqValue,
// //       recommendations.ent,
// //       recommendations.soundTherapy,
// //       recommendations.psychology,
// //       recommendations.neurology,
// //       recommendations.psychiatric,
// //       recommendations.yoga
// //     ];

// //     console.log('Number of values:', values.length);
// //     console.log('Values:', values);

// //     const result = await pool.query(query, values);
// //     res.json({
// //       message: 'Hyperacusis data saved successfully',
// //       data: result.rows[0]
// //     });
// //   } catch (error) {
// //     console.error('Error saving hyperacusis data:', error);
// //     res.status(500).json({ error: 'Internal server error' });
// //   }
// // });

// // // GET route to search for patients by IP/OP number
// // router.get('/search/:identifier', async (req, res) => {
// //   try {
// //     const { identifier } = req.params;
    
// //     const result = await pool.query(
// //       'SELECT * FROM registrations WHERE ip_number = $1 OR op_number = $1',
// //       [identifier]
// //     );
    
// //     if (result.rows.length === 0) {
// //       return res.status(404).json({ error: 'Patient not found' });
// //     }
    
// //     res.json(result.rows[0]);
// //   } catch (error) {
// //     console.error('Error searching for patient:', error);
// //     res.status(500).json({ error: 'Internal server error' });
// //   }
// // });

// // // GET route to retrieve hyperacusis data by patient ID
// // router.get('/patient/:patientId', async (req, res) => {
// //   try {
// //     const { patientId } = req.params;
// //     const result = await pool.query(
// //       'SELECT * FROM hyperacusis_data WHERE patient_id = $1 ORDER BY created_at DESC',
// //       [patientId]
// //     );
    
// //     res.json(result.rows);
// //   } catch (error) {
// //     console.error('Error fetching hyperacusis data:', error);
// //     res.status(500).json({ error: 'Internal server error' });
// //   }
// // });

// // // GET route to retrieve all hyperacusis data
// // router.get('/', async (req, res) => {
// //   try {
// //     const result = await pool.query(`
// //       SELECT hd.*, r.name, r.age, r.phone, r.ip_number, r.op_number
// //       FROM hyperacusis_data hd
// //       JOIN registrations r ON hd.patient_id = r.id
// //       ORDER BY hd.created_at DESC
// //     `);
// //     res.json(result.rows);
// //   } catch (error) {
// //     console.error('Error fetching hyperacusis data:', error);
// //     res.status(500).json({ error: 'Internal server error' });
// //   }
// // });

// // module.exports = router;


// const express = require('express');
// const router = express.Router();
// const pool = require('../db');

// // POST route to save hyperacusis data
// router.post('/', async (req, res) => {
//   try {
//     const {
//       patientId,
//       date,
//       otologicalCause,
//       otologicalOther,
//       neurologicalCause,
//       neurologicalOther,
//       psychologicalCause,
//       psychologicalOther,
//       hearingLossPresent,
//       hearingLossEar,
//       // Right ear details
//       hearingLossTypeRight,
//       hearingLossDegreeRight,
//       hearingLossConfigRight,
//       hearingLossDurationRight,
//       // Left ear details
//       hearingLossTypeLeft,
//       hearingLossDegreeLeft,
//       hearingLossConfigLeft,
//       hearingLossDurationLeft,
//       jhqSeverity,
//       jhqValue,
//       hqStatus,
//       hqValue,
//       recommendations
//     } = req.body;

//     // Convert boolean values to Yes/No
//     const convertToYesNo = (value) => value ? 'Yes' : 'No';
    
//     const query = `
//       INSERT INTO hyperacusis_data (
//         patient_id, date,
//         otological_cause, otological_other, neurological_cause, neurological_other,
//         psychological_cause, psychological_other,
//         hearing_loss_present, hearing_loss_ear, 
//         hearing_loss_type_right, hearing_loss_degree_right, hearing_loss_config_right, hearing_loss_duration_right,
//         hearing_loss_type_left, hearing_loss_degree_left, hearing_loss_config_left, hearing_loss_duration_left,
//         jhq_severity, jhq_score, hq_status, hq_score,
//         ent_referral, sound_therapy, psychology_counseling, neurology_consultation,
//         psychiatric_evaluation, yoga_meditation
//       ) VALUES (
//         $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28
//       )
//       RETURNING *
//     `;

//     const values = [
//       patientId,
//       date,
//       otologicalCause,
//       otologicalOther,
//       neurologicalCause,
//       neurologicalOther,
//       psychologicalCause,
//       psychologicalOther,
//       hearingLossPresent ? 'Yes' : 'No',
//       hearingLossEar,
//       // Right ear details
//       hearingLossTypeRight,
//       hearingLossDegreeRight,
//       hearingLossConfigRight,
//       hearingLossDurationRight,
//       // Left ear details
//       hearingLossTypeLeft,
//       hearingLossDegreeLeft,
//       hearingLossConfigLeft,
//       hearingLossDurationLeft,
//       jhqSeverity,
//       jhqValue,
//       hqStatus,
//       hqValue,
//       // Convert recommendations to Yes/No
//       convertToYesNo(recommendations.ent),
//       convertToYesNo(recommendations.soundTherapy),
//       convertToYesNo(recommendations.psychology),
//       convertToYesNo(recommendations.neurology),
//       convertToYesNo(recommendations.psychiatric),
//       convertToYesNo(recommendations.yoga)
//     ];

//     console.log('Saving hyperacusis data with values:', values);
//     console.log('Number of values:', values.length);

//     const result = await pool.query(query, values);
//     res.json({
//       message: 'Hyperacusis data saved successfully',
//       data: result.rows[0]
//     });
//   } catch (error) {
//     console.error('Error saving hyperacusis data:', error);
//     res.status(500).json({ error: 'Internal server error' });
//   }
// });
// // GET route to search for patients by IP/OP number
// router.get('/search/:identifier', async (req, res) => {
//   try {
//     const { identifier } = req.params;
    
//     const result = await pool.query(
//       'SELECT * FROM registrations WHERE ip_number = $1 OR op_number = $1',
//       [identifier]
//     );
    
//     if (result.rows.length === 0) {
//       return res.status(404).json({ error: 'Patient not found' });
//     }
    
//     res.json(result.rows[0]);
//   } catch (error) {
//     console.error('Error searching for patient:', error);
//     res.status(500).json({ error: 'Internal server error' });
//   }
// });

// // GET route to retrieve hyperacusis data by patient ID
// router.get('/patient/:patientId', async (req, res) => {
//   try {
//     const { patientId } = req.params;
//     const result = await pool.query(
//       'SELECT * FROM hyperacusis_data WHERE patient_id = $1 ORDER BY created_at DESC',
//       [patientId]
//     );
    
//     res.json(result.rows);
//   } catch (error) {
//     console.error('Error fetching hyperacusis data:', error);
//     res.status(500).json({ error: 'Internal server error' });
//   }
// });

// // GET route to retrieve all hyperacusis data
// router.get('/', async (req, res) => {
//   try {
//     const result = await pool.query(`
//       SELECT hd.*, r.name, r.age, r.phone, r.ip_number, r.op_number
//       FROM hyperacusis_data hd
//       JOIN registrations r ON hd.patient_id = r.id
//       ORDER BY hd.created_at DESC
//     `);
//     res.json(result.rows);
//   } catch (error) {
//     console.error('Error fetching hyperacusis data:', error);
//     res.status(500).json({ error: 'Internal server error' });
//   }
// });

// // PUT route to update hyperacusis data
// router.put('/:id', async (req, res) => {
//   try {
//     const { id } = req.params;
//     const {
//       patientId,
//       date,
//       otologicalCause,
//       otologicalOther,
//       neurologicalCause,
//       neurologicalOther,
//       psychologicalCause,
//       psychologicalOther,
//       hearingLossPresent,
//       hearingLossEar,
//       // Right ear details
//       hearingLossTypeRight,
//       hearingLossDegreeRight,
//       hearingLossConfigRight,
//       hearingLossDurationRight,
//       // Left ear details
//       hearingLossTypeLeft,
//       hearingLossDegreeLeft,
//       hearingLossConfigLeft,
//       hearingLossDurationLeft,
//       jhqSeverity,
//       jhqValue,
//       hqStatus,
//       hqValue,
//       recommendations
//     } = req.body;

//     // Convert boolean values to Yes/No
//     const convertToYesNo = (value) => value ? 'Yes' : 'No';
    
//     const query = `
//       UPDATE hyperacusis_data SET
//         patient_id = $1,
//         date = $2,
//         otological_cause = $3,
//         otological_other = $4,
//         neurological_cause = $5,
//         neurological_other = $6,
//         psychological_cause = $7,
//         psychological_other = $8,
//         hearing_loss_present = $9,
//         hearing_loss_ear = $10,
//         hearing_loss_type_right = $11,
//         hearing_loss_degree_right = $12,
//         hearing_loss_config_right = $13,
//         hearing_loss_duration_right = $14,
//         hearing_loss_type_left = $15,
//         hearing_loss_degree_left = $16,
//         hearing_loss_config_left = $17,
//         hearing_loss_duration_left = $18,
//         jhq_severity = $19,
//         jhq_score = $20,
//         hq_status = $21,
//         hq_score = $22,
//         ent_referral = $23,
//         sound_therapy = $24,
//         psychology_counseling = $25,
//         neurology_consultation = $26,
//         psychiatric_evaluation = $27,
//         yoga_meditation = $28
//       WHERE id = $29
//       RETURNING *
//     `;

//     const values = [
//       patientId,
//       date,
//       otologicalCause,
//       otologicalOther,
//       neurologicalCause,
//       neurologicalOther,
//       psychologicalCause,
//       psychologicalOther,
//       hearingLossPresent ? 'Yes' : 'No',
//       hearingLossEar,
//       // Right ear details
//       hearingLossTypeRight,
//       hearingLossDegreeRight,
//       hearingLossConfigRight,
//       hearingLossDurationRight,
//       // Left ear details
//       hearingLossTypeLeft,
//       hearingLossDegreeLeft,
//       hearingLossConfigLeft,
//       hearingLossDurationLeft,
//       jhqSeverity,
//       jhqValue,
//       hqStatus,
//       hqValue,
//       // Convert recommendations to Yes/No
//       convertToYesNo(recommendations.ent),
//       convertToYesNo(recommendations.soundTherapy),
//       convertToYesNo(recommendations.psychology),
//       convertToYesNo(recommendations.neurology),
//       convertToYesNo(recommendations.psychiatric),
//       convertToYesNo(recommendations.yoga),
//       id
//     ];

//     const result = await pool.query(query, values);
    
//     if (result.rows.length === 0) {
//       return res.status(404).json({ error: 'Hyperacusis record not found' });
//     }
    
//     res.json({
//       message: 'Hyperacusis data updated successfully',
//       data: result.rows[0]
//     });
//   } catch (error) {
//     console.error('Error updating hyperacusis data:', error);
//     res.status(500).json({ error: 'Internal server error' });
//   }
// });

// // DELETE route to remove hyperacusis data
// router.delete('/:id', async (req, res) => {
//   try {
//     const { id } = req.params;
    
//     const result = await pool.query(
//       'DELETE FROM hyperacusis_data WHERE id = $1 RETURNING *',
//       [id]
//     );
    
//     if (result.rows.length === 0) {
//       return res.status(404).json({ error: 'Hyperacusis record not found' });
//     }
    
//     res.json({ message: 'Hyperacusis data deleted successfully' });
//   } catch (error) {
//     console.error('Error deleting hyperacusis data:', error);
//     res.status(500).json({ error: 'Internal server error' });
//   }
// });

// module.exports = router;
const express = require('express');
const router = express.Router();
const pool = require('../db');

// POST route to save hyperacusis data
router.post('/', async (req, res) => {
  try {
    const {
      patientId,
      date,
      // Demographic data
      patientName,
      patientPhone,
      patientIpNumber,
      patientOpNumber,
      patientAddress,
      // Hyperacusis data
      otologicalCause,
      otologicalOther,
      neurologicalCause,
      neurologicalOther,
      psychologicalCause,
      psychologicalOther,
      hearingLossPresent,
      hearingLossEar,
      // Right ear details
      hearingLossTypeRight,
      hearingLossDegreeRight,
      hearingLossConfigRight,
      hearingLossDurationRight,
      // Left ear details
      hearingLossTypeLeft,
      hearingLossDegreeLeft,
      hearingLossConfigLeft,
      hearingLossDurationLeft,
      jhqSeverity,
      jhqValue,
      hqStatus,
      hqValue,
      recommendations
    } = req.body;

    // Convert boolean values to Yes/No
    const convertToYesNo = (value) => value ? 'Yes' : 'No';
    
    const query = `
      INSERT INTO hyperacusis_data (
        patient_id, date,
        patient_name, patient_phone, patient_ip_number, patient_op_number, patient_address,
        otological_cause, otological_other, neurological_cause, neurological_other,
        psychological_cause, psychological_other,
        hearing_loss_present, hearing_loss_ear, 
        hearing_loss_type_right, hearing_loss_degree_right, hearing_loss_config_right, hearing_loss_duration_right,
        hearing_loss_type_left, hearing_loss_degree_left, hearing_loss_config_left, hearing_loss_duration_left,
        jhq_severity, jhq_score, hq_status, hq_score,
        ent_referral, sound_therapy, psychology_counseling, neurology_consultation,
        psychiatric_evaluation, yoga_meditation
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33
      )
      RETURNING *
    `;

    const values = [
      patientId,
      date,
      // Demographic data
      patientName,
      patientPhone,
      patientIpNumber,
      patientOpNumber,
      patientAddress,
      // Hyperacusis data
      otologicalCause,
      otologicalOther,
      neurologicalCause,
      neurologicalOther,
      psychologicalCause,
      psychologicalOther,
      hearingLossPresent ? 'Yes' : 'No',
      hearingLossEar,
      // Right ear details
      hearingLossTypeRight,
      hearingLossDegreeRight,
      hearingLossConfigRight,
      hearingLossDurationRight,
      // Left ear details
      hearingLossTypeLeft,
      hearingLossDegreeLeft,
      hearingLossConfigLeft,
      hearingLossDurationLeft,
      jhqSeverity,
      jhqValue,
      hqStatus,
      hqValue,
      // Convert recommendations to Yes/No
      convertToYesNo(recommendations.ent),
      convertToYesNo(recommendations.soundTherapy),
      convertToYesNo(recommendations.psychology),
      convertToYesNo(recommendations.neurology),
      convertToYesNo(recommendations.psychiatric),
      convertToYesNo(recommendations.yoga)
    ];

    console.log('Saving hyperacusis data with values:', values);
    console.log('Number of values:', values.length);

    const result = await pool.query(query, values);
    res.json({
      message: 'Hyperacusis data saved successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error saving hyperacusis data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET route to search for patients by IP/OP number

router.get('/search/:identifier', async (req, res) => {
  try {
    const { identifier } = req.params;
    
    const result = await pool.query(
      'SELECT * FROM registrations WHERE ip_number = $1 OR op_number = $1',
      [identifier]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Patient not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error searching for patient:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET route to retrieve hyperacusis data by patient ID
router.get('/patient/:patientId', async (req, res) => {
  try {
    const { patientId } = req.params;
    const result = await pool.query(
      'SELECT * FROM hyperacusis_data WHERE patient_id = $1 ORDER BY created_at DESC',
      [patientId]
    );
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching hyperacusis data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET route to retrieve all hyperacusis data
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT hd.*, r.name, r.age, r.phone, r.ip_number, r.op_number, r.address
      FROM hyperacusis_data hd
      JOIN registrations r ON hd.patient_id = r.id
      ORDER BY hd.created_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching hyperacusis data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;