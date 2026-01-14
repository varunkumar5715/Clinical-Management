
// const express = require('express');
// const router = express.Router();
// const pool = require('../db');

// // Map frontend test names to database column names
// const testNameToColumnMap = {
//   urinePregnancyTest: 'urine_pregnancy_test',
//   cbc: 'cbc',
//   bloodGroup: 'blood_group',
//   tsh: 'tsh',
//   bloodSugar: 'blood_sugar',
//   torch: 'torch',
//   hiv: 'hiv',
//   urineRoutine: 'urine_routine',
//   ultrasound: 'ultrasound',
//   ntScan: 'nt_scan',
//   doubleMarker: 'double_marker',
//   anomalyScan: 'anomaly_scan',
//   ogtt: 'ogtt',
//   cbcRepeat: 'cbc_repeat',
//   urineRoutineRepeat: 'urine_routine_repeat',
//   quadrupleMarker: 'quadruple_marker',
//   fetalEcho: 'fetal_echo',
//   growthScan: 'growth_scan',
//   doppler: 'doppler',
//   cbcFinal: 'cbc_final',
//   bloodSugarFinal: 'blood_sugar_final',
//   nst: 'nst',
//   lftKft: 'lft_kft',
//   presentationScan: 'presentation_scan'
// };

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

// // Save individual test
// router.post('/save-test', async (req, res) => {
//   try {
//     const { patientId, testName, testData } = req.body;
    
//     // Get the correct column name from the mapping
//     const columnName = testNameToColumnMap[testName];
//     if (!columnName) {
//       return res.status(400).json({ error: 'Invalid test name' });
//     }
    
//     // Check if record already exists
//     const existingRecord = await pool.query(
//       'SELECT id FROM prenatal_tests WHERE patient_id = $1',
//       [patientId]
//     );
    
//     if (existingRecord.rows.length > 0) {
//       // Update existing record
//       const query = `
//         UPDATE prenatal_tests 
//         SET ${columnName} = $1, updated_at = CURRENT_TIMESTAMP 
//         WHERE patient_id = $2
//         RETURNING *
//       `;
      
//       const result = await pool.query(query, [testData, patientId]);
//       res.json(result.rows[0]);
//     } else {
//       // Create new record
//       const query = `
//         INSERT INTO prenatal_tests (patient_id, ${columnName}) 
//         VALUES ($1, $2) 
//         RETURNING *
//       `;
      
//       const result = await pool.query(query, [patientId, testData]);
//       res.json(result.rows[0]);
//     }
//   } catch (error) {
//     console.error('Error saving test:', error);
//     res.status(500).json({ error: 'Internal server error' });
//   }
// });

// // Submit all tests
// router.post('/submit-all', async (req, res) => {
//   const client = await pool.connect();
  
//   try {
//     await client.query('BEGIN');
    
//     const { patientId, tests } = req.body;
    
//     // Check if record already exists
//     const existingRecord = await client.query(
//       'SELECT id FROM prenatal_tests WHERE patient_id = $1',
//       [patientId]
//     );
    
//     let query;
//     let values;
    
//     if (existingRecord.rows.length > 0) {
//       // Update existing record
//       query = `
//         UPDATE prenatal_tests SET
//           urine_pregnancy_test = $1,
//           cbc = $2,
//           blood_group = $3,
//           tsh = $4,
//           blood_sugar = $5,
//           torch = $6,
//           hiv = $7,
//           urine_routine = $8,
//           ultrasound = $9,
//           nt_scan = $10,
//           double_marker = $11,
//           anomaly_scan = $12,
//           ogtt = $13,
//           cbc_repeat = $14,
//           urine_routine_repeat = $15,
//           quadruple_marker = $16,
//           fetal_echo = $17,
//           growth_scan = $18,
//           doppler = $19,
//           cbc_final = $20,
//           blood_sugar_final = $21,
//           nst = $22,
//           lft_kft = $23,
//           presentation_scan = $24,
//           updated_at = CURRENT_TIMESTAMP
//         WHERE patient_id = $25
//         RETURNING *
//       `;
      
//       values = [
//         tests.urinePregnancyTest,
//         tests.cbc,
//         tests.bloodGroup,
//         tests.tsh,
//         tests.bloodSugar,
//         tests.torch,
//         tests.hiv,
//         tests.urineRoutine,
//         tests.ultrasound,
//         tests.ntScan,
//         tests.doubleMarker,
//         tests.anomalyScan,
//         tests.ogtt,
//         tests.cbcRepeat,
//         tests.urineRoutineRepeat,
//         tests.quadrupleMarker,
//         tests.fetalEcho,
//         tests.growthScan,
//         tests.doppler,
//         tests.cbcFinal,
//         tests.bloodSugarFinal,
//         tests.nst,
//         tests.lftKft,
//         tests.presentationScan,
//         patientId
//       ];
//     } else {
//       // Insert new record
//       query = `
//         INSERT INTO prenatal_tests (
//           patient_id,
//           urine_pregnancy_test,
//           cbc,
//           blood_group,
//           tsh,
//           blood_sugar,
//           torch,
//           hiv,
//           urine_routine,
//           ultrasound,
//           nt_scan,
//           double_marker,
//           anomaly_scan,
//           ogtt,
//           cbc_repeat,
//           urine_routine_repeat,
//           quadruple_marker,
//           fetal_echo,
//           growth_scan,
//           doppler,
//           cbc_final,
//           blood_sugar_final,
//           nst,
//           lft_kft,
//           presentation_scan
//         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25)
//         RETURNING *
//       `;
      
//       values = [
//         patientId,
//         tests.urinePregnancyTest,
//         tests.cbc,
//         tests.bloodGroup,
//         tests.tsh,
//         tests.bloodSugar,
//         tests.torch,
//         tests.hiv,
//         tests.urineRoutine,
//         tests.ultrasound,
//         tests.ntScan,
//         tests.doubleMarker,
//         tests.anomalyScan,
//         tests.ogtt,
//         tests.cbcRepeat,
//         tests.urineRoutineRepeat,
//         tests.quadrupleMarker,
//         tests.fetalEcho,
//         tests.growthScan,
//         tests.doppler,
//         tests.cbcFinal,
//         tests.bloodSugarFinal,
//         tests.nst,
//         tests.lftKft,
//         tests.presentationScan
//       ];
//     }
    
//     const result = await client.query(query, values);
//     await client.query('COMMIT');
    
//     res.json({
//       message: 'Prenatal test data saved successfully',
//       data: result.rows[0]
//     });
//   } catch (error) {
//     await client.query('ROLLBACK');
//     console.error('Error saving prenatal test data:', error);
//     res.status(500).json({ error: 'Internal server error' });
//   } finally {
//     client.release();
//   }
// });

// module.exports = router;


const express = require('express');
const router = express.Router();
const pool = require('../db');

// Map frontend test names to database column base names
const testNameToBaseName = {
  urinePregnancyTest: 'urine_pregnancy_test',
  cbc: 'cbc',
  bloodGroup: 'blood_group',
  tsh: 'tsh',
  bloodSugar: 'blood_sugar',
  torch: 'torch',
  hiv: 'hiv',
  urineRoutine: 'urine_routine',
  ultrasound: 'ultrasound',
  ntScan: 'nt_scan',
  doubleMarker: 'double_marker',
  anomalyScan: 'anomaly_scan',
  ogtt: 'ogtt',
  cbcRepeat: 'cbc_repeat',
  urineRoutineRepeat: 'urine_routine_repeat',
  quadrupleMarker: 'quadruple_marker',
  fetalEcho: 'fetal_echo',
  growthScan: 'growth_scan',
  doppler: 'doppler',
  cbcFinal: 'cbc_final',
  bloodSugarFinal: 'blood_sugar_final',
  nst: 'nst',
  lftKft: 'lft_kft',
  presentationScan: 'presentation_scan'
};

// Helper function to convert empty strings to NULL
const convertEmptyToNull = (obj) => {
  const newObj = { ...obj };
  for (const key in newObj) {
    if (newObj[key] === '') {
      newObj[key] = null;
    }
  }
  return newObj;
};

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
// Save individual test
router.post('/save-test', async (req, res) => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    const { patientId, testName, testData } = req.body;
    
    // Convert empty strings to NULL
    const cleanedTestData = convertEmptyToNull(testData);
    
    // Get the correct base name from the mapping
    const baseName = testNameToBaseName[testName];
    if (!baseName) {
      return res.status(400).json({ error: 'Invalid test name' });
    }
    
    // Check if record already exists
    const existingRecord = await client.query(
      'SELECT id FROM prenatal_tests WHERE patient_id = $1',
      [patientId]
    );
    
    let query;
    let values;
    
    // Handle special cases for tests with different field structures
    if (testName === 'ogtt') {
      // OGTT has different fields: fasting, oneHour, twoHour
      if (existingRecord.rows.length > 0) {
        query = `
          UPDATE prenatal_tests SET
            ${baseName}_date = $1,
            ${baseName}_fasting = $2,
            ${baseName}_one_hour = $3,
            ${baseName}_two_hour = $4,
            ${baseName}_normal = $5,
            ${baseName}_description = $6,
            updated_at = CURRENT_TIMESTAMP
          WHERE patient_id = $7
          RETURNING *
        `;
        
        values = [
          cleanedTestData.date,
          cleanedTestData.fasting,
          cleanedTestData.oneHour,
          cleanedTestData.twoHour,
          cleanedTestData.normal,
          cleanedTestData.description,
          patientId
        ];
      } else {
        query = `
          INSERT INTO prenatal_tests (patient_id, ${baseName}_date, ${baseName}_fasting, ${baseName}_one_hour, ${baseName}_two_hour, ${baseName}_normal, ${baseName}_description) 
          VALUES ($1, $2, $3, $4, $5, $6, $7) 
          RETURNING *
        `;
        
        values = [
          patientId,
          cleanedTestData.date,
          cleanedTestData.fasting,
          cleanedTestData.oneHour,
          cleanedTestData.twoHour,
          cleanedTestData.normal,
          cleanedTestData.description
        ];
      }
    } else if (testName === 'cbc' || testName === 'cbcRepeat' || testName === 'cbcFinal') {
      // CBC tests have 'hb' field instead of 'result'
      if (existingRecord.rows.length > 0) {
        query = `
          UPDATE prenatal_tests SET
            ${baseName}_date = $1,
            ${baseName}_hb = $2,
            ${baseName}_normal = $3,
            ${baseName}_description = $4,
            updated_at = CURRENT_TIMESTAMP
          WHERE patient_id = $5
          RETURNING *
        `;
        
        values = [
          cleanedTestData.date,
          cleanedTestData.hb,
          cleanedTestData.normal,
          cleanedTestData.description,
          patientId
        ];
      } else {
        query = `
          INSERT INTO prenatal_tests (patient_id, ${baseName}_date, ${baseName}_hb, ${baseName}_normal, ${baseName}_description) 
          VALUES ($1, $2, $3, $4, $5) 
          RETURNING *
        `;
        
        values = [
          patientId,
          cleanedTestData.date,
          cleanedTestData.hb,
          cleanedTestData.normal,
          cleanedTestData.description
        ];
      }
    } else if (testName === 'ultrasound' || testName === 'growthScan') {
      // Ultrasound and Growth Scan have 'ga' field
      if (existingRecord.rows.length > 0) {
        query = `
          UPDATE prenatal_tests SET
            ${baseName}_date = $1,
            ${baseName}_ga = $2,
            ${baseName}_normal = $3,
            ${baseName}_description = $4,
            updated_at = CURRENT_TIMESTAMP
          WHERE patient_id = $5
          RETURNING *
        `;
        
        values = [
          cleanedTestData.date,
          cleanedTestData.ga,
          cleanedTestData.normal,
          cleanedTestData.description,
          patientId
        ];
      } else {
        query = `
          INSERT INTO prenatal_tests (patient_id, ${baseName}_date, ${baseName}_ga, ${baseName}_normal, ${baseName}_description) 
          VALUES ($1, $2, $3, $4, $5) 
          RETURNING *
        `;
        
        values = [
          patientId,
          cleanedTestData.date,
          cleanedTestData.ga,
          cleanedTestData.normal,
          cleanedTestData.description
        ];
      }
    } else if (testName === 'ntScan') {
      // NT Scan has 'nt' field
      if (existingRecord.rows.length > 0) {
        query = `
          UPDATE prenatal_tests SET
            ${baseName}_date = $1,
            ${baseName}_nt = $2,
            ${baseName}_normal = $3,
            ${baseName}_description = $4,
            updated_at = CURRENT_TIMESTAMP
          WHERE patient_id = $5
          RETURNING *
        `;
        
        values = [
          cleanedTestData.date,
          cleanedTestData.nt,
          cleanedTestData.normal,
          cleanedTestData.description,
          patientId
        ];
      } else {
        query = `
          INSERT INTO prenatal_tests (patient_id, ${baseName}_date, ${baseName}_nt, ${baseName}_normal, ${baseName}_description) 
          VALUES ($1, $2, $3, $4, $5) 
          RETURNING *
        `;
        
        values = [
          patientId,
          cleanedTestData.date,
          cleanedTestData.nt,
          cleanedTestData.normal,
          cleanedTestData.description
        ];
      }
    } else if (testName === 'doubleMarker') {
      // Double Marker has 'risk' field
      if (existingRecord.rows.length > 0) {
        query = `
          UPDATE prenatal_tests SET
            ${baseName}_date = $1,
            ${baseName}_risk = $2,
            ${baseName}_normal = $3,
            ${baseName}_description = $4,
            updated_at = CURRENT_TIMESTAMP
          WHERE patient_id = $5
          RETURNING *
        `;
        
        values = [
          cleanedTestData.date,
          cleanedTestData.risk,
          cleanedTestData.normal,
          cleanedTestData.description,
          patientId
        ];
      } else {
        query = `
          INSERT INTO prenatal_tests (patient_id, ${baseName}_date, ${baseName}_risk, ${baseName}_normal, ${baseName}_description) 
          VALUES ($1, $2, $3, $4, $5) 
          RETURNING *
        `;
        
        values = [
          patientId,
          cleanedTestData.date,
          cleanedTestData.risk,
          cleanedTestData.normal,
          cleanedTestData.description
        ];
      }
    } else if (testName === 'doppler') {
      // Doppler has 'piRi' field
      if (existingRecord.rows.length > 0) {
        query = `
          UPDATE prenatal_tests SET
            ${baseName}_date = $1,
            ${baseName}_pi_ri = $2,
            ${baseName}_normal = $3,
            ${baseName}_description = $4,
            updated_at = CURRENT_TIMESTAMP
          WHERE patient_id = $5
          RETURNING *
        `;
        
        values = [
          cleanedTestData.date,
          cleanedTestData.piRi,
          cleanedTestData.normal,
          cleanedTestData.description,
          patientId
        ];
      } else {
        query = `
          INSERT INTO prenatal_tests (patient_id, ${baseName}_date, ${baseName}_pi_ri, ${baseName}_normal, ${baseName}_description) 
          VALUES ($1, $2, $3, $4, $5) 
          RETURNING *
        `;
        
        values = [
          patientId,
          cleanedTestData.date,
          cleanedTestData.piRi,
          cleanedTestData.normal,
          cleanedTestData.description
        ];
      }
    } else if (testName === 'growthScan') {
      // Growth Scan has both 'ga' and 'efw' fields
      if (existingRecord.rows.length > 0) {
        query = `
          UPDATE prenatal_tests SET
            ${baseName}_date = $1,
            ${baseName}_ga = $2,
            ${baseName}_efw = $3,
            ${baseName}_normal = $4,
            ${baseName}_description = $5,
            updated_at = CURRENT_TIMESTAMP
          WHERE patient_id = $6
          RETURNING *
        `;
        
        values = [
          cleanedTestData.date,
          cleanedTestData.ga,
          cleanedTestData.efw,
          cleanedTestData.normal,
          cleanedTestData.description,
          patientId
        ];
      } else {
        query = `
          INSERT INTO prenatal_tests (patient_id, ${baseName}_date, ${baseName}_ga, ${baseName}_efw, ${baseName}_normal, ${baseName}_description) 
          VALUES ($1, $2, $3, $4, $5, $6) 
          RETURNING *
        `;
        
        values = [
          patientId,
          cleanedTestData.date,
          cleanedTestData.ga,
          cleanedTestData.efw,
          cleanedTestData.normal,
          cleanedTestData.description
        ];
      }
    } else {
      // Standard tests with 'result' field
      if (existingRecord.rows.length > 0) {
        query = `
          UPDATE prenatal_tests SET
            ${baseName}_date = $1,
            ${baseName}_result = $2,
            ${baseName}_normal = $3,
            ${baseName}_description = $4,
            updated_at = CURRENT_TIMESTAMP
          WHERE patient_id = $5
          RETURNING *
        `;
        
        values = [
          cleanedTestData.date,
          cleanedTestData.result,
          cleanedTestData.normal,
          cleanedTestData.description,
          patientId
        ];
      } else {
        query = `
          INSERT INTO prenatal_tests (patient_id, ${baseName}_date, ${baseName}_result, ${baseName}_normal, ${baseName}_description) 
          VALUES ($1, $2, $3, $4, $5) 
          RETURNING *
        `;
        
        values = [
          patientId,
          cleanedTestData.date,
          cleanedTestData.result,
          cleanedTestData.normal,
          cleanedTestData.description
        ];
      }
    }
    
    const result = await client.query(query, values);
    await client.query('COMMIT');
    
    res.json(result.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error saving test:', error);
    res.status(500).json({ error: 'Internal server error' });
  } finally {
    client.release();
  }
});

// Submit all tests
router.post('/submit-all', async (req, res) => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    const { patientId, tests } = req.body;
    
    // Convert empty strings to NULL in all test data
    const cleanedTests = {};
    for (const testName in tests) {
      cleanedTests[testName] = convertEmptyToNull(tests[testName]);
    }
    
    // Check if record already exists
    const existingRecord = await client.query(
      'SELECT id FROM prenatal_tests WHERE patient_id = $1',
      [patientId]
    );
    
    let query;
    let values;
    
    if (existingRecord.rows.length > 0) {
      // Update existing record
      query = `
        UPDATE prenatal_tests SET
          urine_pregnancy_test_date = $1, urine_pregnancy_test_result = $2, urine_pregnancy_test_normal = $3, urine_pregnancy_test_description = $4,
          cbc_date = $5, cbc_hb = $6, cbc_normal = $7, cbc_description = $8,
          blood_group_date = $9, blood_group_result = $10, blood_group_normal = $11, blood_group_description = $12,
          tsh_date = $13, tsh_result = $14, tsh_normal = $15, tsh_description = $16,
          blood_sugar_date = $17, blood_sugar_result = $18, blood_sugar_normal = $19, blood_sugar_description = $20,
          torch_date = $21, torch_result = $22, torch_normal = $23, torch_description = $24,
          hiv_date = $25, hiv_result = $26, hiv_normal = $27, hiv_description = $28,
          urine_routine_date = $29, urine_routine_result = $30, urine_routine_normal = $31, urine_routine_description = $32,
          ultrasound_date = $33, ultrasound_ga = $34, ultrasound_normal = $35, ultrasound_description = $36,
          nt_scan_date = $37, nt_scan_nt = $38, nt_scan_normal = $39, nt_scan_description = $40,
          double_marker_date = $41, double_marker_risk = $42, double_marker_normal = $43, double_marker_description = $44,
          anomaly_scan_date = $45, anomaly_scan_result = $46, anomaly_scan_normal = $47, anomaly_scan_description = $48,
          ogtt_date = $49, ogtt_fasting = $50, ogtt_one_hour = $51, ogtt_two_hour = $52, ogtt_normal = $53, ogtt_description = $54,
          cbc_repeat_date = $55, cbc_repeat_hb = $56, cbc_repeat_normal = $57, cbc_repeat_description = $58,
          urine_routine_repeat_date = $59, urine_routine_repeat_result = $60, urine_routine_repeat_normal = $61, urine_routine_repeat_description = $62,
          quadruple_marker_date = $63, quadruple_marker_result = $64, quadruple_marker_normal = $65, quadruple_marker_description = $66,
          fetal_echo_date = $67, fetal_echo_result = $68, fetal_echo_normal = $69, fetal_echo_description = $70,
          growth_scan_date = $71, growth_scan_ga = $72, growth_scan_efw = $73, growth_scan_normal = $74, growth_scan_description = $75,
          doppler_date = $76, doppler_pi_ri = $77, doppler_normal = $78, doppler_description = $79,
          cbc_final_date = $80, cbc_final_hb = $81, cbc_final_normal = $82, cbc_final_description = $83,
          blood_sugar_final_date = $84, blood_sugar_final_result = $85, blood_sugar_final_normal = $86, blood_sugar_final_description = $87,
          nst_date = $88, nst_result = $89, nst_normal = $90, nst_description = $91,
          lft_kft_date = $92, lft_kft_result = $93, lft_kft_normal = $94, lft_kft_description = $95,
          presentation_scan_date = $96, presentation_scan_result = $97, presentation_scan_normal = $98, presentation_scan_description = $99,
          updated_at = CURRENT_TIMESTAMP
        WHERE patient_id = $100
        RETURNING *
      `;
      
      values = [
        cleanedTests.urinePregnancyTest.date, cleanedTests.urinePregnancyTest.result, cleanedTests.urinePregnancyTest.normal, cleanedTests.urinePregnancyTest.description,
        cleanedTests.cbc.date, cleanedTests.cbc.hb, cleanedTests.cbc.normal, cleanedTests.cbc.description,
        cleanedTests.bloodGroup.date, cleanedTests.bloodGroup.result, cleanedTests.bloodGroup.normal, cleanedTests.bloodGroup.description,
        cleanedTests.tsh.date, cleanedTests.tsh.result, cleanedTests.tsh.normal, cleanedTests.tsh.description,
        cleanedTests.bloodSugar.date, cleanedTests.bloodSugar.result, cleanedTests.bloodSugar.normal, cleanedTests.bloodSugar.description,
        cleanedTests.torch.date, cleanedTests.torch.result, cleanedTests.torch.normal, cleanedTests.torch.description,
        cleanedTests.hiv.date, cleanedTests.hiv.result, cleanedTests.hiv.normal, cleanedTests.hiv.description,
        cleanedTests.urineRoutine.date, cleanedTests.urineRoutine.result, cleanedTests.urineRoutine.normal, cleanedTests.urineRoutine.description,
        cleanedTests.ultrasound.date, cleanedTests.ultrasound.ga, cleanedTests.ultrasound.normal, cleanedTests.ultrasound.description,
        cleanedTests.ntScan.date, cleanedTests.ntScan.nt, cleanedTests.ntScan.normal, cleanedTests.ntScan.description,
        cleanedTests.doubleMarker.date, cleanedTests.doubleMarker.risk, cleanedTests.doubleMarker.normal, cleanedTests.doubleMarker.description,
        cleanedTests.anomalyScan.date, cleanedTests.anomalyScan.result, cleanedTests.anomalyScan.normal, cleanedTests.anomalyScan.description,
        cleanedTests.ogtt.date, cleanedTests.ogtt.fasting, cleanedTests.ogtt.oneHour, cleanedTests.ogtt.twoHour, cleanedTests.ogtt.normal, cleanedTests.ogtt.description,
        cleanedTests.cbcRepeat.date, cleanedTests.cbcRepeat.hb, cleanedTests.cbcRepeat.normal, cleanedTests.cbcRepeat.description,
        cleanedTests.urineRoutineRepeat.date, cleanedTests.urineRoutineRepeat.result, cleanedTests.urineRoutineRepeat.normal, cleanedTests.urineRoutineRepeat.description,
        cleanedTests.quadrupleMarker.date, cleanedTests.quadrupleMarker.result, cleanedTests.quadrupleMarker.normal, cleanedTests.quadrupleMarker.description,
        cleanedTests.fetalEcho.date, cleanedTests.fetalEcho.result, cleanedTests.fetalEcho.normal, cleanedTests.fetalEcho.description,
        cleanedTests.growthScan.date, cleanedTests.growthScan.ga, cleanedTests.growthScan.efw, cleanedTests.growthScan.normal, cleanedTests.growthScan.description,
        cleanedTests.doppler.date, cleanedTests.doppler.piRi, cleanedTests.doppler.normal, cleanedTests.doppler.description,
        cleanedTests.cbcFinal.date, cleanedTests.cbcFinal.hb, cleanedTests.cbcFinal.normal, cleanedTests.cbcFinal.description,
        cleanedTests.bloodSugarFinal.date, cleanedTests.bloodSugarFinal.result, cleanedTests.bloodSugarFinal.normal, cleanedTests.bloodSugarFinal.description,
        cleanedTests.nst.date, cleanedTests.nst.result, cleanedTests.nst.normal, cleanedTests.nst.description,
        cleanedTests.lftKft.date, cleanedTests.lftKft.result, cleanedTests.lftKft.normal, cleanedTests.lftKft.description,
        cleanedTests.presentationScan.date, cleanedTests.presentationScan.result, cleanedTests.presentationScan.normal, cleanedTests.presentationScan.description,
        patientId
      ];
    } else {
      // Insert new record
      query = `
        INSERT INTO prenatal_tests (
          patient_id,
          urine_pregnancy_test_date, urine_pregnancy_test_result, urine_pregnancy_test_normal, urine_pregnancy_test_description,
          cbc_date, cbc_hb, cbc_normal, cbc_description,
          blood_group_date, blood_group_result, blood_group_normal, blood_group_description,
          tsh_date, tsh_result, tsh_normal, tsh_description,
          blood_sugar_date, blood_sugar_result, blood_sugar_normal, blood_sugar_description,
          torch_date, torch_result, torch_normal, torch_description,
          hiv_date, hiv_result, hiv_normal, hiv_description,
          urine_routine_date, urine_routine_result, urine_routine_normal, urine_routine_description,
          ultrasound_date, ultrasound_ga, ultrasound_normal, ultrasound_description,
          nt_scan_date, nt_scan_nt, nt_scan_normal, nt_scan_description,
          double_marker_date, double_marker_risk, double_marker_normal, double_marker_description,
          anomaly_scan_date, anomaly_scan_result, anomaly_scan_normal, anomaly_scan_description,
          ogtt_date, ogtt_fasting, ogtt_one_hour, ogtt_two_hour, ogtt_normal, ogtt_description,
          cbc_repeat_date, cbc_repeat_hb, cbc_repeat_normal, cbc_repeat_description,
          urine_routine_repeat_date, urine_routine_repeat_result, urine_routine_repeat_normal, urine_routine_repeat_description,
          quadruple_marker_date, quadruple_marker_result, quadruple_marker_normal, quadruple_marker_description,
          fetal_echo_date, fetal_echo_result, fetal_echo_normal, fetal_echo_description,
          growth_scan_date, growth_scan_ga, growth_scan_efw, growth_scan_normal, growth_scan_description,
          doppler_date, doppler_pi_ri, doppler_normal, doppler_description,
          cbc_final_date, cbc_final_hb, cbc_final_normal, cbc_final_description,
          blood_sugar_final_date, blood_sugar_final_result, blood_sugar_final_normal, blood_sugar_final_description,
          nst_date, nst_result, nst_normal, nst_description,
          lft_kft_date, lft_kft_result, lft_kft_normal, lft_kft_description,
          presentation_scan_date, presentation_scan_result, presentation_scan_normal, presentation_scan_description
        )VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20,
          $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, $37, $38, $39, $40,
          $41, $42, $43, $44, $45, $46, $47, $48, $49, $50, $51, $52, $53, $54, $55, $56, $57, $58, $59, $60,
          $61, $62, $63, $64, $65, $66, $67, $68, $69, $70, $71, $72, $73, $74, $75, $76, $77, $78, $79, $80,
          $81, $82, $83, $84, $85, $86, $87, $88, $89, $90, $91, $92, $93, $94, $95, $96, $97, $98, $99
        )
        RETURNING *
      `;
      
      values = [
        patientId,
        tests.urinePregnancyTest.date, tests.urinePregnancyTest.result, tests.urinePregnancyTest.normal, tests.urinePregnancyTest.description,
        tests.cbc.date, tests.cbc.hb, tests.cbc.normal, tests.cbc.description,
        tests.bloodGroup.date, tests.bloodGroup.result, tests.bloodGroup.normal, tests.bloodGroup.description,
        tests.tsh.date, tests.tsh.result, tests.tsh.normal, tests.tsh.description,
        tests.bloodSugar.date, tests.bloodSugar.result, tests.bloodSugar.normal, tests.bloodSugar.description,
        tests.torch.date, tests.torch.result, tests.torch.normal, tests.torch.description,
        tests.hiv.date, tests.hiv.result, tests.hiv.normal, tests.hiv.description,
        tests.urineRoutine.date, tests.urineRoutine.result, tests.urineRoutine.normal, tests.urineRoutine.description,
        tests.ultrasound.date, tests.ultrasound.ga, tests.ultrasound.normal, tests.ultrasound.description,
        tests.ntScan.date, tests.ntScan.nt, tests.ntScan.normal, tests.ntScan.description,
        tests.doubleMarker.date, tests.doubleMarker.risk, tests.doubleMarker.normal, tests.doubleMarker.description,
        tests.anomalyScan.date, tests.anomalyScan.result, tests.anomalyScan.normal, tests.anomalyScan.description,
        tests.ogtt.date, tests.ogtt.fasting, tests.ogtt.oneHour, tests.ogtt.twoHour, tests.ogtt.normal, tests.ogtt.description,
        tests.cbcRepeat.date, tests.cbcRepeat.hb, tests.cbcRepeat.normal, tests.cbcRepeat.description,
        tests.urineRoutineRepeat.date, tests.urineRoutineRepeat.result, tests.urineRoutineRepeat.normal, tests.urineRoutineRepeat.description,
        tests.quadrupleMarker.date, tests.quadrupleMarker.result, tests.quadrupleMarker.normal, tests.quadrupleMarker.description,
        tests.fetalEcho.date, tests.fetalEcho.result, tests.fetalEcho.normal, tests.fetalEcho.description,
        tests.growthScan.date, tests.growthScan.ga, tests.growthScan.efw, tests.growthScan.normal, tests.growthScan.description,
        tests.doppler.date, tests.doppler.piRi, tests.doppler.normal, tests.doppler.description,
        tests.cbcFinal.date, tests.cbcFinal.hb, tests.cbcFinal.normal, tests.cbcFinal.description,
        tests.bloodSugarFinal.date, tests.bloodSugarFinal.result, tests.bloodSugarFinal.normal, tests.bloodSugarFinal.description,
        tests.nst.date, tests.nst.result, tests.nst.normal, tests.nst.description,
        tests.lftKft.date, tests.lftKft.result, tests.lftKft.normal, tests.lftKft.description,
        tests.presentationScan.date, tests.presentationScan.result, tests.presentationScan.normal, tests.presentationScan.description
      ];
    }
    
    const result = await client.query(query, values);
    await client.query('COMMIT');
    
    res.json({
      message: 'Prenatal test data saved successfully',
      data: result.rows[0]
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error saving prenatal test data:', error);
    res.status(500).json({ error: 'Internal server error' });
  } finally {
    client.release();
  }
});

module.exports = router;