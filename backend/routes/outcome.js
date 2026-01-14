// const express = require('express');
// const router = express.Router();
// const pool = require('../db');

// const sanitizeDate = (dateString) => (dateString === '' ? null : dateString);

// // Helper: normalize arrays to a fixed length with filler
// const ensureRows = (arr, n, filler = {}) => {
//   const out = Array.from({ length: n }).map((_, i) => (arr && arr[i] ? arr[i] : filler));
//   return out;
// };

// // Helper: get ling side (supports both object { right, left } and array)
// const getSide = (data, sideIndexOrKey) => {
//   if (!data) return {};
//   if (Array.isArray(data)) return data[sideIndexOrKey] || {};
//   return data[sideIndexOrKey] || {};
// };

// // ---------- FULL SAVE: insert or update (UPSERT) ----------
// router.post('/', async (req, res) => {
//   try {
//     const {
//       opNumber,
//       dateOfAssessment,
//       audiogramRows,
//       lingSoundAwareness,
//       lingSoundIdentification,
//       speechIdentification,
//       espRows,
//       mais,
//       questionnaires
//     } = req.body;

//     if (!opNumber || !opNumber.toString().trim()) {
//       return res.status(400).json({ error: 'opNumber is required' });
//     }

//     // parse if strings
//     const audiogramRowsParsed = typeof audiogramRows === 'string' ? JSON.parse(audiogramRows) : audiogramRows || [];
//     const lingSoundAwarenessParsed = typeof lingSoundAwareness === 'string' ? JSON.parse(lingSoundAwareness) : lingSoundAwareness || {};
//     const lingSoundIdentificationParsed = typeof lingSoundIdentification === 'string' ? JSON.parse(lingSoundIdentification) : lingSoundIdentification || {};
//     const speechIdentificationParsed = typeof speechIdentification === 'string' ? JSON.parse(speechIdentification) : speechIdentification || {};
//     const espRowsParsed = typeof espRows === 'string' ? JSON.parse(espRows) : espRows || [];
//     const maisParsed = typeof mais === 'string' ? JSON.parse(mais) : mais || {};
//     const questionnairesParsed = typeof questionnaires === 'string' ? JSON.parse(questionnaires) : questionnaires || {};

//     const sanitizedDate = sanitizeDate(dateOfAssessment);

//     // Ensure arrays
//     const audiogram = ensureRows(audiogramRowsParsed, 4, { device: null, ear: null, condition: null, frequencies: {} });
//     const esp = ensureRows(espRowsParsed, 6, { device: null, ear: null, condition: null, test: null, AV: null, A1: null, A2: null });

//     // For ling & speech: support both object with right/left or arrays (take first two as right/left)
//     const lingAwRight = getSide(lingSoundAwarenessParsed, 'right') || getSide(lingSoundAwarenessParsed, 0);
//     const lingAwLeft  = getSide(lingSoundAwarenessParsed, 'left')  || getSide(lingSoundAwarenessParsed, 1);
//     const lingIdRight = getSide(lingSoundIdentificationParsed, 'right') || getSide(lingSoundIdentificationParsed, 0);
//     const lingIdLeft  = getSide(lingSoundIdentificationParsed, 'left')  || getSide(lingSoundIdentificationParsed, 1);
//     const speechRight = getSide(speechIdentificationParsed, 'right') || getSide(speechIdentificationParsed, 0);
//     const speechLeft  = getSide(speechIdentificationParsed, 'left')  || getSide(speechIdentificationParsed, 1);

//     // Build columns and values in the exact order we will insert
//     const insertColumns = [];
//     const values = [];

//     // op_number + date
//     insertColumns.push('op_number');
//     values.push(opNumber);
//     insertColumns.push('date_of_assessment');
//     values.push(sanitizedDate);

//     // Audiogram rows (4 rows × (device, ear, condition, 9 freq) = 48)
//     for (let i = 0; i < 4; i++) {
//       const row = audiogram[i] || {};
//       insertColumns.push(`audiogram_device_${i+1}`); values.push(row.device || null);
//       insertColumns.push(`audiogram_ear_${i+1}`);    values.push(row.ear || null);
//       insertColumns.push(`audiogram_condition_${i+1}`); values.push(row.condition || null);

//       // frequencies
//       insertColumns.push(`audiogram_hz250_${i+1}`); values.push(row.frequencies?.hz250 || null);
//       insertColumns.push(`audiogram_hz500_${i+1}`); values.push(row.frequencies?.hz500 || null);
//       insertColumns.push(`audiogram_hz1k_${i+1}`);  values.push(row.frequencies?.hz1k || null);
//       insertColumns.push(`audiogram_hz1_5k_${i+1}`);values.push(row.frequencies?.hz1_5k || null);
//       insertColumns.push(`audiogram_hz2k_${i+1}`); values.push(row.frequencies?.hz2k || null);
//       insertColumns.push(`audiogram_hz3k_${i+1}`); values.push(row.frequencies?.hz3k || null);
//       insertColumns.push(`audiogram_hz4k_${i+1}`); values.push(row.frequencies?.hz4k || null);
//       insertColumns.push(`audiogram_hz6k_${i+1}`); values.push(row.frequencies?.hz6k || null);
//       insertColumns.push(`audiogram_hz8k_${i+1}`); values.push(row.frequencies?.hz8k || null);
//     }

//     // Ling awareness (right, left) — DB columns expect right/left
//     insertColumns.push('ling_awareness_right_device'); values.push(lingAwRight.device || null);
//     insertColumns.push('ling_awareness_right_condition'); values.push(lingAwRight.condition || null);
//     insertColumns.push('ling_awareness_right_a'); values.push(lingAwRight.a || null);
//     insertColumns.push('ling_awareness_right_i'); values.push(lingAwRight.i || null);
//     insertColumns.push('ling_awareness_right_u'); values.push(lingAwRight.u || null);
//     insertColumns.push('ling_awareness_right_m'); values.push(lingAwRight.m || null);
//     insertColumns.push('ling_awareness_right_s'); values.push(lingAwRight.s || null);
//     insertColumns.push('ling_awareness_right_sh'); values.push(lingAwRight.sh || null);

//     insertColumns.push('ling_awareness_left_device'); values.push(lingAwLeft.device || null);
//     insertColumns.push('ling_awareness_left_condition'); values.push(lingAwLeft.condition || null);
//     insertColumns.push('ling_awareness_left_a'); values.push(lingAwLeft.a || null);
//     insertColumns.push('ling_awareness_left_i'); values.push(lingAwLeft.i || null);
//     insertColumns.push('ling_awareness_left_u'); values.push(lingAwLeft.u || null);
//     insertColumns.push('ling_awareness_left_m'); values.push(lingAwLeft.m || null);
//     insertColumns.push('ling_awareness_left_s'); values.push(lingAwLeft.s || null);
//     insertColumns.push('ling_awareness_left_sh'); values.push(lingAwLeft.sh || null);

//     // Ling identification (right, left)
//     insertColumns.push('ling_identification_right_device'); values.push(lingIdRight.device || null);
//     insertColumns.push('ling_identification_right_condition'); values.push(lingIdRight.condition || null);
//     insertColumns.push('ling_identification_right_a'); values.push(lingIdRight.a || null);
//     insertColumns.push('ling_identification_right_i'); values.push(lingIdRight.i || null);
//     insertColumns.push('ling_identification_right_u'); values.push(lingIdRight.u || null);
//     insertColumns.push('ling_identification_right_m'); values.push(lingIdRight.m || null);
//     insertColumns.push('ling_identification_right_s'); values.push(lingIdRight.s || null);
//     insertColumns.push('ling_identification_right_sh'); values.push(lingIdRight.sh || null);

//     insertColumns.push('ling_identification_left_device'); values.push(lingIdLeft.device || null);
//     insertColumns.push('ling_identification_left_condition'); values.push(lingIdLeft.condition || null);
//     insertColumns.push('ling_identification_left_a'); values.push(lingIdLeft.a || null);
//     insertColumns.push('ling_identification_left_i'); values.push(lingIdLeft.i || null);
//     insertColumns.push('ling_identification_left_u'); values.push(lingIdLeft.u || null);
//     insertColumns.push('ling_identification_left_m'); values.push(lingIdLeft.m || null);
//     insertColumns.push('ling_identification_left_s'); values.push(lingIdLeft.s || null);
//     insertColumns.push('ling_identification_left_sh'); values.push(lingIdLeft.sh || null);

//     // Speech identification (right + left)
//     insertColumns.push('speech_identification_right_device'); values.push(speechRight.device || null);
//     insertColumns.push('speech_identification_right_condition'); values.push(speechRight.condition || null);
//     insertColumns.push('speech_identification_right_open'); values.push(speechRight.open || null);
//     insertColumns.push('speech_identification_right_closed'); values.push(speechRight.closed || null);

//     insertColumns.push('speech_identification_left_device'); values.push(speechLeft.device || null);
//     insertColumns.push('speech_identification_left_condition'); values.push(speechLeft.condition || null);
//     insertColumns.push('speech_identification_left_open'); values.push(speechLeft.open || null);
//     insertColumns.push('speech_identification_left_closed'); values.push(speechLeft.closed || null);

//     // ESP data as JSON array - store current ESP rows
//     insertColumns.push('esp_data');
//     values.push(JSON.stringify(espRowsParsed));

//     // ESP rows (6 rows × 7 fields) - Keep for backward compatibility
//     for (let i = 0; i < 6; i++) {
//       const r = esp[i] || {};
//       insertColumns.push(`esp_device_${i+1}`); values.push(r.device || null);
//       insertColumns.push(`esp_ear_${i+1}`);    values.push(r.ear || null);
//       insertColumns.push(`esp_condition_${i+1}`); values.push(r.condition || null);
//       insertColumns.push(`esp_test_${i+1}`);   values.push(r.test || null);
//       insertColumns.push(`esp_av_${i+1}`);     values.push(r.AV || null);
//       insertColumns.push(`esp_a1_${i+1}`);     values.push(r.A1 || null);
//       insertColumns.push(`esp_a2_${i+1}`);     values.push(r.A2 || null);
//     }

//     // MAIS
//     insertColumns.push('mais_score'); values.push((maisParsed && (maisParsed.score !== undefined)) ? maisParsed.score : null);

//     // Questionnaires (REELS, SECS, ISD)
//     insertColumns.push('reels_rla'); values.push(questionnairesParsed.reels?.rla || null);
//     insertColumns.push('reels_ela'); values.push(questionnairesParsed.reels?.ela || null);
//     insertColumns.push('secs_crla'); values.push(questionnairesParsed.secs?.crla || null);
//     insertColumns.push('secs_cela'); values.push(questionnairesParsed.secs?.cela || null);

//     insertColumns.push('isd_rl'); values.push(questionnairesParsed.integratedScaleOfDevelopment?.rl || null);
//     insertColumns.push('isd_el'); values.push(questionnairesParsed.integratedScaleOfDevelopment?.el || null);
//     insertColumns.push('isd_listening'); values.push(questionnairesParsed.integratedScaleOfDevelopment?.listening || null);
//     insertColumns.push('isd_speech'); values.push(questionnairesParsed.integratedScaleOfDevelopment?.speech || null);
//     insertColumns.push('isd_cognitive_skills'); values.push(questionnairesParsed.integratedScaleOfDevelopment?.cognitiveSkills || null);
//     insertColumns.push('isd_social_communication'); values.push(questionnairesParsed.integratedScaleOfDevelopment?.socialCommunication || null);
    

//     // Build placeholders and update assignment list for ON CONFLICT
//     const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');
//     const colsList = insertColumns.join(', ');
    
//     // Build update assignments using EXCLUDED for upsert; exclude op_number from updates
//     const updateAssignments = insertColumns
//       .filter(c => c !== 'op_number')
//       .map(c => `${c} = EXCLUDED.${c}`)
//       .join(', ');

//     const query = `
//       INSERT INTO outcome_ci (${colsList})
//       VALUES (${placeholders})
//       ON CONFLICT (op_number) DO UPDATE
//       SET ${updateAssignments}, updated_at = CURRENT_TIMESTAMP
//       RETURNING *;
//     `;

//     const result = await pool.query(query, values);
//     return res.json({ message: 'Outcome data saved/updated successfully', data: result.rows[0] });
//   } catch (error) {
//     console.error('Error saving outcome data:', error);
//     return res.status(500).json({ error: 'Internal server error', details: error.message });
//   }
// });

// // ---------- SAVE ESP AS JSON: Append to existing ESP data ----------
// router.post('/esp', async (req, res) => {
//   try {
//     const { opNumber, dateOfAssessment, espRows } = req.body;
//     if (!opNumber || !opNumber.toString().trim()) return res.status(400).json({ error: 'opNumber is required' });

//     const espRowsParsed = typeof espRows === 'string' ? JSON.parse(espRows) : espRows || [];

//     // Filter out empty rows and ensure we have valid data
//     const validEspRows = espRowsParsed.filter(row => 
//       row.device || row.ear || row.condition || row.test || row.AV || row.A1 || row.A2
//     );

//     if (validEspRows.length === 0) {
//       return res.status(400).json({ error: 'No valid ESP data to save' });
//     }

//     // First, get existing record to check if it exists
//     const existingResult = await pool.query(
//       'SELECT * FROM outcome_ci WHERE op_number = $1',
//       [opNumber]
//     );

//     let existingEspData = [];
//     if (existingResult.rows.length > 0 && existingResult.rows[0].esp_data) {
//       existingEspData = existingResult.rows[0].esp_data;
      
//       // Ensure existing data is an array
//       if (!Array.isArray(existingEspData)) {
//         existingEspData = [];
//       }
//     }

//     // Append new ESP rows to existing data
//     const updatedEspData = [...existingEspData, validEspRows];

//     // If record exists, update it. Otherwise, create new record.
//     if (existingResult.rows.length > 0) {
//       // Update existing record
//       const updateQuery = `
//         UPDATE outcome_ci 
//         SET esp_data = $1, updated_at = CURRENT_TIMESTAMP
//         WHERE op_number = $2
//         RETURNING *;
//       `;
      
//       const result = await pool.query(updateQuery, [JSON.stringify(updatedEspData), opNumber]);
//       return res.json({ 
//         message: 'ESP data saved successfully', 
//         data: result.rows[0],
//         espCount: updatedEspData.length
//       });
//     } else {
//       // Create new record
//       const insertQuery = `
//         INSERT INTO outcome_ci (op_number, date_of_assessment, esp_data)
//         VALUES ($1, $2, $3)
//         RETURNING *;
//       `;

//       const values = [
//         opNumber,
//         dateOfAssessment ? sanitizeDate(dateOfAssessment) : null,
//         JSON.stringify(updatedEspData)
//       ];

//       const result = await pool.query(insertQuery, values);
//       return res.json({ 
//         message: 'ESP data saved successfully', 
//         data: result.rows[0],
//         espCount: updatedEspData.length
//       });
//     }
//   } catch (err) {
//     console.error('Error saving ESP:', err);
//     return res.status(500).json({ error: 'Internal server error', details: err.message });
//   }
// });

// // ---------- GET ALL ESP DATA FOR A PATIENT ----------
// router.get('/:opNumber/esp', async (req, res) => {
//   try {
//     const { opNumber } = req.params;
//     const result = await pool.query(
//       'SELECT esp_data FROM outcome_ci WHERE op_number = $1',
//       [opNumber]
//     );
    
//     if (result.rows.length === 0) {
//       return res.status(404).json({ error: 'No data found for this OP number' });
//     }

//     let espData = result.rows[0].esp_data || [];
    
//     // Ensure espData is always an array
//     if (!Array.isArray(espData)) {
//       espData = [];
//     }
//     return res.json({ espData, count: espData.length });
//   } catch (error) {
//     console.error('Error fetching ESP data:', error);
//     return res.status(500).json({ error: 'Internal server error' });
//   }
// });

// // ---------- SEARCH PATIENT ----------
// router.get('/search/:opNumber', async (req, res) => {
//   try {
//     const { opNumber } = req.params;
//     if (!opNumber) return res.status(400).json({ error: 'OP number is required' });

//     const result = await pool.query(
//       `SELECT * FROM registrations 
//        WHERE op_number = $1 OR ip_number = $1 OR op_number ILIKE $2 OR ip_number ILIKE $2`,
//       [opNumber, `%${opNumber}%`]
//     );

//     if (result.rows.length === 0) return res.status(404).json({ error: 'Patient not found with this OP number' });
//     return res.json(result.rows[0]);
//   } catch (error) {
//     console.error('Error searching for patient:', error);
//     return res.status(500).json({ error: 'Internal server error', details: error.message });
//   }
// });

// // ---------- GET outcome by opNumber ----------
// router.get('/:opNumber', async (req, res) => {
//   try {
//     const { opNumber } = req.params;
//     const result = await pool.query('SELECT * FROM outcome_ci WHERE op_number = $1', [opNumber]);
//     if (result.rows.length === 0) return res.status(404).json({ error: 'Outcome data not found for this OP number' });
//     return res.json(result.rows[0]);
//   } catch (error) {
//     console.error('Error fetching outcome data:', error);
//     return res.status(500).json({ error: 'Internal server error' });
//   }
// });

// // ---------- GET all outcomes (with registration join) ----------
// router.get('/', async (req, res) => {
//   try {
//     const result = await pool.query(`
//       SELECT oc.*, r.name, r.age, r.phone, r.ip_number, r.op_number AS reg_op_number, r.address, r.history
//       FROM outcome_ci oc
//       LEFT JOIN registrations r ON oc.op_number = r.op_number
//       ORDER BY oc.created_at DESC
//     `);
//     return res.json(result.rows);
//   } catch (error) {
//     console.error('Error fetching outcome data:', error);
//     return res.status(500).json({ error: 'Internal server error' });
//   }
// });

// module.exports = router;

// routes/outcome.js
// routes/outcome.js
// const express = require('express');
// const router = express.Router();
// const pool = require('../db');

// const sanitizeDate = (dateString) => (dateString === '' ? null : dateString);

// // Helper: normalize arrays to a fixed length with filler
// const ensureRows = (arr, n, filler = {}) => {
//   const out = Array.from({ length: n }).map((_, i) => (arr && arr[i] ? arr[i] : filler));
//   return out;
// };

// // Helper: check if a row object has any real data
// const isNonEmptyRow = (row) => {
//   if (!row || typeof row !== 'object') return false;
//   return Object.values(row).some(v => v !== null && v !== undefined && String(v).trim() !== '');
// };

// // Helper: parse/normalize DB esp_data into array-of-sets (Array<Array<row>>)
// const normalizeEspDataFromDb = (raw) => {
//   if (!raw) return [];
//   let parsed = raw;
//   if (typeof parsed === 'string') {
//     try { parsed = JSON.parse(parsed); } catch (e) { parsed = parsed; }
//   }
//   // If it's array-of-arrays already
//   if (Array.isArray(parsed) && parsed.length > 0 && Array.isArray(parsed[0])) {
//     return parsed;
//   }
//   // If it's array-of-objects (single set) -> wrap as [parsed]
//   if (Array.isArray(parsed) && parsed.length > 0 && typeof parsed[0] === 'object' && !Array.isArray(parsed[0])) {
//     return [parsed];
//   }
//   // If it's a single object -> wrap
//   if (parsed && typeof parsed === 'object') {
//     return [[parsed]];
//   }
//   return [];
// };

// // ---------- FULL SAVE: insert or update (UPSERT) ----------
// router.post('/', async (req, res) => {
//   try {
//     const {
//       opNumber,
//       dateOfAssessment,
//       audiogramRows,
//       lingSoundAwareness,
//       lingSoundIdentification,
//       speechIdentification,
//       espRows,
//       mais,
//       questionnaires
//     } = req.body;

//     if (!opNumber || !opNumber.toString().trim()) {
//       return res.status(400).json({ error: 'opNumber is required' });
//     }

//     // Parse incoming fields (handle stringified JSON)
//     const audiogramRowsParsed = typeof audiogramRows === 'string' ? JSON.parse(audiogramRows) : audiogramRows || [];
//     const lingSoundAwarenessParsed = typeof lingSoundAwareness === 'string' ? JSON.parse(lingSoundAwareness) : lingSoundAwareness || [];
//     const lingSoundIdentificationParsed = typeof lingSoundIdentification === 'string' ? JSON.parse(lingSoundIdentification) : lingSoundIdentification || [];
//     const speechIdentificationParsed = typeof speechIdentification === 'string' ? JSON.parse(speechIdentification) : speechIdentification || [];
//     const espRowsParsedRaw = typeof espRows === 'string' ? JSON.parse(espRows) : espRows || [];
//     const maisParsed = typeof mais === 'string' ? JSON.parse(mais) : mais || {};
//     const questionnairesParsed = typeof questionnaires === 'string' ? JSON.parse(questionnaires) : questionnaires || {};

//     const sanitizedDate = sanitizeDate(dateOfAssessment);

//     // Ensure arrays have correct length for columns
//     const audiogram = ensureRows(audiogramRowsParsed, 4, { device: null, ear: null, condition: null, frequencies: {} });
//     const lingAw = ensureRows(lingSoundAwarenessParsed, 4, { device: null, ear: null, condition: null, a: null, i: null, u: null, m: null, s: null, sh: null });
//     const lingId = ensureRows(lingSoundIdentificationParsed, 4, { device: null, ear: null, condition: null, a: null, i: null, u: null, m: null, s: null, sh: null });
//     const speech = ensureRows(speechIdentificationParsed, 4, { device: null, ear: null, condition: null, open: null, closed: null });

//     // Filter valid rows (non-empty) from espRows if provided
//     const espRowsParsed = Array.isArray(espRowsParsedRaw) ? espRowsParsedRaw : [];
//     const validEspRows = espRowsParsed.filter(isNonEmptyRow);
//     const espHasValid = validEspRows.length > 0;

//     // If espHasValid, we will append this set to existing esp_data (array-of-sets).
//     // So first fetch existing esp_data for this opNumber (if any)
//     let mergedEspData = null; // will be JSON string to insert if needed
//     if (espHasValid) {
//       const existing = await pool.query('SELECT esp_data FROM outcome_ci WHERE op_number = $1', [opNumber]);
//       let existingEspData = [];
//       if (existing.rows.length > 0 && existing.rows[0].esp_data) {
//         existingEspData = existing.rows[0].esp_data;
//         if (typeof existingEspData === 'string') {
//           try { existingEspData = JSON.parse(existingEspData); } catch (e) { existingEspData = []; }
//         }
//         // convert array-of-objects (single set) into array-of-sets
//         if (Array.isArray(existingEspData) && existingEspData.length > 0 && typeof existingEspData[0] === 'object' && !Array.isArray(existingEspData[0])) {
//           existingEspData = [existingEspData];
//         }
//         if (!Array.isArray(existingEspData)) existingEspData = [];
//       }
//       // Append new set as one entry
//       const updatedEspData = [...existingEspData, validEspRows];
//       mergedEspData = JSON.stringify(updatedEspData);
//     }

//     // Build insertColumns & values. Include esp_data only when we have mergedEspData (i.e., append case)
//     const insertColumns = [];
//     const values = [];

//     insertColumns.push('op_number'); values.push(opNumber);
//     insertColumns.push('date_of_assessment'); values.push(sanitizedDate);

//     // audiogram columns
//     for (let i = 0; i < 4; i++) {
//       const row = audiogram[i] || {};
//       insertColumns.push(`audiogram_device_${i+1}`); values.push(row.device || null);
//       insertColumns.push(`audiogram_ear_${i+1}`);    values.push(row.ear || null);
//       insertColumns.push(`audiogram_condition_${i+1}`); values.push(row.condition || null);

//       const freqs = row.frequencies || {};
//       insertColumns.push(`audiogram_hz250_${i+1}`); values.push(freqs.hz250 || null);
//       insertColumns.push(`audiogram_hz500_${i+1}`); values.push(freqs.hz500 || null);
//       insertColumns.push(`audiogram_hz1k_${i+1}`);  values.push(freqs.hz1k || null);
//       insertColumns.push(`audiogram_hz1_5k_${i+1}`);values.push(freqs.hz1_5k || null);
//       insertColumns.push(`audiogram_hz2k_${i+1}`); values.push(freqs.hz2k || null);
//       insertColumns.push(`audiogram_hz3k_${i+1}`); values.push(freqs.hz3k || null);
//       insertColumns.push(`audiogram_hz4k_${i+1}`); values.push(freqs.hz4k || null);
//       insertColumns.push(`audiogram_hz6k_${i+1}`); values.push(freqs.hz6k || null);
//       insertColumns.push(`audiogram_hz8k_${i+1}`); values.push(freqs.hz8k || null);
//     }

//     // Ling awareness
//     for (let i = 0; i < 4; i++) {
//       const row = lingAw[i] || {};
//       insertColumns.push(`ling_awareness_device_${i+1}`); values.push(row.device || null);
//       insertColumns.push(`ling_awareness_ear_${i+1}`); values.push(row.ear || null);
//       insertColumns.push(`ling_awareness_condition_${i+1}`); values.push(row.condition || null);
//       insertColumns.push(`ling_awareness_a_${i+1}`); values.push(row.a || null);
//       insertColumns.push(`ling_awareness_i_${i+1}`); values.push(row.i || null);
//       insertColumns.push(`ling_awareness_u_${i+1}`); values.push(row.u || null);
//       insertColumns.push(`ling_awareness_m_${i+1}`); values.push(row.m || null);
//       insertColumns.push(`ling_awareness_s_${i+1}`); values.push(row.s || null);
//       insertColumns.push(`ling_awareness_sh_${i+1}`); values.push(row.sh || null);
//     }

//     // Ling identification
//     for (let i = 0; i < 4; i++) {
//       const row = lingId[i] || {};
//       insertColumns.push(`ling_identification_device_${i+1}`); values.push(row.device || null);
//       insertColumns.push(`ling_identification_ear_${i+1}`); values.push(row.ear || null);
//       insertColumns.push(`ling_identification_condition_${i+1}`); values.push(row.condition || null);
//       insertColumns.push(`ling_identification_a_${i+1}`); values.push(row.a || null);
//       insertColumns.push(`ling_identification_i_${i+1}`); values.push(row.i || null);
//       insertColumns.push(`ling_identification_u_${i+1}`); values.push(row.u || null);
//       insertColumns.push(`ling_identification_m_${i+1}`); values.push(row.m || null);
//       insertColumns.push(`ling_identification_s_${i+1}`); values.push(row.s || null);
//       insertColumns.push(`ling_identification_sh_${i+1}`); values.push(row.sh || null);
//     }

//     // Speech identification
//     for (let i = 0; i < 4; i++) {
//       const row = speech[i] || {};
//       insertColumns.push(`speech_identification_device_${i+1}`); values.push(row.device || null);
//       insertColumns.push(`speech_identification_ear_${i+1}`); values.push(row.ear || null);
//       insertColumns.push(`speech_identification_condition_${i+1}`); values.push(row.condition || null);
//       insertColumns.push(`speech_identification_open_${i+1}`); values.push(row.open || null);
//       insertColumns.push(`speech_identification_closed_${i+1}`); values.push(row.closed || null);
//     }

//     // If the full save included valid ESP rows, include merged esp_data (appended)
//     if (mergedEspData !== null) {
//       insertColumns.push('esp_data');
//       values.push(mergedEspData);
//     }
//     // Always still populate backward-compatible individual ESP columns from provided espRowsParsed (or blanks)
//     const espForColumns = ensureRows(espRowsParsed, 6, { device: null, ear: null, condition: null, test: null, AV: null, A1: null, A2: null });
//     for (let i = 0; i < 6; i++) {
//       const r = espForColumns[i] || {};
//       insertColumns.push(`esp_device_${i+1}`); values.push(r.device || null);
//       insertColumns.push(`esp_ear_${i+1}`);    values.push(r.ear || null);
//       insertColumns.push(`esp_condition_${i+1}`); values.push(r.condition || null);
//       insertColumns.push(`esp_test_${i+1}`);   values.push(r.test || null);
//       insertColumns.push(`esp_av_${i+1}`);     values.push(r.AV || null);
//       insertColumns.push(`esp_a1_${i+1}`);     values.push(r.A1 || null);
//       insertColumns.push(`esp_a2_${i+1}`);     values.push(r.A2 || null);
//     }

//     // MAIS and questionnaires
//     insertColumns.push('mais_score'); 
//     values.push((maisParsed && (maisParsed.score !== undefined)) ? maisParsed.score : null);

//     insertColumns.push('reels_rla'); values.push(questionnairesParsed.reels?.rla || null);
//     insertColumns.push('reels_ela'); values.push(questionnairesParsed.reels?.ela || null);
//     insertColumns.push('secs_crla'); values.push(questionnairesParsed.secs?.crla || null);
//     insertColumns.push('secs_cela'); values.push(questionnairesParsed.secs?.cela || null);

//     insertColumns.push('isd_rl'); values.push(questionnairesParsed.integratedScaleOfDevelopment?.rl || null);
//     insertColumns.push('isd_el'); values.push(questionnairesParsed.integratedScaleOfDevelopment?.el || null);
//     insertColumns.push('isd_listening'); values.push(questionnairesParsed.integratedScaleOfDevelopment?.listening || null);
//     insertColumns.push('isd_speech'); values.push(questionnairesParsed.integratedScaleOfDevelopment?.speech || null);
//     insertColumns.push('isd_cognitive_skills'); values.push(questionnairesParsed.integratedScaleOfDevelopment?.cognitiveSkills || null);
//     insertColumns.push('isd_social_communication'); values.push(questionnairesParsed.integratedScaleOfDevelopment?.socialCommunication || null);

//     // Build placeholders
//     const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');
//     const colsList = insertColumns.join(', ');

//     // Build update assignments using EXCLUDED for upsert; exclude op_number
//     const updateAssignments = insertColumns
//       .filter(c => c !== 'op_number')
//       .map(c => `${c} = EXCLUDED.${c}`)
//       .join(', ');

//     // IMPORTANT: If we didn't include 'esp_data' in insertColumns (because no esp provided),
//     // it won't be part of the UPDATE assignments and therefore won't overwrite stored sets.
//     const query = `
//       INSERT INTO outcome_ci (${colsList})
//       VALUES (${placeholders})
//       ON CONFLICT (op_number) DO UPDATE
//       SET ${updateAssignments}, updated_at = CURRENT_TIMESTAMP
//       RETURNING *;
//     `;

//     console.log('Executing query with', values.length, 'parameters');
//     const result = await pool.query(query, values);
//     return res.json({ message: 'Outcome data saved/updated successfully', data: result.rows[0] });
//   } catch (error) {
//     console.error('Error saving outcome data:', error);
//     return res.status(500).json({ error: 'Internal server error', details: error.message });
//   }
// });

// // ---------- SAVE ESP AS JSON: Append to existing ESP data (save each set) ----------
// router.post('/esp', async (req, res) => {
//   try {
//     const { opNumber, dateOfAssessment, espRows } = req.body;
//     if (!opNumber || !opNumber.toString().trim()) return res.status(400).json({ error: 'opNumber is required' });

//     const espRowsParsed = typeof espRows === 'string' ? JSON.parse(espRows) : espRows || [];
//     const validEspRows = espRowsParsed.filter(isNonEmptyRow);

//     if (validEspRows.length === 0) {
//       return res.status(400).json({ error: 'No valid ESP data to save' });
//     }

//     // fetch existing
//     const existingResult = await pool.query('SELECT esp_data FROM outcome_ci WHERE op_number = $1', [opNumber]);

//     let existingEspData = [];
//     if (existingResult.rows.length > 0 && existingResult.rows[0].esp_data) {
//       existingEspData = existingResult.rows[0].esp_data;
//       if (typeof existingEspData === 'string') {
//         try { existingEspData = JSON.parse(existingEspData); } catch (e) { existingEspData = []; }
//       }
//       if (Array.isArray(existingEspData) && existingEspData.length > 0 && typeof existingEspData[0] === 'object' && !Array.isArray(existingEspData[0])) {
//         existingEspData = [existingEspData];
//       }
//       if (!Array.isArray(existingEspData)) existingEspData = [];
//     }

//     const updatedEspData = [...existingEspData, validEspRows];

//     if (existingResult.rows.length > 0) {
//       const updateQuery = `
//         UPDATE outcome_ci 
//         SET esp_data = $1, updated_at = CURRENT_TIMESTAMP
//         WHERE op_number = $2
//         RETURNING *;
//       `;
//       const result = await pool.query(updateQuery, [JSON.stringify(updatedEspData), opNumber]);
//       return res.json({ message: 'ESP set saved successfully', data: result.rows[0], espCount: updatedEspData.length });
//     } else {
//       const insertQuery = `
//         INSERT INTO outcome_ci (op_number, date_of_assessment, esp_data)
//         VALUES ($1, $2, $3)
//         RETURNING *;
//       `;
//       const values = [opNumber, dateOfAssessment ? sanitizeDate(dateOfAssessment) : null, JSON.stringify(updatedEspData)];
//       const result = await pool.query(insertQuery, values);
//       return res.json({ message: 'ESP set saved successfully', data: result.rows[0], espCount: updatedEspData.length });
//     }
//   } catch (err) {
//     console.error('Error saving ESP:', err);
//     return res.status(500).json({ error: 'Internal server error', details: err.message });
//   }
// });

// // ---------- GET ALL ESP DATA FOR A PATIENT (returns array-of-sets) ----------
// router.get('/:opNumber/esp', async (req, res) => {
//   try {
//     const { opNumber } = req.params;
//     const result = await pool.query('SELECT esp_data FROM outcome_ci WHERE op_number = $1', [opNumber]);

//     if (result.rows.length === 0) return res.status(404).json({ error: 'No data found for this OP number' });

//     let espDataRaw = result.rows[0].esp_data || [];
//     const espData = normalizeEspDataFromDb(espDataRaw);
//     return res.json({ espData, count: espData.length });
//   } catch (error) {
//     console.error('Error fetching ESP data:', error);
//     return res.status(500).json({ error: 'Internal server error' });
//   }
// });

// // ---------- SEARCH PATIENT ----------
// router.get('/search/:opNumber', async (req, res) => {
//   try {
//     const { opNumber } = req.params;
//     if (!opNumber) return res.status(400).json({ error: 'OP number is required' });

//     const result = await pool.query(
//       `SELECT * FROM registrations 
//        WHERE op_number = $1 OR ip_number = $1 OR op_number ILIKE $2 OR ip_number ILIKE $2`,
//       [opNumber, `%${opNumber}%`]
//     );

//     if (result.rows.length === 0) return res.status(404).json({ error: 'Patient not found with this OP number' });
//     return res.json(result.rows[0]);
//   } catch (error) {
//     console.error('Error searching for patient:', error);
//     return res.status(500).json({ error: 'Internal server error', details: error.message });
//   }
// });

// // ---------- GET outcome by opNumber ----------
// router.get('/:opNumber', async (req, res) => {
//   try {
//     const { opNumber } = req.params;
//     const result = await pool.query('SELECT * FROM outcome_ci WHERE op_number = $1', [opNumber]);
//     if (result.rows.length === 0) return res.status(404).json({ error: 'Outcome data not found for this OP number' });
//     return res.json(result.rows[0]);
//   } catch (error) {
//     console.error('Error fetching outcome data:', error);
//     return res.status(500).json({ error: 'Internal server error' });
//   }
// });

// // ---------- GET all outcomes (with registration join) ----------
// router.get('/', async (req, res) => {
//   try {
//     const result = await pool.query(`
//       SELECT oc.*, r.name, r.age, r.phone, r.ip_number, r.op_number AS reg_op_number, r.address, r.history
//       FROM outcome_ci oc
//       LEFT JOIN registrations r ON oc.op_number = r.op_number
//       ORDER BY oc.created_at DESC
//     `);
//     return res.json(result.rows);
//   } catch (error) {
//     console.error('Error fetching outcome data:', error);
//     return res.status(500).json({ error: 'Internal server error' });
//   }
// });

// module.exports = router;


// routes/outcome.js
const express = require('express');
const router = express.Router();
const pool = require('../db');

// keep date as-is unless empty — frontend <input type="date"> should send YYYY-MM-DD
const sanitizeDate = (dateString) => (dateString === '' || dateString === null || dateString === undefined ? null : dateString);

// Helper: normalize arrays to a fixed length with filler
const ensureRows = (arr, n, filler = {}) => {
  const out = Array.from({ length: n }).map((_, i) => (arr && arr[i] ? arr[i] : filler));
  return out;
};

// Helper: check if a row object has any real data
const isNonEmptyRow = (row) => {
  if (!row || typeof row !== 'object') return false;
  return Object.values(row).some(v => v !== null && v !== undefined && String(v).trim() !== '');
};

// Helper: parse/normalize DB esp_data into array-of-sets (Array<Array<row>>)
const normalizeEspDataFromDb = (raw) => {
  if (!raw) return [];
  let parsed = raw;
  if (typeof parsed === 'string') {
    try { parsed = JSON.parse(parsed); } catch (e) { parsed = parsed; }
  }
  // If it's array-of-arrays already
  if (Array.isArray(parsed) && parsed.length > 0 && Array.isArray(parsed[0])) {
    return parsed;
  }
  // If it's array-of-objects (single set) -> wrap as [parsed]
  if (Array.isArray(parsed) && parsed.length > 0 && typeof parsed[0] === 'object' && !Array.isArray(parsed[0])) {
    return [parsed];
  }
  // If it's a single object -> wrap
  if (parsed && typeof parsed === 'object') {
    return [[parsed]];
  }
  return [];
};

// Helper: safely coerce values to string or null (prevents accidental date coercion)
const safeStr = (v) => {
  if (v === null || v === undefined) return null;
  if (typeof v === 'number') return String(v);
  if (typeof v === 'string') {
    const t = v.trim();
    return t === '' ? null : t;
  }
  try { return JSON.stringify(v); } catch (e) { return null; }
};

// ---------- FULL SAVE: insert or update (UPSERT) ----------
router.post('/', async (req, res) => {
  try {
    const {
      opNumber,
      dateOfAssessment,
      audiogramRows,
      lingSoundAwareness,
      lingSoundIdentification,
      speechIdentification,
      espRows,
      mais,
      questionnaires
    } = req.body;

    if (!opNumber || !opNumber.toString().trim()) {
      return res.status(400).json({ error: 'opNumber is required' });
    }

    // Parse incoming fields (handle stringified JSON)
    const audiogramRowsParsed = typeof audiogramRows === 'string' ? JSON.parse(audiogramRows) : audiogramRows || [];
    const lingSoundAwarenessParsed = typeof lingSoundAwareness === 'string' ? JSON.parse(lingSoundAwareness) : lingSoundAwareness || [];
    const lingSoundIdentificationParsed = typeof lingSoundIdentification === 'string' ? JSON.parse(lingSoundIdentification) : lingSoundIdentification || [];
    const speechIdentificationParsed = typeof speechIdentification === 'string' ? JSON.parse(speechIdentification) : speechIdentification || [];
    const espRowsParsedRaw = typeof espRows === 'string' ? JSON.parse(espRows) : espRows || [];
    const maisParsed = typeof mais === 'string' ? JSON.parse(mais) : mais || {};
    const questionnairesParsed = typeof questionnaires === 'string' ? JSON.parse(questionnaires) : questionnaires || {};

    const sanitizedDate = sanitizeDate(dateOfAssessment);

    // Ensure arrays have correct length for columns
    const audiogram = ensureRows(audiogramRowsParsed, 4, { device: null, ear: null, condition: null, frequencies: {} });
    const lingAw = ensureRows(lingSoundAwarenessParsed, 4, { device: null, ear: null, condition: null, a: null, i: null, u: null, m: null, s: null, sh: null });
    const lingId = ensureRows(lingSoundIdentificationParsed, 4, { device: null, ear: null, condition: null, a: null, i: null, u: null, m: null, s: null, sh: null });
    const speech = ensureRows(speechIdentificationParsed, 4, { device: null, ear: null, condition: null, open: null, closed: null });

    // Filter valid rows (non-empty) from espRows if provided
    const espRowsParsed = Array.isArray(espRowsParsedRaw) ? espRowsParsedRaw : [];
    const validEspRows = espRowsParsed.filter(isNonEmptyRow);
    const espHasValid = validEspRows.length > 0;

    // If espHasValid, we'll fetch existing esp_data and append the new set (array-of-rows)
    let mergedEspData = null;
    if (espHasValid) {
      const existing = await pool.query('SELECT esp_data FROM outcome_ci WHERE op_number = $1', [opNumber]);
      let existingEspData = [];
      if (existing.rows.length > 0 && existing.rows[0].esp_data) {
        existingEspData = existing.rows[0].esp_data;
        if (typeof existingEspData === 'string') {
          try { existingEspData = JSON.parse(existingEspData); } catch (e) { existingEspData = []; }
        }
        // convert array-of-objects (single set) into array-of-sets
        if (Array.isArray(existingEspData) && existingEspData.length > 0 && typeof existingEspData[0] === 'object' && !Array.isArray(existingEspData[0])) {
          existingEspData = [existingEspData];
        }
        if (!Array.isArray(existingEspData)) existingEspData = [];
      }
      const updatedEspData = [...existingEspData, validEspRows];
      mergedEspData = JSON.stringify(updatedEspData);
    }

    // Build insertColumns & values. Include esp_data only when we have mergedEspData (append case)
    const insertColumns = [];
    const values = [];

    insertColumns.push('op_number'); values.push(opNumber);
    insertColumns.push('date_of_assessment'); values.push(sanitizedDate);

    // audiogram columns
    for (let i = 0; i < 4; i++) {
      const row = audiogram[i] || {};
      insertColumns.push(`audiogram_device_${i+1}`); values.push(safeStr(row.device));
      insertColumns.push(`audiogram_ear_${i+1}`);    values.push(safeStr(row.ear));
      insertColumns.push(`audiogram_condition_${i+1}`); values.push(safeStr(row.condition));

      const freqs = row.frequencies || {};
      insertColumns.push(`audiogram_hz250_${i+1}`); values.push(safeStr(freqs.hz250));
      insertColumns.push(`audiogram_hz500_${i+1}`); values.push(safeStr(freqs.hz500));
      insertColumns.push(`audiogram_hz1k_${i+1}`);  values.push(safeStr(freqs.hz1k));
      insertColumns.push(`audiogram_hz1_5k_${i+1}`);values.push(safeStr(freqs.hz1_5k));
      insertColumns.push(`audiogram_hz2k_${i+1}`); values.push(safeStr(freqs.hz2k));
      insertColumns.push(`audiogram_hz3k_${i+1}`); values.push(safeStr(freqs.hz3k));
      insertColumns.push(`audiogram_hz4k_${i+1}`); values.push(safeStr(freqs.hz4k));
      insertColumns.push(`audiogram_hz6k_${i+1}`); values.push(safeStr(freqs.hz6k));
      insertColumns.push(`audiogram_hz8k_${i+1}`); values.push(safeStr(freqs.hz8k));
    }

    // Ling awareness
    for (let i = 0; i < 4; i++) {
      const row = lingAw[i] || {};
      insertColumns.push(`ling_awareness_device_${i+1}`); values.push(safeStr(row.device));
      insertColumns.push(`ling_awareness_ear_${i+1}`); values.push(safeStr(row.ear));
      insertColumns.push(`ling_awareness_condition_${i+1}`); values.push(safeStr(row.condition));
      insertColumns.push(`ling_awareness_a_${i+1}`); values.push(safeStr(row.a));
      insertColumns.push(`ling_awareness_i_${i+1}`); values.push(safeStr(row.i));
      insertColumns.push(`ling_awareness_u_${i+1}`); values.push(safeStr(row.u));
      insertColumns.push(`ling_awareness_m_${i+1}`); values.push(safeStr(row.m));
      insertColumns.push(`ling_awareness_s_${i+1}`); values.push(safeStr(row.s));
      insertColumns.push(`ling_awareness_sh_${i+1}`); values.push(safeStr(row.sh));
    }

    // Ling identification - NOTE: your frontend requested text fields for identification (kept here)
    for (let i = 0; i < 4; i++) {
      const row = lingId[i] || {};
      insertColumns.push(`ling_identification_device_${i+1}`); values.push(safeStr(row.device));
      insertColumns.push(`ling_identification_ear_${i+1}`); values.push(safeStr(row.ear));
      insertColumns.push(`ling_identification_condition_${i+1}`); values.push(safeStr(row.condition));
      // these are text fields (not yes/no dropdown) — stored as strings
      insertColumns.push(`ling_identification_a_${i+1}`); values.push(safeStr(row.a));
      insertColumns.push(`ling_identification_i_${i+1}`); values.push(safeStr(row.i));
      insertColumns.push(`ling_identification_u_${i+1}`); values.push(safeStr(row.u));
      insertColumns.push(`ling_identification_m_${i+1}`); values.push(safeStr(row.m));
      insertColumns.push(`ling_identification_s_${i+1}`); values.push(safeStr(row.s));
      insertColumns.push(`ling_identification_sh_${i+1}`); values.push(safeStr(row.sh));
    }

    // Speech identification
    for (let i = 0; i < 4; i++) {
      const row = speech[i] || {};
      insertColumns.push(`speech_identification_device_${i+1}`); values.push(safeStr(row.device));
      insertColumns.push(`speech_identification_ear_${i+1}`); values.push(safeStr(row.ear));
      insertColumns.push(`speech_identification_condition_${i+1}`); values.push(safeStr(row.condition));
      insertColumns.push(`speech_identification_open_${i+1}`); values.push(safeStr(row.open));
      insertColumns.push(`speech_identification_closed_${i+1}`); values.push(safeStr(row.closed));
    }

    // If the full save included valid ESP rows, include merged esp_data (appended)
    if (mergedEspData !== null) {
      insertColumns.push('esp_data');
      values.push(mergedEspData);
    }

    // MAIS and questionnaires (coerce to string to avoid date coercion)
    insertColumns.push('mais_score');
    values.push(safeStr((maisParsed && (maisParsed.score !== undefined)) ? maisParsed.score : null));

    // REELS / SECS
    insertColumns.push('reels_rla'); values.push(safeStr(questionnairesParsed.reels?.rla ?? null));
    insertColumns.push('reels_ela'); values.push(safeStr(questionnairesParsed.reels?.ela ?? null));
    insertColumns.push('secs_crla'); values.push(safeStr(questionnairesParsed.secs?.crla ?? null));
    insertColumns.push('secs_cela'); values.push(safeStr(questionnairesParsed.secs?.cela ?? null));

    // Integrated Scale of Development (ISD) - explicitly store as text exactly as user typed (e.g. "1-8")
    const isd = questionnairesParsed.integratedScaleOfDevelopment || {};
    insertColumns.push('isd_rl'); values.push(safeStr(isd.rl ?? null));
    insertColumns.push('isd_el'); values.push(safeStr(isd.el ?? null));
    insertColumns.push('isd_listening'); values.push(safeStr(isd.listening ?? null));
    insertColumns.push('isd_speech'); values.push(safeStr(isd.speech ?? null));
    insertColumns.push('isd_cognitive_skills'); values.push(safeStr(isd.cognitiveSkills ?? null));
    insertColumns.push('isd_social_communication'); values.push(safeStr(isd.socialCommunication ?? null));

    // Build placeholders
    const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');
    const colsList = insertColumns.join(', ');

    // Build update assignments using EXCLUDED for upsert; exclude op_number
    const updateAssignments = insertColumns
      .filter(c => c !== 'op_number')
      .map(c => `${c} = EXCLUDED.${c}`)
      .join(', ');

    // IMPORTANT: If we didn't include 'esp_data' in insertColumns (because no esp provided),
    // it won't be part of the UPDATE assignments and therefore won't overwrite stored sets.
    const query = `
      INSERT INTO outcome_ci (${colsList})
      VALUES (${placeholders})
      ON CONFLICT (op_number) DO UPDATE
      SET ${updateAssignments}, updated_at = CURRENT_TIMESTAMP
      RETURNING *;
    `;

    console.log('Executing query with', values.length, 'parameters');
    const result = await pool.query(query, values);
    return res.json({ message: 'Outcome data saved/updated successfully', data: result.rows[0] });
  } catch (error) {
    console.error('Error saving outcome data:', error);
    return res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// ---------- SAVE ESP AS JSON: Append to existing ESP data (save each set) ----------
router.post('/esp', async (req, res) => {
  try {
    const { opNumber, dateOfAssessment, espRows } = req.body;
    if (!opNumber || !opNumber.toString().trim()) return res.status(400).json({ error: 'opNumber is required' });

    const espRowsParsed = typeof espRows === 'string' ? JSON.parse(espRows) : espRows || [];
    const validEspRows = espRowsParsed.filter(isNonEmptyRow);

    if (validEspRows.length === 0) {
      return res.status(400).json({ error: 'No valid ESP data to save' });
    }

    // fetch existing
    const existingResult = await pool.query('SELECT esp_data FROM outcome_ci WHERE op_number = $1', [opNumber]);

    let existingEspData = [];
    if (existingResult.rows.length > 0 && existingResult.rows[0].esp_data) {
      existingEspData = existingResult.rows[0].esp_data;
      if (typeof existingEspData === 'string') {
        try { existingEspData = JSON.parse(existingEspData); } catch (e) { existingEspData = []; }
      }
      if (Array.isArray(existingEspData) && existingEspData.length > 0 && typeof existingEspData[0] === 'object' && !Array.isArray(existingEspData[0])) {
        existingEspData = [existingEspData];
      }
      if (!Array.isArray(existingEspData)) existingEspData = [];
    }

    const updatedEspData = [...existingEspData, validEspRows];

    if (existingResult.rows.length > 0) {
      const updateQuery = `
        UPDATE outcome_ci 
        SET esp_data = $1, updated_at = CURRENT_TIMESTAMP
        WHERE op_number = $2
        RETURNING *;
      `;
      const result = await pool.query(updateQuery, [JSON.stringify(updatedEspData), opNumber]);
      return res.json({ message: 'ESP set saved successfully', data: result.rows[0], espCount: updatedEspData.length });
    } else {
      const insertQuery = `
        INSERT INTO outcome_ci (op_number, date_of_assessment, esp_data)
        VALUES ($1, $2, $3)
        RETURNING *;
      `;
      const values = [opNumber, dateOfAssessment ? sanitizeDate(dateOfAssessment) : null, JSON.stringify(updatedEspData)];
      const result = await pool.query(insertQuery, values);
      return res.json({ message: 'ESP set saved successfully', data: result.rows[0], espCount: updatedEspData.length });
    }
  } catch (err) {
    console.error('Error saving ESP:', err);
    return res.status(500).json({ error: 'Internal server error', details: err.message });
  }
});

// ---------- GET ALL ESP DATA FOR A PATIENT (returns array-of-sets) ----------
router.get('/:opNumber/esp', async (req, res) => {
  try {
    const { opNumber } = req.params;
    const result = await pool.query('SELECT esp_data FROM outcome_ci WHERE op_number = $1', [opNumber]);

    if (result.rows.length === 0) return res.status(404).json({ error: 'No data found for this OP number' });

    let espDataRaw = result.rows[0].esp_data || [];
    const espData = normalizeEspDataFromDb(espDataRaw);
    return res.json({ espData, count: espData.length });
  } catch (error) {
    console.error('Error fetching ESP data:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// ---------- SEARCH PATIENT ----------
router.get('/search/:opNumber', async (req, res) => {
  try {
    const { opNumber } = req.params;
    if (!opNumber) return res.status(400).json({ error: 'OP number is required' });

    const result = await pool.query(
      `SELECT * FROM registrations 
       WHERE op_number = $1 OR ip_number = $1 OR op_number ILIKE $2 OR ip_number ILIKE $2`,
      [opNumber, `%${opNumber}%`]
    );

    if (result.rows.length === 0) return res.status(404).json({ error: 'Patient not found with this OP number' });
    return res.json(result.rows[0]);
  } catch (error) {
    console.error('Error searching for patient:', error);
    return res.status(500).json({ error: 'Internal server error', details: error.message });
  }
});

// ---------- GET outcome by opNumber ----------
router.get('/:opNumber', async (req, res) => {
  try {
    const { opNumber } = req.params;
    const result = await pool.query('SELECT * FROM outcome_ci WHERE op_number = $1', [opNumber]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Outcome data not found for this OP number' });
    return res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching outcome data:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// ---------- GET all outcomes (with registration join) ----------
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT oc.*, r.name, r.age, r.phone, r.ip_number, r.op_number AS reg_op_number, r.address, r.history
      FROM outcome_ci oc
      LEFT JOIN registrations r ON oc.op_number = r.op_number
      ORDER BY oc.created_at DESC
    `);
    return res.json(result.rows);
  } catch (error) {
    console.error('Error fetching outcome data:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
