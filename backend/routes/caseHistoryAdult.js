const express = require('express');
const router = express.Router();
const pool = require('../db');

router.post('/', async (req, res) => {
  try {
    const {
      // Patient information
      patientName,
      patientPhone,
      patientIp_Number,
      patientNumber,

      // Case history fields
      date,
      presentComplaint,
      hearingLossEar,
      hearingLossDurationRight,
      hearingLossDurationLeft,
      hearingLossOnsetRight,
      hearingLossOnsetLeft,
      hearingLossNatureRight,
      hearingLossNatureLeft,
      earPainSide,
      earPainRight,
      earPainLeft,
      blockingSide,
      blockingRight,
      blockingLeft,
      itchingSide,
      itchingRight,
      itchingLeft,
      dischargeSide,
      dischargeRight,
      dischargeLeft,
      fullnessSide,
      fullnessRight,
      fullnessLeft,
      tinnitusEar,
      tinnitusNature,
      tinnitusDurationRight,
      tinnitusDurationLeft,
      tinnitusIrritation,
      hyperacusis,
      hyperacusisDurationRight,
      hyperacusisDurationLeft,
      noiseExposure,
      noiseType,
      noiseDuration,
      vertigo,
      vertigoType,
      vertigoDuration,
      vertigoEpisode2,
      headInjury,
      headInjuryDates,
      headInjuryType,
      headInjuryConsciousness,
      headInjuryVomiting,
      headInjuryHearing,
      systemicIllnesses,
      entFindings,
      earSurgery,
      surgeryDate,
      surgeryEar,
      surgeryDetails,
      audiologicalFindings,
      hearingAidUsage,
      rightDuration,
      leftDuration,
      rightDeviceType,
      leftDeviceType,
      rightDeviceDetails,
      leftDeviceDetails,
      rightConsistencyOfUse,
      leftConsistencyOfUse,
      rightPerceivedBenefit,
      leftPerceivedBenefit,
      audiologicalRehab
    } = req.body;

    const query = `
      INSERT INTO case_history_adult (
        patient_name, patient_phone, patient_ip_number, patient_number,
        date, present_complaint, hearing_loss_ear, hearing_loss_duration_right, hearing_loss_duration_left,
        hearing_loss_onset_right, hearing_loss_onset_left, hearing_loss_nature_right, hearing_loss_nature_left,
        ear_pain_side, ear_pain_right, ear_pain_left, blocking_side, blocking_right, blocking_left,
        itching_side, itching_right, itching_left, discharge_side, discharge_right, discharge_left,
        fullness_side, fullness_right, fullness_left, tinnitus_ear, tinnitus_nature, tinnitus_duration_right,
        tinnitus_duration_left, tinnitus_irritation, hyperacusis, hyperacusis_duration_right, hyperacusis_duration_left,
        noise_exposure, noise_type, noise_duration, vertigo, vertigo_type, vertigo_duration, vertigo_episode_2,
        head_injury, head_injury_dates, head_injury_type, head_injury_consciousness, head_injury_vomiting, head_injury_hearing,
        systemic_illnesses, ent_findings, ear_surgery, surgery_date, surgery_ear, surgery_details,
        audiological_findings, hearing_aid_usage, right_duration, left_duration, right_device_type, left_device_type,
        right_device_details, left_device_details, right_consistency_of_use, left_consistency_of_use,
        right_perceived_benefit, left_perceived_benefit, audiological_rehab
      ) VALUES (
        $1,$2,$3,$4,   -- 4
        $5,$6,$7,$8,$9,$10,   -- 10
        $11,$12,$13,$14,$15,$16,$17,$18,$19,$20,  -- 20
        $21,$22,$23,$24,$25,$26,$27,$28,$29,$30,  -- 30
        $31,$32,$33,$34,$35,$36,$37,$38,$39,$40,  -- 40
        $41,$42,$43,$44,$45,$46,$47,$48,$49,$50,  -- 50
        $51,$52,$53,$54,$55,$56,$57,$58,$59,$60,  -- 60
        $61,$62,$63,$64,$65,$66,$67,$68           -- 68
      )
      RETURNING *;
    `;

    const values = [
      patientName, patientPhone, patientIp_Number, patientNumber,
      date, presentComplaint, hearingLossEar, hearingLossDurationRight, hearingLossDurationLeft,
      hearingLossOnsetRight, hearingLossOnsetLeft, hearingLossNatureRight, hearingLossNatureLeft,
      earPainSide, earPainRight, earPainLeft, blockingSide, blockingRight, blockingLeft,
      itchingSide, itchingRight, itchingLeft, dischargeSide, dischargeRight, dischargeLeft,
      fullnessSide, fullnessRight, fullnessLeft, tinnitusEar, tinnitusNature, tinnitusDurationRight,
      tinnitusDurationLeft, tinnitusIrritation, hyperacusis, hyperacusisDurationRight, hyperacusisDurationLeft,
      noiseExposure, noiseType, noiseDuration, vertigo, vertigoType, vertigoDuration, vertigoEpisode2,
      headInjury, headInjuryDates, headInjuryType, headInjuryConsciousness, headInjuryVomiting, headInjuryHearing,
      JSON.stringify(systemicIllnesses), entFindings, earSurgery, surgeryDate, surgeryEar, surgeryDetails,
      audiologicalFindings, hearingAidUsage, rightDuration, leftDuration, rightDeviceType, leftDeviceType,
      rightDeviceDetails, leftDeviceDetails, rightConsistencyOfUse, leftConsistencyOfUse,
      rightPerceivedBenefit, leftPerceivedBenefit, audiologicalRehab
    ];

    const result = await pool.query(query, values);
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error saving adult case history:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM case_history_adult ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching adult case histories:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
