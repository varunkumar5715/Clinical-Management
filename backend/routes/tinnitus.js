const express = require('express');
const router = express.Router();
const pool = require('../db');

// POST route to save tinnitus data
router.post('/', async (req, res) => {
  try {
    const {
      patientId,
      date,
      history,
      causes,
      hearingLoss,
      amplification,
      tinnitusTests,
      testActivation,
      tfiScores,
      tfiTotalScore,
      recommendations
    } = req.body;

    const query = `
      INSERT INTO tinnitus_data (
        patient_id, date,
        nature_of_tinnitus, tone_type, episode, tinnitus_type, time_of_tinnitus, duration, description,
        otological_cause, otological_other, neurological_cause, neurological_other, 
        medical_cause, medical_other, psychological_cause, psychological_other, 
        other_cause, other_details,
        hearing_loss_present, hearing_loss_ear, hearing_loss_type, hearing_loss_degree, 
        hearing_loss_configuration, hearing_loss_duration,
        right_style, right_duration, right_options, right_microphone, right_compression, right_earmould, right_fitting,
        left_style, left_duration, left_options, left_microphone, left_compression, left_earmould, left_fitting,
        pitch_right, pitch_left, loudness_right, loudness_left, residual_right, residual_left,
        ldl_right, ldl_left, thi_score, 
        tfi_intrusive, tfi_sense_of_control, tfi_cognitive, tfi_sleep, tfi_auditory, 
        tfi_relaxation, tfi_quality_of_life, tfi_emotional, tfi_total_score,
        stress_score, anxiety_score, sleep_score,
        pitch_test, loudness_test, residual_inhibition_test, ldl_test, thi_test, tfi_test, 
        stress_test, anxiety_test, sleep_test,
        ent_referral, sound_therapy, psychology_counseling, neurology_consultation, 
        psychiatric_evaluation, yoga_meditation
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, 
        $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, 
        $37, $38, $39, $40, $41, $42, $43, $44, $45, $46, $47, $48, $49, $50, $51, $52, $53, 
        $54, $55, $56, $57, $58, $59, $60, $61, $62, $63, $64, $65, $66, $67, $68, $69, $70, 
        $71, $72, $73, $74, $75
      )
      RETURNING *
    `;

    const values = [
      patientId,
      date,
      history.nature,
      history.toneType,
      history.episode,
      history.tinnitusType,
      history.time,
      history.duration,
      history.description,
      causes.otological,
      causes.otologicalOther,
      causes.neurological,
      causes.neurologicalOther,
      causes.medical,
      causes.medicalOther,
      causes.psychological,
      causes.psychologicalOther,
      causes.other,
      causes.otherDetails,
      hearingLoss.present,
      hearingLoss.ear, 
      hearingLoss.type,
      hearingLoss.degree,
      hearingLoss.configuration,
      hearingLoss.duration,
      amplification.right.style,
      amplification.right.duration,
      amplification.right.options,
      amplification.right.microphone,
      amplification.right.compression,
      amplification.right.earmould,
      amplification.right.fitting,
      amplification.left.style,
      amplification.left.duration,
      amplification.left.options,
      amplification.left.microphone,
      amplification.left.compression,
      amplification.left.earmould,
      amplification.left.fitting,
      tinnitusTests.pitch.right,
      tinnitusTests.pitch.left,
      tinnitusTests.loudness.right,
      tinnitusTests.loudness.left,
      tinnitusTests.residual.right,
      tinnitusTests.residual.left,
      tinnitusTests.ldl.right,
      tinnitusTests.ldl.left,
      tinnitusTests.thiScore,
      tfiScores.intrusive,
      tfiScores.senseOfControl,
      tfiScores.cognitive,
      tfiScores.sleep,
      tfiScores.auditory,
      tfiScores.relaxation,
      tfiScores.qualityOfLife,
      tfiScores.emotional,
      tfiTotalScore,
      tinnitusTests.stressScore,
      tinnitusTests.anxietyScore,
      tinnitusTests.sleepScore,
      testActivation.pitch,
      testActivation.loudness,
      testActivation.residualInhibition,
      testActivation.ldl,
      testActivation.thi,
      testActivation.tfi,
      testActivation.stressScale,
      testActivation.anxietyScale,
      testActivation.sleepScale,
      recommendations.ent,
      recommendations.soundTherapy,
      recommendations.psychology,
      recommendations.neurology,
      recommendations.psychiatric,
      recommendations.yoga
    ];

    console.log('Number of values:', values.length);
    console.log('Values:', values);

    const result = await pool.query(query, values);
    res.json({
      message: 'Tinnitus data saved successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error saving tinnitus data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET route to search for patients by OP number
router.get('/search', async (req, res) => {
  try {
    const { opNumber } = req.query;
    
    if (!opNumber) {
      return res.status(400).json({ error: 'OP number is required' });
    }
    
    const result = await pool.query(
      'SELECT * FROM registrations WHERE op_number = $1 OR ip_number = $1',
      [opNumber]
    );
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error searching for patient:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET route to retrieve tinnitus data by patient ID
router.get('/patient/:patientId', async (req, res) => {
  try {
    const { patientId } = req.params;
    const result = await pool.query(
      'SELECT * FROM tinnitus_data WHERE patient_id = $1 ORDER BY created_at DESC',
      [patientId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Tinnitus data not found' });
    }
    
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching tinnitus data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET route to retrieve all tinnitus data
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT td.*, r.name, r.age, r.phone, r.op_number
      FROM tinnitus_data td
      JOIN registrations r ON td.patient_id = r.id
      ORDER BY td.created_at DESC
    `);
    res.json(result.rows); 
  } catch (error) {
    console.error('Error fetching tinnitus data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;