const express = require('express');
const router = express.Router();
const pool = require('../db');

// POST - Save hearing wellness evaluation
router.post('/', async (req, res) => {
  const client = await pool.connect();
  try {
    const {
      dateOfAssessment,
      formData,
      recommendations
    } = req.body;

    // Convert empty date strings to null
    const formattedDate = dateOfAssessment === '' ? null : dateOfAssessment;

    const query = `
      INSERT INTO hearing_wellness_clinic (
        date_of_assessment,
        name, age, gender, phone, op_number, occupation, education, 
        marital_status, address, area, socialization, socio_economic_status,
        systemic_illnesses, under_medication,
        self_reported_hearing_difficulties, hearing_loss, difficulty_perceiving_speech,
        tinnitus, tinnitus_location, vertigo, vertigo_type, noise_exposure,
        hearing_aid_usage, usage_pattern, usage_hours, hearing_aid_duration,
        hcaq_result, hcaq_score,
        scap_result, scap_score,
        mmse_result, mmse_score,
        moca_visospatial, moca_naming, moca_memory, moca_attention, 
        moca_language, moca_abstraction, moca_delayed_recall, moca_orientation,
        moca_total, moca_interpretation,
        right_ear_250hz, right_ear_500hz, right_ear_1khz, right_ear_2khz, right_ear_4khz,
        left_ear_250hz, left_ear_500hz, left_ear_1khz, left_ear_2khz, left_ear_4khz,
        recommendations_audiological, recommendations_psychological, 
        recommendations_medical, recommendations_hat, recommendations_speech_evaluation
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, $37, $38, $39, $40, $41, $42, $43, $44, $45, $46, $47, $48, $49, $50, $51, $52, $53, $54, $55, $56, $57, $58)
      RETURNING *;
    `;

    const values = [
      // General Information (1)
      formattedDate,
      
      // Demographic Information (12)
      formData.name, formData.age, formData.gender, formData.phone, formData.opNumber,
      formData.occupation, formData.education, formData.maritalStatus, formData.address,
      formData.area, formData.socialization, formData.socioEconomicStatus,
      
      // Systemic Illness (2)
      formData.systemicIllnesses, formData.underMedication,
      
      // Self Report (8)
      formData.selfReportedHearingDifficulties, formData.hearingLoss, 
      formData.difficultyPerceiving, formData.tinnitus, formData.tinnitusLocation,
      formData.vertigo, formData.vertigoType, formData.noiseExposure,
      
      // Hearing Aid (4)
      formData.hearingAidUsage, formData.usagePattern, formData.usageHours, 
      formData.duration,
      
      // Questionnaires - HCAQ (2)
      formData.questionnaires.hcaq.result, formData.questionnaires.hcaq.score,
      
      // Questionnaires - SCAP (2)
      formData.questionnaires.scap.result, formData.questionnaires.scap.score,
      
      // Questionnaires - MMSE (2)
      formData.questionnaires.mmse.result, formData.questionnaires.mmse.score,
      
      // Questionnaires - MOCA (10)
      formData.questionnaires.moca.visospatial, formData.questionnaires.moca.naming,
      formData.questionnaires.moca.memory, formData.questionnaires.moca.attention,
      formData.questionnaires.moca.language, formData.questionnaires.moca.abstraction,
      formData.questionnaires.moca.delayedRecall, formData.questionnaires.moca.orientation,
      formData.questionnaires.moca.total, formData.questionnaires.moca.interpretation,
      
      // Hearing Evaluation - Right Ear (5)
      formData.hearingEvaluation.rightEar['250Hz'] || '',
      formData.hearingEvaluation.rightEar['500Hz'] || '',
      formData.hearingEvaluation.rightEar['1kHz'] || '',
      formData.hearingEvaluation.rightEar['2kHz'] || '',
      formData.hearingEvaluation.rightEar['4kHz'] || '',
      
      // Hearing Evaluation - Left Ear (5)
      formData.hearingEvaluation.leftEar['250Hz'] || '',
      formData.hearingEvaluation.leftEar['500Hz'] || '',
      formData.hearingEvaluation.leftEar['1kHz'] || '',
      formData.hearingEvaluation.leftEar['2kHz'] || '',
      formData.hearingEvaluation.leftEar['4kHz'] || '',
      
      // Recommendations (5)
      recommendations.audiological || false,
      recommendations.psychological || false,
      recommendations.medical || false,
      recommendations.HAT || false,
      recommendations.speech || false
    ];

    console.log('Number of values:', values.length); // Should be 58
    console.log('Number of placeholders in query:', query.split('$').length - 1); // Should be 58

    const result = await client.query(query, values);
    res.status(201).json({
      message: 'Hearing wellness evaluation saved successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error saving hearing wellness evaluation:', error);
    res.status(500).json({ 
      error: 'Failed to save hearing wellness evaluation',
      details: error.message 
    });
  } finally {
    client.release();
  }
});

// GET - Retrieve all hearing wellness evaluations
router.get('/', async (req, res) => {
  const client = await pool.connect();
  try {
    const query = `
      SELECT id, date_of_assessment, name, age, gender, phone, op_number, 
             created_at 
      FROM hearing_wellness_clinic 
      ORDER BY created_at DESC
    `;
    const result = await client.query(query);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching hearing wellness evaluations:', error);
    res.status(500).json({ error: 'Failed to fetch hearing wellness evaluations' });
  } finally {
    client.release();
  }
});

// GET - Retrieve specific hearing wellness evaluation by ID
router.get('/:id', async (req, res) => {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    const query = 'SELECT * FROM hearing_wellness_clinic WHERE id = $1';
    const result = await client.query(query, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Hearing wellness evaluation not found' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching hearing wellness evaluation:', error);
    res.status(500).json({ error: 'Failed to fetch hearing wellness evaluation' });
  } finally {
    client.release();
  }
});

module.exports = router;