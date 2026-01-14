// routes/hearingEvaluation.js
const express = require('express');
const router = express.Router();
const pool = require('../db');

/**
 * Robust safeGet:
 * - Supports nested properties and array indexes like "results.rightAC[2]".
 * - Returns defaultValue only when a property is truly missing (undefined).
 * - Preserves valid falsy values like 0.
 */
const safeGet = (obj, path, defaultValue = null) => {
  if (!path) return defaultValue;
  if (obj == null) return defaultValue;

  const parts = path.split('.');
  let acc = obj;

  for (let part of parts) {
    const arrMatch = part.match(/^([^\[]+)\[(\d+)\]$/); // e.g. rightAC[2]
    if (arrMatch) {
      const key = arrMatch[1];
      const idx = Number(arrMatch[2]);
      if (acc == null || typeof acc[key] === 'undefined') return defaultValue;
      acc = acc[key];
      if (!Array.isArray(acc) || typeof acc[idx] === 'undefined') return defaultValue;
      acc = acc[idx];
    } else {
      if (acc == null || typeof acc[part] === 'undefined') return defaultValue;
      acc = acc[part];
    }
  }

  // If found but explicitly null, return null; otherwise return the value found
  return acc;
};

/**
 * sanitizeValue:
 * - Convert empty string or whitespace-only string to null.
 * - Preserve other values (0, false, numbers).
 */
const sanitizeValue = (val) => {
  if (val === '') return null;
  if (typeof val === 'string' && val.trim() === '') return null;
  return val;
};

router.get('/search/:identifier', async (req, res) => {
  try {
    const { identifier } = req.params;
    console.log('Received search request for:', identifier);

    const result = await pool.query(
      'SELECT * FROM registrations WHERE ip_number = $1 OR op_number = $1',
      [identifier]
    );

    if (result.rows.length === 0) {
      console.log('No patient found with identifier:', identifier);
      return res.status(404).json({ error: 'Patient not found' });
    }

    console.log('Patient found:', result.rows[0]);
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error searching for patient:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST route to save hearing evaluation data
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
      // Hearing evaluation data
      pureTone = {},
      speech = {},
      otoscopy = {},
      tympanometry = {},
      reflexometry = {},
      reflexDecay = {},
      oae = {},
      abr = {},
      // Provisional diagnosis
      provisionalDiagnosis = {}
    } = req.body;

    
    // Build values array (same order as columns in INSERT)
    const rawValues = [
      // Patient info and date
      patientId, date,
      patientName, patientPhone, patientIpNumber, patientOpNumber, patientAddress,

      // Pure tone audiometry
      safeGet(pureTone, 'equipmentUsed'),
      // Right AC (10 frequencies)
      ...Array(10).fill().map((_, i) => safeGet(pureTone, `results.rightAC[${i}]`)),
      // Right BC (10 frequencies)
      ...Array(10).fill().map((_, i) => safeGet(pureTone, `results.rightBC[${i}]`)),
      // Left AC (10 frequencies)
      ...Array(10).fill().map((_, i) => safeGet(pureTone, `results.leftAC[${i}]`)),
      // Left BC (10 frequencies)
      ...Array(10).fill().map((_, i) => safeGet(pureTone, `results.leftBC[${i}]`)),
      // Weber test (4 frequencies)
      ...Array(4).fill().map((_, i) => safeGet(pureTone, `weber[${i}]`)),

      // Speech audiometry
      safeGet(speech, 'equipmentUsed'),
      safeGet(speech, 'rightEar.srt'), safeGet(speech, 'rightEar.sis'),
      safeGet(speech, 'rightEar.sdt'), safeGet(speech, 'rightEar.ucl'),
      safeGet(speech, 'leftEar.srt'), safeGet(speech, 'leftEar.sis'),
      safeGet(speech, 'leftEar.sdt'), safeGet(speech, 'leftEar.ucl'),

      // Otoscopy
      safeGet(otoscopy, 'equipmentUsed'), safeGet(otoscopy, 'rightEar'), safeGet(otoscopy, 'leftEar'),

      // Tympanometry
      safeGet(tympanometry, 'equipmentUsed'),
      safeGet(tympanometry, 'rightEar.type'), safeGet(tympanometry, 'rightEar.pp'),
      safeGet(tympanometry, 'rightEar.sa'), safeGet(tympanometry, 'rightEar.width'),
      safeGet(tympanometry, 'rightEar.ecv'),
      safeGet(tympanometry, 'leftEar.type'), safeGet(tympanometry, 'leftEar.pp'),
      safeGet(tympanometry, 'leftEar.sa'), safeGet(tympanometry, 'leftEar.width'),
      safeGet(tympanometry, 'leftEar.ecv'),
      safeGet(tympanometry, 'interpretation'),

      // Reflexometry
      safeGet(reflexometry, 'equipmentUsed'),
      // Right IPSI (4 frequencies)
      ...Array(4).fill().map((_, i) => safeGet(reflexometry, `rightEar.ipsi[${i}]`)),
      // Right CONTRA (4 frequencies)
      ...Array(4).fill().map((_, i) => safeGet(reflexometry, `rightEar.contra[${i}]`)),
      // Left IPSI (4 frequencies)
      ...Array(4).fill().map((_, i) => safeGet(reflexometry, `leftEar.ipsi[${i}]`)),
      // Left CONTRA (4 frequencies)
      ...Array(4).fill().map((_, i) => safeGet(reflexometry, `leftEar.contra[${i}]`)),
      safeGet(reflexometry, 'interpretation'),

      // Reflex decay
      safeGet(reflexDecay, 'equipmentUsed'),
      // Right ear (2 frequencies)
      ...Array(2).fill().map((_, i) => safeGet(reflexDecay, `rightEar[${i}]`)),
      // Left ear (2 frequencies)
      ...Array(2).fill().map((_, i) => safeGet(reflexDecay, `leftEar[${i}]`)),
      safeGet(reflexDecay, 'interpretation'),

      // OAE
      safeGet(oae, 'equipmentUsed'),
      // Right TEOAE (5 frequencies, each with 3 values)
      ...Array(5).fill().flatMap((_, i) => [
        safeGet(oae, `teoae.rightEar[${i}].freq`),
        safeGet(oae, `teoae.rightEar[${i}].snr`),
        safeGet(oae, `teoae.rightEar[${i}].amplitude`)
      ]),
      // Left TEOAE (5 frequencies, each with 3 values)
      ...Array(5).fill().flatMap((_, i) => [
        safeGet(oae, `teoae.leftEar[${i}].freq`),
        safeGet(oae, `teoae.leftEar[${i}].snr`),
        safeGet(oae, `teoae.leftEar[${i}].amplitude`)
      ]),
      // DPOAE parameters
      safeGet(oae, 'dpoae.parameters.f2f1'), safeGet(oae, 'dpoae.parameters.l1'),
      safeGet(oae, 'dpoae.parameters.l2'),
      // Right DPOAE (5 frequencies, each with 3 values)
      ...Array(5).fill().flatMap((_, i) => [
        safeGet(oae, `dpoae.rightEar[${i}].freq`),
        safeGet(oae, `dpoae.rightEar[${i}].snr`),
        safeGet(oae, `dpoae.rightEar[${i}].amplitude`)
      ]),
      // Left DPOAE (5 frequencies, each with 3 values)
      ...Array(5).fill().flatMap((_, i) => [
        safeGet(oae, `dpoae.leftEar[${i}].freq`),
        safeGet(oae, `dpoae.leftEar[${i}].snr`),
        safeGet(oae, `dpoae.leftEar[${i}].amplitude`)
      ]),
      safeGet(oae, 'interpretation'),

// ABR
safeGet(abr, 'equipmentUsed'),
safeGet(abr, 'transducers'),
safeGet(abr, 'stimulusRate'),
safeGet(abr, 'stimulusType'),
safeGet(abr, 'ear'),
safeGet(abr, 'response'),
// ABR results for each intensity level (8 levels, each with 9 values)
...Array.from({ length: 8 }, (_, i) =>
  Array.from({ length: 9 }, (_, j) => safeGet(abr, `results.${i}.${j}`))
).flat(),


      // Provisional diagnosis
      safeGet(provisionalDiagnosis, 'rightEar'),
      safeGet(provisionalDiagnosis, 'leftEar')
    ];

    //CONSOLE LAST 20 RAW VALUES    
    console.log('Raw values before sanitization:', rawValues.slice  (-20));
    

    // sanitize all empty strings -> null (this prevents invalid input for date/numeric columns)
    const values = rawValues.map(sanitizeValue);

    console.log('Number of values to insert:', values.length);
    // console.log('Values:', values);
    // //CONSOLE THE LAST 20 VALUES
    // console.log('Last 20 values:', values.slice(-20));

    // Create placeholders dynamically ($1, $2, ...)
    const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');
   

    const query = `
      INSERT INTO hearing_evaluation_data (
        patient_id, date,
        patient_name, patient_phone, patient_ip_number, patient_op_number, patient_address,
        pure_tone_equipment, 
        right_ac_250, right_ac_500, right_ac_750, right_ac_1000, right_ac_1500, 
        right_ac_2000, right_ac_3000, right_ac_4000, right_ac_6000, right_ac_8000,
        right_bc_250, right_bc_500, right_bc_750, right_bc_1000, right_bc_1500, 
        right_bc_2000, right_bc_3000, right_bc_4000, right_bc_6000, right_bc_8000,
        left_ac_250, left_ac_500, left_ac_750, left_ac_1000, left_ac_1500, 
        left_ac_2000, left_ac_3000, left_ac_4000, left_ac_6000, left_ac_8000,
        left_bc_250, left_bc_500, left_bc_750, left_bc_1000, left_bc_1500, 
        left_bc_2000, left_bc_3000, left_bc_4000, left_bc_6000, left_bc_8000,
        weber_250, weber_500, weber_1000, weber_2000,
        speech_equipment,
        right_srt, right_sis, right_sdt, right_ucl,
        left_srt, left_sis, left_sdt, left_ucl,
        otoscopy_equipment, otoscopy_right, otoscopy_left,
        tympanometry_equipment,
        right_tymp_type, right_tymp_pp, right_tymp_sa, right_tymp_width, right_tymp_ecv,
        left_tymp_type, left_tymp_pp, left_tymp_sa, left_tymp_width, left_tymp_ecv,
        tympanometry_interpretation,
        reflexometry_equipment,
        right_ipsi_500, right_ipsi_1000, right_ipsi_2000, right_ipsi_4000,
        right_contra_500, right_contra_1000, right_contra_2000, right_contra_4000,
        left_ipsi_500, left_ipsi_1000, left_ipsi_2000, left_ipsi_4000,
        left_contra_500, left_contra_1000, left_contra_2000, left_contra_4000,
        reflexometry_interpretation,
        reflex_decay_equipment,
        right_decay_500, right_decay_1000,
        left_decay_500, left_decay_1000,
        reflex_decay_interpretation,
        oae_equipment,
        right_teoae_freq1, right_teoae_snr1, right_teoae_amp1,
        right_teoae_freq2, right_teoae_snr2, right_teoae_amp2,
        right_teoae_freq3, right_teoae_snr3, right_teoae_amp3,
        right_teoae_freq4, right_teoae_snr4, right_teoae_amp4,
        right_teoae_freq5, right_teoae_snr5, right_teoae_amp5,
        left_teoae_freq1, left_teoae_snr1, left_teoae_amp1,
        left_teoae_freq2, left_teoae_snr2, left_teoae_amp2,
        left_teoae_freq3, left_teoae_snr3, left_teoae_amp3,
        left_teoae_freq4, left_teoae_snr4, left_teoae_amp4,
        left_teoae_freq5, left_teoae_snr5, left_teoae_amp5,
        dpoae_f2f1, dpoae_l1, dpoae_l2,
        right_dpoae_freq1, right_dpoae_snr1, right_dpoae_amp1,
        right_dpoae_freq2, right_dpoae_snr2, right_dpoae_amp2,
        right_dpoae_freq3, right_dpoae_snr3, right_dpoae_amp3,
        right_dpoae_freq4, right_dpoae_snr4, right_dpoae_amp4,
        right_dpoae_freq5, right_dpoae_snr5, right_dpoae_amp5,
        left_dpoae_freq1, left_dpoae_snr1, left_dpoae_amp1,
        left_dpoae_freq2, left_dpoae_snr2, left_dpoae_amp2,
        left_dpoae_freq3, left_dpoae_snr3, left_dpoae_amp3,
        left_dpoae_freq4, left_dpoae_snr4, left_dpoae_amp4,
        left_dpoae_freq5, left_dpoae_snr5, left_dpoae_amp5,
        oae_interpretation,
        abr_equipment, abr_transducers, abr_stimulus_rate, abr_stimulus_type, abr_ear, abr_response,
        abr_90_i, abr_90_ii, abr_90_iii, abr_90_iv, abr_90_v, abr_90_i_iii, abr_90_iii_v, abr_90_v_i, abr_90_interaural_v,
        abr_80_i, abr_80_ii, abr_80_iii, abr_80_iv, abr_80_v, abr_80_i_iii, abr_80_iii_v, abr_80_v_i, abr_80_interaural_v,
        abr_70_i, abr_70_ii, abr_70_iii, abr_70_iv, abr_70_v, abr_70_i_iii, abr_70_iii_v, abr_70_v_i, abr_70_interaural_v,
        abr_60_i, abr_60_ii, abr_60_iii, abr_60_iv, abr_60_v, abr_60_i_iii, abr_60_iii_v, abr_60_v_i, abr_60_interaural_v,
        abr_50_i, abr_50_ii, abr_50_iii, abr_50_iv, abr_50_v, abr_50_i_iii, abr_50_iii_v, abr_50_v_i, abr_50_interaural_v,
        abr_40_i, abr_40_ii, abr_40_iii, abr_40_iv, abr_40_v, abr_40_i_iii, abr_40_iii_v, abr_40_v_i, abr_40_interaural_v,
        abr_30_i, abr_30_ii, abr_30_iii, abr_30_iv, abr_30_v, abr_30_i_iii, abr_30_iii_v, abr_30_v_i, abr_30_interaural_v,
        abr_20_i, abr_20_ii, abr_20_iii, abr_20_iv, abr_20_v, abr_20_i_iii, abr_20_iii_v, abr_20_v_i, abr_20_interaural_v,
        provisional_diagnosis_right, provisional_diagnosis_left
      ) VALUES (${placeholders})
      RETURNING *
    `;

    console.log('Saving hearing evaluation data');
    const result = await pool.query(query, values);

    res.json({
      message: 'Hearing evaluation data saved successfully',
      data: result.rows[0]
    });
  } catch (error) {
    // Log the full error for debugging (don't send raw error to clients in prod)
    console.error('Error saving hearing evaluation data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET route to retrieve hearing evaluation data by patient ID
router.get('/patient/:patientId', async (req, res) => {
  try {
    const { patientId } = req.params;
    const result = await pool.query(
      'SELECT * FROM hearing_evaluation_data WHERE patient_id = $1 ORDER BY date DESC',
      [patientId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching hearing evaluation data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET route to retrieve all hearing evaluation data
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT hed.*, r.name, r.age, r.phone, r.ip_number, r.op_number
      FROM hearing_evaluation_data hed
      JOIN registrations r ON hed.patient_id = r.id
      ORDER BY hed.date DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching hearing evaluation data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;

// const express = require("express");
// const router = express.Router();
// const pool = require("../db");

// // ========================
// // Search by OP/IP number
// // ========================
// router.get("/search/:identifier", async (req, res) => {
//   try {
//     const { identifier } = req.params;
//     const result = await pool.query(
//       "SELECT * FROM registrations WHERE ip_number = $1 OR op_number = $1",
//       [identifier]
//     );

//     if (result.rows.length === 0) {
//       return res.status(404).json({ error: "Patient not found" });
//     }
//     res.json(result.rows[0]);
//   } catch (error) {
//     console.error("Error searching for patient:", error);
//     res.status(500).json({ error: "Internal server error" });
//   }
// });

// // ========================
// // Save (create or append) evaluation
// // ========================
// router.post("/", async (req, res) => {
//   try {
//     const {
//       patientId,
//       date,
//       patientName,
//       patientPhone,
//       patientIpNumber,
//       patientOpNumber,
//       patientAddress,
//       pureTone = {},
//       speech = {},
//       otoscopy = {},
//       tympanometry = {},
//       reflexometry = {},
//       reflexDecay = {},
//       oae = {},
//       abr = [], // can be one or more ABR entries
//       provisionalDiagnosis = {},
//     } = req.body;

//     // Check if row already exists
//     const existing = await pool.query(
//       "SELECT id, abr FROM hearing_evaluation_data WHERE patient_id = $1 AND date = $2",
//       [patientId, date]
//     );

//     if (existing.rows.length === 0) {
//       // Insert new row (start abr array)
//       const result = await pool.query(
//         `INSERT INTO hearing_evaluation_data
//          (patient_id, date, patient_name, patient_phone, patient_ip_number, patient_op_number, patient_address,
//           pure_tone, speech, otoscopy, tympanometry, reflexometry, reflex_decay, oae, abr, provisional_diagnosis)
//          VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
//          RETURNING *`,
//         [
//           patientId,
//           date,
//           patientName,
//           patientPhone,
//           patientIpNumber,
//           patientOpNumber,
//           patientAddress,
//           pureTone,
//           speech,
//           otoscopy,
//           tympanometry,
//           reflexometry,
//           reflexDecay,
//           oae,
//           JSON.stringify(Array.isArray(abr) ? abr : [abr]),
//           provisionalDiagnosis,
//         ]
//       );
//       return res.json({
//         message: "Hearing evaluation saved successfully",
//         data: result.rows[0],
//       });
//     } else {
//       // Append ABR to existing row
//       const existingAbr = existing.rows[0].abr || [];
//       const updatedAbr = [...existingAbr, ...(Array.isArray(abr) ? abr : [abr])];

//       const result = await pool.query(
//         `UPDATE hearing_evaluation_data
//          SET patient_name=$3, patient_phone=$4, patient_ip_number=$5, patient_op_number=$6, patient_address=$7,
//              pure_tone=$8, speech=$9, otoscopy=$10, tympanometry=$11,
//              reflexometry=$12, reflex_decay=$13, oae=$14, abr=$15, provisional_diagnosis=$16
//          WHERE patient_id=$1 AND date=$2
//          RETURNING *`,
//         [
//           patientId,
//           date,
//           patientName,
//           patientPhone,
//           patientIpNumber,
//           patientOpNumber,
//           patientAddress,
//           pureTone,
//           speech,
//           otoscopy,
//           tympanometry,
//           reflexometry,
//           reflexDecay,
//           oae,
//           JSON.stringify(updatedAbr),
//           provisionalDiagnosis,
//         ]
//       );
//       return res.json({
//         message: "Hearing evaluation updated successfully (ABR appended)",
//         data: result.rows[0],
//       });
//     }
//   } catch (error) {
//     console.error("Error saving hearing evaluation data:", error);
//     res.status(500).json({ error: "Internal server error" });
//   }
// });

// // ========================
// // Get all evaluations for a patient
// // ========================
// router.get("/patient/:patientId", async (req, res) => {
//   try {
//     const { patientId } = req.params;
//     const result = await pool.query(
//       "SELECT * FROM hearing_evaluation_data WHERE patient_id = $1 ORDER BY date DESC",
//       [patientId]
//     );
//     res.json(result.rows);
//   } catch (error) {
//     console.error("Error fetching hearing evaluation data:", error);
//     res.status(500).json({ error: "Internal server error" });
//   }
// });

// // ========================
// // Get all evaluations (with patient info)
// // ========================
// router.get("/", async (req, res) => {
//   try {
//     const result = await pool.query(`
//       SELECT hed.*, r.name, r.age, r.phone, r.ip_number, r.op_number
//       FROM hearing_evaluation_data hed
//       JOIN registrations r ON hed.patient_id = r.id
//       ORDER BY hed.date DESC
//     `);
//     res.json(result.rows);
//   } catch (error) {
//     console.error("Error fetching hearing evaluation data:", error);
//     res.status(500).json({ error: "Internal server error" });
//   }
// });

// module.exports = router;
