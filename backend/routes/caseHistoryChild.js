// const express = require('express');
// const router = express.Router();
// const pool = require('../db');

// router.post('/', async (req, res) => {
//   try {
//     const {
//       // Patient information
//       patientName,
//       patientPhone,
//       patientIp_Number,
//       patientOp_Number,
//       patientAddress,
//       referredBy,
      
//       // Case history fields
//       date,
//       presentComplaint,
//       earSymptoms,
//       prenatalHistory,
//       perinatalHistory,
//       postnatalHistory,
//       familyHistory,
//       developmentalHistory,
//       hearingLossPresence,
//       previousInvestigations,
//       audiologicalRehab
//     } = req.body;

//     const query = `
//       INSERT INTO child_case_history (
//         patient_name, patient_phone, patient_ip_number, patient_op_number,
//         patient_address, referred_by, date_of_assessment, present_complaint,
//         ear_symptoms, prenatal_history, perinatal_history, postnatal_history,
//         family_history, developmental_history, hearing_loss_presence,
//         previous_investigations, audiological_rehab
//       ) VALUES (
//         $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 
//         $11, $12, $13, $14, $15, $16, $17
//       )
//       RETURNING *;
//     `;

//     const values = [
//       patientName,
//       patientPhone,
//       patientIp_Number,
//       patientOp_Number,
//       patientAddress,
//       referredBy,
//       date,
//       presentComplaint,
//       JSON.stringify(earSymptoms),
//       JSON.stringify(prenatalHistory),
//       JSON.stringify(perinatalHistory),
//       JSON.stringify(postnatalHistory),
//       JSON.stringify(familyHistory),
//       JSON.stringify(developmentalHistory),
//       JSON.stringify(hearingLossPresence),
//       JSON.stringify(previousInvestigations),
//       JSON.stringify(audiologicalRehab)
//     ];

//     const result = await pool.query(query, values);
//     res.json(result.rows[0]);
//   } catch (error) {
//     console.error('Error saving child case history:', error);
//     res.status(500).json({ error: 'Internal server error' });
//   }
// });

// // Delete child case history
// router.delete('/:id', async (req, res) => {
//   try {
//     const { id } = req.params;
//     const result = await pool.query('DELETE FROM child_case_history WHERE id = $1 RETURNING *', [id]);
    
//     if (result.rows.length === 0) {
//       return res.status(404).json({ error: 'Case history not found' });
//     }
    
//     res.json({ message: 'Case history deleted successfully' });
//   } catch (error) {
//     console.error('Error deleting child case history:', error);
//     res.status(500).json({ error: 'Internal server error' });
//   }
// });

// module.exports = router;



const express = require('express');
const router = express.Router();
const pool = require('../db');

// POST endpoint to save child case history
router.post('/', async (req, res) => {
  try {
    console.log('Request body:', JSON.stringify(req.body, null, 2)); // Debug log
    
    const {
      // Patient information
      patientName,
      patientPhone,
      patientIpNumber,
      patientOpNumber,
      patientAddress,
      referredBy,
      
      // Case history fields
      date,
      presentComplaint,
      
      // Ear Symptoms
      reducedHearingRight,
      reducedHearingRightDuration,
      reducedHearingLeft,
      reducedHearingLeftDuration,
      
      earDischargeRight,
      earDischargeRightDuration,
      earDischargeLeft,
      earDischargeLeftDuration,
      
      earPainRight,
      earPainRightDuration,
      earPainLeft,
      earPainLeftDuration,
      
      blockingSensationRight,
      blockingSensationRightDuration,
      blockingSensationLeft,
      blockingSensationLeftDuration,
      
      fullnessRight,
      fullnessRightDuration,
      fullnessLeft,
      fullnessLeftDuration,
      
      tinnitusRight,
      tinnitusRightDuration,
      tinnitusLeft,
      tinnitusLeftDuration,
      
      vertigo,
      vertigoDuration,
      
      // Prenatal History
      prenatalComplications,
      prenatalConsanguinity,
      prenatalRhFactor,
      prenatalMiscarriage,
      prenatalPregnancyLength,
      
      // Perinatal History
      perinatalDeliveryType,
      perinatalComplications,
      
      // Postnatal History
      postnatalBirthWeight,
      postnatalComplications,
      
      // Family History
      familySiblings,
      familyOtherMembers,
      
      // Developmental History
      developmentalMotor,
      developmentalSpeech,
      developmentalBehavior,
      developmentalSchoolProgress,
      
      // Hearing Loss Presence
      hearingLossFirstDetected,
      hearingLossOnsetAndProgress,
      
      // Previous Investigations
      previousInvestigationsEnt,
      previousInvestigationsAudiological,
      
      // Audiological Rehabilitation
      audiologicalRehabUsingHearingAid,
      audiologicalRehabRightDevice,
      audiologicalRehabLeftDevice,
      audiologicalRehabRightUsageDuration,
      audiologicalRehabLeftUsageDuration,
      audiologicalRehabBenefit,
      audiologicalRehabOtherComments
    } = req.body;

    const query = `
      INSERT INTO child_case_history (
        patient_name, patient_phone, patient_ip_number, patient_op_number,
        patient_address, referred_by, date_of_assessment, present_complaint,
        reduced_hearing_right, reduced_hearing_right_duration, 
        reduced_hearing_left, reduced_hearing_left_duration,
        ear_discharge_right, ear_discharge_right_duration, 
        ear_discharge_left, ear_discharge_left_duration,
        ear_pain_right, ear_pain_right_duration, 
        ear_pain_left, ear_pain_left_duration,
        blocking_sensation_right, blocking_sensation_right_duration, 
        blocking_sensation_left, blocking_sensation_left_duration,
        fullness_right, fullness_right_duration, 
        fullness_left, fullness_left_duration,
        tinnitus_right, tinnitus_right_duration, 
        tinnitus_left, tinnitus_left_duration,
        vertigo, vertigo_duration,
        prenatal_complications, prenatal_consanguinity, prenatal_rh_factor, 
        prenatal_miscarriage, prenatal_pregnancy_length,
        perinatal_delivery_type, perinatal_complications,
        postnatal_birth_weight, postnatal_complications,
        family_siblings, family_other_members,
        developmental_motor, developmental_speech, developmental_behavior, developmental_school_progress,
        hearing_loss_first_detected, hearing_loss_onset_and_progress,
        previous_investigations_ent, previous_investigations_audiological,
        audiological_rehab_using_hearing_aid, audiological_rehab_right_device, audiological_rehab_left_device,
        audiological_rehab_right_usage_duration, audiological_rehab_left_usage_duration,
        audiological_rehab_benefit, audiological_rehab_other_comments
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20,
        $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, $37, $38, $39, $40,
        $41, $42, $43, $44, $45, $46, $47, $48, $49, $50, $51, $52, $53, $54, $55, $56, $57, $58, $59, $60
      )
      RETURNING *;
    `;

    const values = [
      // Patient information (8 values)
      patientName || '',
      patientPhone || '',
      patientIpNumber || '',
      patientOpNumber || '',
      patientAddress || '',
      referredBy || '',
      date || null,
      presentComplaint || '',
      
      // Ear Symptoms - Reduced Hearing (4 values)
      reducedHearingRight || 'no',
      reducedHearingRightDuration || '',
      reducedHearingLeft || 'no',
      reducedHearingLeftDuration || '',
      
      // Ear Symptoms - Ear Discharge (4 values)
      earDischargeRight || 'no',
      earDischargeRightDuration || '',
      earDischargeLeft || 'no',
      earDischargeLeftDuration || '',
      
      // Ear Symptoms - Ear Pain (4 values)
      earPainRight || 'no',
      earPainRightDuration || '',
      earPainLeft || 'no',
      earPainLeftDuration || '',
      
      // Ear Symptoms - Blocking Sensation (4 values)
      blockingSensationRight || 'no',
      blockingSensationRightDuration || '',
      blockingSensationLeft || 'no',
      blockingSensationLeftDuration || '',
      
      // Ear Symptoms - Fullness (4 values)
      fullnessRight || 'no',
      fullnessRightDuration || '',
      fullnessLeft || 'no',
      fullnessLeftDuration || '',
      
      // Ear Symptoms - Tinnitus (4 values)
      tinnitusRight || 'no',
      tinnitusRightDuration || '',
      tinnitusLeft || 'no',
      tinnitusLeftDuration || '',
      
      // Ear Symptoms - Vertigo (2 values)
      vertigo || 'no',
      vertigoDuration || '',
      
      // Prenatal History (5 values)
      prenatalComplications || '',
      prenatalConsanguinity || 'no',
      prenatalRhFactor || '',
      prenatalMiscarriage || '',
      prenatalPregnancyLength || '',
      
      // Perinatal History (2 values)
      perinatalDeliveryType || '',
      perinatalComplications || '',
      
      // Postnatal History (2 values)
      postnatalBirthWeight || '',
      postnatalComplications || '',
      
      // Family History (2 values)
      familySiblings || '',
      familyOtherMembers || '',
      
      // Developmental History (4 values)
      developmentalMotor || '',
      developmentalSpeech || '',
      developmentalBehavior || '',
      developmentalSchoolProgress || '',
      
      // Hearing Loss Presence (2 values)
      hearingLossFirstDetected || '',
      hearingLossOnsetAndProgress || '',
      
      // Previous Investigations (2 values)
      previousInvestigationsEnt || '',
      previousInvestigationsAudiological || '',
      
      // Audiological Rehabilitation (7 values)
      audiologicalRehabUsingHearingAid || 'no',
      audiologicalRehabRightDevice || '',
      audiologicalRehabLeftDevice || '',
      audiologicalRehabRightUsageDuration || '',
      audiologicalRehabLeftUsageDuration || '',
      audiologicalRehabBenefit || '',
      audiologicalRehabOtherComments || ''
    ];



    const result = await pool.query(query, values);
    res.json({
      success: true,
      message: 'Child case history saved successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error saving child case history:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Internal server error',
      details: error.message 
    });
  }
});

// GET endpoint to retrieve child case histories
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT id, patient_name, patient_phone, patient_ip_number, patient_op_number, date_of_assessment
      FROM child_case_history 
      ORDER BY created_at DESC
    `);
    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error fetching child case histories:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Internal server error' 
    });
  }
});

// GET endpoint to retrieve a specific child case history by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM child_case_history WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ 
        success: false, 
        error: 'Case history not found' 
      });
    }
    
    res.json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error fetching child case history:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Internal server error' 
    });
  }
});

module.exports = router;