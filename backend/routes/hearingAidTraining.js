// const express = require('express');
// const router = express.Router();
// const pool = require('../db');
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
// // Get saved hearing information for a patient
// router.get('/hearing-info/:opNumber', async (req, res) => {
//   try {
//     const { opNumber } = req.params;
//     const result = await pool.query(
//       `SELECT * FROM hearing_info_trials 
//        WHERE op_number = $1 
//        ORDER BY entry_number ASC`,
//       [opNumber]
//     );
    
//     res.json(result.rows);
//   } catch (error) {
//     console.error('Error fetching hearing info:', error);
//     res.status(500).json({ error: 'Internal server error' });
//   }
// });

// // Get saved testing conditions for a patient
// router.get('/testing-conditions/:opNumber', async (req, res) => {
//   try {
//     const { opNumber } = req.params;
//     const result = await pool.query(
//       `SELECT * FROM testing_conditions_trials 
//        WHERE op_number = $1 
//        ORDER BY entry_number ASC`,
//       [opNumber]
//     );
    
//     res.json(result.rows);
//   } catch (error) {
//     console.error('Error fetching testing conditions:', error);
//     res.status(500).json({ error: 'Internal server error' });
//   }
// });

// // Save hearing information (creates new entry each time)
// router.post('/save-hearing-info', async (req, res) => {
//   try {
//     const { 
//       opNumber, 
//       date, 
//       pd, 
//       configuration, 
//       durationHL, 
//       onset, 
//       firstTimeUser, 
//       userType, 
//       dailyUsage, 
//       advice,
//       patientName,
//       patientIpNumber,
//       patientOpNumber,
//       patientInternalNumber
//     } = req.body;
    
//     // Get the next entry number for this patient
//     const entryNumberResult = await pool.query(
//       `SELECT COALESCE(MAX(entry_number), 0) + 1 as next_entry_number 
//        FROM hearing_info_trials 
//        WHERE op_number = $1`,
//       [opNumber]
//     );
    
//     const nextEntryNumber = entryNumberResult.rows[0].next_entry_number;

//     await pool.query(
//       `INSERT INTO hearing_info_trials 
//        (op_number, entry_number, date_of_assessment, pd, configuration, duration_hl, onset, 
//         first_time_user, user_type, daily_usage, advice, patient_name, 
//         patient_ip_number, patient_op_number, patient_internal_number) 
//        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
//       [opNumber, nextEntryNumber, date, pd, configuration, durationHL, onset, 
//        firstTimeUser, userType, dailyUsage, advice, patientName, 
//        patientIpNumber, patientOpNumber, patientInternalNumber]
//     );
    
//     res.json({ message: 'Hearing information saved successfully' });
//   } catch (error) {
//     console.error('Error saving hearing information:', error);
//     res.status(500).json({ error: 'Internal server error' });
//   }
// });

// // Save testing conditions (creates new entry each time)
// router.post('/save-testing-conditions', async (req, res) => {
//   try {
//     const { 
//       opNumber,
//       condition,
//       scheme,
//       ear,
//       presentationLevel,
//       mode,
//       testingEnvironment,
//       snrValue,
//       response500,
//       response1khz,
//       response2khz,
//       response4khz,
//       responseWordLow,
//       responseWordHigh,
//       responseSentences,
//       tolerance,
//       recommendedHACompany,
//       recommendedHAModel,
//       recommendedHAStyle,
//       patientName,
//       patientIpNumber,
//       patientOpNumber,
//       patientInternalNumber
//     } = req.body;
    
//     // Get the next entry number for this patient
//     const entryNumberResult = await pool.query(
//       `SELECT COALESCE(MAX(entry_number), 0) + 1 as next_entry_number 
//        FROM testing_conditions_trials 
//        WHERE op_number = $1`,
//       [opNumber]
//     );
    
//     const nextEntryNumber = entryNumberResult.rows[0].next_entry_number;

//     await pool.query(
//       `INSERT INTO testing_conditions_trials 
//        (op_number, entry_number, test_condition, scheme, ear, presentation_level, mode, 
//         testing_environment, snr_value, response_500, response_1khz, response_2khz, 
//         response_4khz, response_word_low, response_word_high, response_sentences, 
//         tolerance, recommended_ha_company, recommended_ha_model, recommended_ha_style,
//         patient_name, patient_ip_number, patient_op_number, patient_internal_number) 
//        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24)`,
//       [opNumber, nextEntryNumber, condition, scheme, ear, presentationLevel, mode, 
//        testingEnvironment, snrValue, response500, response1khz, response2khz, 
//        response4khz, responseWordLow, responseWordHigh, responseSentences, tolerance, 
//        recommendedHACompany, recommendedHAModel, recommendedHAStyle, patientName, 
//        patientIpNumber, patientOpNumber, patientInternalNumber]
//     );
    
//     res.json({ message: 'Testing conditions saved successfully' });
//   } catch (error) {
//     console.error('Error saving testing conditions:', error);
//     res.status(500).json({ error: 'Internal server error' });
//   }
// });

// // Submit all data (mark all entries as final)
// router.post('/submit-all', async (req, res) => {
//   try {
//     const { opNumber } = req.body;
    
//     // Mark all hearing info entries as final
//     await pool.query(
//       `UPDATE hearing_info_trials 
//        SET is_final = TRUE 
//        WHERE op_number = $1`,
//       [opNumber]
//     );
    
//     // Mark all testing conditions entries as final
//     await pool.query(
//       `UPDATE testing_conditions_trials 
//        SET is_final = TRUE 
//        WHERE op_number = $1`,
//       [opNumber]
//     );
    
//     res.json({ message: 'Hearing aid trial submitted successfully' });
//   } catch (error) {
//     console.error('Error submitting hearing aid trial:', error);
//     res.status(500).json({ error: 'Internal server error' });
//   }
// });

// module.exports = router;



const express = require('express');
const router = express.Router();
const pool = require('../db'); // Your PostgreSQL connection pool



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


// Get hearing aid training data by OP number
router.get('/:opNumber', async (req, res) => {
  try {
    const { opNumber } = req.params;
    const result = await pool.query(
      `SELECT * FROM hearing_aid_training WHERE op_number = $1`,
      [opNumber]
    );
    
    if (result.rows.length > 0) {
      res.json(result.rows[0]);
    } else {
      res.json({});
    }
  } catch (error) {
    console.error('Error fetching hearing aid training data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Save hearing information
router.post('/save-hearing-info', async (req, res) => {
  try {
    const { 
      opNumber, 
      date, 
      pd, 
      configuration, 
      durationHL, 
      onset, 
      firstTimeUser, 
      userType, 
      dailyUsage, 
      advice,
      patientName,
      patientIpNumber,
      patientOpNumber,
      patientInternalNumber
    } = req.body;
    
    // Check if record exists
    const existingRecord = await pool.query(
      'SELECT id FROM hearing_aid_training WHERE op_number = $1',
      [opNumber]
    );
    
    if (existingRecord.rows.length > 0) {
      // Update existing record
      await pool.query(
        `UPDATE hearing_aid_training 
         SET date_of_assessment = $1, pd = $2, configuration = $3, duration_hl = $4, 
             onset = $5, first_time_user = $6, user_type = $7, daily_usage = $8, advice = $9,
             patient_name = $10, patient_ip_number = $11, patient_op_number = $12, 
             patient_internal_number = $13, updated_at = CURRENT_TIMESTAMP 
         WHERE op_number = $14`,
        [date, pd, configuration, durationHL, onset, firstTimeUser, userType, dailyUsage, advice,
         patientName, patientIpNumber, patientOpNumber, patientInternalNumber, opNumber]
      );
    } else {
      // Insert new record
      await pool.query(
        `INSERT INTO hearing_aid_training 
         (op_number, date_of_assessment, pd, configuration, duration_hl, onset, 
          first_time_user, user_type, daily_usage, advice, patient_name, 
          patient_ip_number, patient_op_number, patient_internal_number) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
        [opNumber, date, pd, configuration, durationHL, onset, firstTimeUser, userType, 
         dailyUsage, advice, patientName, patientIpNumber, patientOpNumber, patientInternalNumber]
      );
    }
    
    res.json({ message: 'Hearing information saved successfully' });
  } catch (error) {
    console.error('Error saving hearing information:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Save testing conditions
router.post('/save-testing-conditions', async (req, res) => {
  try {
    const { 
      opNumber,
      condition,
      scheme,
      ear,
      presentationLevel,
      mode,
      testingEnvironment,
      snrValue,
      response500,
      response1khz,
      response2khz,
      response4khz,
      responseWordLow,
      responseWordHigh,
      responseSentences,
      tolerance,
      recommendedHACompany,
      recommendedHAModel,
      recommendedHAStyle,
      patientName,
      patientIpNumber,
      patientOpNumber,
      patientInternalNumber
    } = req.body;
    
    // Check if record exists
    const existingRecord = await pool.query(
      'SELECT id FROM hearing_aid_training WHERE op_number = $1',
      [opNumber]
    );
    
    if (existingRecord.rows.length > 0) {
      // Update existing record
      await pool.query(
        `UPDATE hearing_aid_training 
         SET test_condition = $1, scheme = $2, ear = $3, presentation_level = $4, 
             mode = $5, testing_environment = $6, snr_value = $7, response_500 = $8, 
             response_1khz = $9, response_2khz = $10, response_4khz = $11, 
             response_word_low = $12, response_word_high = $13, response_sentences = $14, 
             tolerance = $15, recommended_ha_company = $16, recommended_ha_model = $17, 
             recommended_ha_style = $18, patient_name = $19, patient_ip_number = $20, 
             patient_op_number = $21, patient_internal_number = $22, updated_at = CURRENT_TIMESTAMP 
         WHERE op_number = $23`,
        [condition, scheme, ear, presentationLevel, mode, testingEnvironment, snrValue,
         response500, response1khz, response2khz, response4khz, responseWordLow, 
         responseWordHigh, responseSentences, tolerance, recommendedHACompany, 
         recommendedHAModel, recommendedHAStyle, patientName, patientIpNumber, 
         patientOpNumber, patientInternalNumber, opNumber]
      );
    } else {
      // Insert new record
      await pool.query(
        `INSERT INTO hearing_aid_training 
         (op_number, test_condition, scheme, ear, presentation_level, mode, 
          testing_environment, snr_value, response_500, response_1khz, response_2khz, 
          response_4khz, response_word_low, response_word_high, response_sentences, 
          tolerance, recommended_ha_company, recommended_ha_model, recommended_ha_style,
          patient_name, patient_ip_number, patient_op_number, patient_internal_number) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23)`,
        [opNumber, condition, scheme, ear, presentationLevel, mode, testingEnvironment,
         snrValue, response500, response1khz, response2khz, response4khz, responseWordLow,
         responseWordHigh, responseSentences, tolerance, recommendedHACompany,
         recommendedHAModel, recommendedHAStyle, patientName, patientIpNumber,
         patientOpNumber, patientInternalNumber]
      );
    }
    
    res.json({ message: 'Testing conditions saved successfully' });
  } catch (error) {
    console.error('Error saving testing conditions:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Submit all data
router.post('/submit-all', async (req, res) => {
  try {
    const allData = req.body;
    
    // Check if record exists
    const existingRecord = await pool.query(
      'SELECT id FROM hearing_aid_training WHERE op_number = $1',
      [allData.opNumber]
    );
    
    if (existingRecord.rows.length > 0) {
      // Update existing record
      await pool.query(
        `UPDATE hearing_aid_training 
         SET date_of_assessment = $1, pd = $2, configuration = $3, duration_hl = $4, 
             onset = $5, first_time_user = $6, user_type = $7, daily_usage = $8, advice = $9,
             test_condition = $10, scheme = $11, ear = $12, presentation_level = $13, 
             mode = $14, testing_environment = $15, snr_value = $16, response_500 = $17, 
             response_1khz = $18, response_2khz = $19, response_4khz = $20, 
             response_word_low = $21, response_word_high = $22, response_sentences = $23, 
             tolerance = $24, recommended_ha_company = $25, recommended_ha_model = $26, 
             recommended_ha_style = $27, patient_name = $28, patient_ip_number = $29, 
             patient_op_number = $30, patient_internal_number = $31, updated_at = CURRENT_TIMESTAMP 
         WHERE op_number = $32`,
        [
          allData.date, allData.pd, allData.configuration, allData.durationHL, 
          allData.onset, allData.firstTimeUser, allData.userType, allData.dailyUsage, 
          allData.advice, allData.condition, allData.scheme, allData.ear, 
          allData.presentationLevel, allData.mode, allData.testingEnvironment, 
          allData.snrValue, allData.response500, allData.response1khz, 
          allData.response2khz, allData.response4khz, allData.responseWordLow, 
          allData.responseWordHigh, allData.responseSentences, allData.tolerance, 
          allData.recommendedHACompany, allData.recommendedHAModel, 
          allData.recommendedHAStyle, allData.patientName, allData.patientIpNumber, 
          allData.patientOpNumber, allData.patientInternalNumber, allData.opNumber
        ]
      );
    } else {
      // Insert new record
      await pool.query(
        `INSERT INTO hearing_aid_training 
         (op_number, date_of_assessment, pd, configuration, duration_hl, onset, 
          first_time_user, user_type, daily_usage, advice, test_condition, scheme, 
          ear, presentation_level, mode, testing_environment, snr_value, response_500, 
          response_1khz, response_2khz, response_4khz, response_word_low, response_word_high, 
          response_sentences, tolerance, recommended_ha_company, recommended_ha_model, 
          recommended_ha_style, patient_name, patient_ip_number, patient_op_number, 
          patient_internal_number) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32)`,
        [
          allData.opNumber, allData.date, allData.pd, allData.configuration, 
          allData.durationHL, allData.onset, allData.firstTimeUser, allData.userType, 
          allData.dailyUsage, allData.advice, allData.condition, allData.scheme, 
          allData.ear, allData.presentationLevel, allData.mode, allData.testingEnvironment, 
          allData.snrValue, allData.response500, allData.response1khz, allData.response2khz, 
          allData.response4khz, allData.responseWordLow, allData.responseWordHigh, 
          allData.responseSentences, allData.tolerance, allData.recommendedHACompany, 
          allData.recommendedHAModel, allData.recommendedHAStyle, allData.patientName, 
          allData.patientIpNumber, allData.patientOpNumber, allData.patientInternalNumber
        ]
      );
    }
    
    res.json({ message: 'Hearing aid trial data submitted successfully' });
  } catch (error) {
    console.error('Error submitting hearing aid trial data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;