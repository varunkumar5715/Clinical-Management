const express = require('express');
const router = express.Router();
const pool = require('../db');

// POST - Save newborn hearing screening data
router.post('/', async (req, res) => {
  const client = await pool.connect();
  try {
    const {
      formData
    } = req.body;

    // Convert empty date strings to null
    const formattedDateOfBirth = formData.dateOfBirth === '' ? null : formData.dateOfBirth;
    const formattedTestDate = formData.testDate === '' ? null : formData.testDate;

    const query = `
      INSERT INTO newborn_hearing_screening (
        date_of_birth, test_date, ip_op_internal, name, address, telephone, 
        region, age, age_in_days, gender,
        family_background_items, others_family,
        diabetes, specify_diabetes, bp, specify_bp, vomiting, specify_vomiting,
        elderly_pregnancy, abortion, specify_abortion, ototoxic_medication,
        radiation_exposure, rh_incompatibility, infections, specify_infections,
        habits_alcohol, habits_smoking, complications, specify_complications,
        full_term, premature, jaundice, jaundice_timing, treatment, delivery_type,
        prolonged_labour, birth_cry, delayed_cry_duration, nicu, nicu_days,
        apgar_immediate, apgar_5min, hypoxia, head_trauma, neonatal_jaundice,
        fetal_distress, birth_asphyxia, amniotic_aspiration, vegetative_skills,
        postnatal_infections, specify_postnatal_infections, other_findings,
        reflex_moro, reflex_rooting, reflex_sucking, reflex_tonic, reflex_babinski,
        reflex_palmar, reflex_plantar,
        oae_type, oae_trial, oae_right_result, oae_left_result,
        boa_trial, boa_responses, boa_results,
        aabr_trial, aabr_responses, aabr_results,
        recommendation_pediatrician, recommendation_psychologist, recommendation_ot,
        recommendation_pt, recommendation_ent, recommendation_hat, recommendation_earmold,
        recommendation_speech_therapy, recommendation_speech_evaluation,
        recommendation_audiological_evaluation,recommendation_follow_up
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33, $34, $35, $36, $37, $38, $39, $40, $41, $42, $43, $44, $45, $46, $47, $48, $49, $50, $51, $52, $53, $54, $55, $56, $57, $58, $59, $60, $61, $62, $63, $64, $65, $66, $67, $68, $69, $70, $71, $72, $73, $74, $75, $76, $77, $78, $79, $80, $81)
      RETURNING *;
    `;

    const values = [
      // Demographics (10)
      formattedDateOfBirth, formattedTestDate, formData.ipOpInternal, formData.name,
      formData.address, formData.telephone, formData.region, formData.age,
      formData.ageindays ? parseInt(formData.ageindays) : null, formData.gender,
      
      // Family Background (2)
      JSON.stringify(formData.familyBackgroundItems), formData.othersFamily,
      
      // Prenatal History (18)
      formData.diabetes, formData.specifyDiabetes, formData.bp, formData.specifyBp,
      formData.vomiting, formData.specifyVomiting, formData.elderlyPregnancy,
      formData.abortion, formData.specifyAbortion, formData.ototoxicMedication,
      formData.radiationExposure, formData.rhIncompatibility, formData.infections,
      formData.specifyInfections, formData.habits.alcohol, formData.habits.smoking,
      formData.complications, formData.specifyComplications,
      
      // Perinatal History (25)
      formData.fullTerm, formData.premature, formData.jaundice, formData.jaundiceTiming,
      formData.treatment, formData.deliveryType, formData.prolongedLabour,
      formData.birthCry, formData.delayedCryDuration, formData.nicu, formData.nicuDays,
      formData.apgarImmediate, formData.apgar5min, formData.hypoxia, formData.headTrauma,
      formData.neonatalJaundice, formData.fetalDistress, formData.birthAsphyxia,
      formData.amnioticAspiration, formData.vegetativeSkills, formData.postnatalInfections,
      formData.specifyPostnatalInfections, formData.otherFindings,
      
      // Post Natal History & Reflexes (7)
      formData.reflexes.moro, formData.reflexes.rooting, formData.reflexes.sucking,
      formData.reflexes.tonic, formData.reflexes.babinski, formData.reflexes.palmar,
      formData.reflexes.plantar,
      
      // Tests - OAE (4)
      formData.oae.type, formData.oae.trial, formData.oae.rightResult, formData.oae.leftResult,
      
      // Tests - BOA (3)
      formData.boa.trial, JSON.stringify(formData.boa.responses), formData.boa.results,
      
      // Tests - AABR (3)
      formData.aabr.trial, JSON.stringify(formData.aabr.responses), formData.aabr.results,
      
      // Recommendation (10)
      formData.recommendation.pediatrician, formData.recommendation.psychologist,
      formData.recommendation.ot, formData.recommendation.pt, formData.recommendation.ent,
      formData.recommendation.hat, formData.recommendation.earmold,
      formData.recommendation.speechTherapy, formData.recommendation.speechEvaluation,
      formData.recommendation.audiologicalEvaluation,
      formData.recommendation.followUp
    ];

    console.log('Number of values:', values.length); // Should be 80
    console.log('Values being inserted:', values);

    const result = await client.query(query, values);
    res.status(201).json({
      message: 'Newborn hearing screening data saved successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error saving newborn hearing screening data:', error);
    res.status(500).json({ 
      error: 'Failed to save newborn hearing screening data',
      details: error.message 
    });
  } finally {
    client.release();
  }
});

// GET - Retrieve all newborn screening records
router.get('/', async (req, res) => {
  const client = await pool.connect();
  try {
    const query = `
      SELECT id, name, date_of_birth, test_date, ip_op_internal, gender, created_at 
      FROM newborn_hearing_screening 
      ORDER BY created_at DESC
    `;
    const result = await client.query(query);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching newborn screening records:', error);
    res.status(500).json({ error: 'Failed to fetch newborn screening records' });
  } finally {
    client.release();
  }
});

// GET - Retrieve specific newborn screening record by ID
router.get('/:id', async (req, res) => {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    const query = 'SELECT * FROM newborn_hearing_screening WHERE id = $1';
    const result = await client.query(query, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Newborn screening record not found' });
    }
    
    // Parse JSON data
    const record = result.rows[0];
    if (record.family_background_items) {
      record.family_background_items = JSON.parse(record.family_background_items);
    }
    if (record.boa_responses) {
      record.boa_responses = JSON.parse(record.boa_responses);
    }
    if (record.aabr_responses) {
      record.aabr_responses = JSON.parse(record.aabr_responses);
    }
    
    res.json(record);
  } catch (error) {
    console.error('Error fetching newborn screening record:', error);
    res.status(500).json({ error: 'Failed to fetch newborn screening record' });
  } finally {
    client.release();
  }
});

// GET - Search by IP/OP/Internal number
router.get('/search/:term', async (req, res) => {
  const client = await pool.connect();
  try {
    const { term } = req.params;
    const query = `
      SELECT id, name, date_of_birth, test_date, ip_op_internal, gender, created_at 
      FROM newborn_hearing_screening 
      WHERE ip_op_internal ILIKE $1 OR name ILIKE $1
      ORDER BY created_at DESC
    `;
    const result = await client.query(query, [`%${term}%`]);
    res.json(result.rows);
  } catch (error) {
    console.error('Error searching newborn screening records:', error);
    res.status(500).json({ error: 'Failed to search newborn screening records' });
  } finally {
    client.release();
  }
});

// PUT - Update newborn screening record
router.put('/:id', async (req, res) => {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    const { formData } = req.body;

    const formattedDateOfBirth = formData.dateOfBirth === '' ? null : formData.dateOfBirth;
    const formattedTestDate = formData.testDate === '' ? null : formData.testDate;

    const query = `
      UPDATE newborn_hearing_screening SET
        date_of_birth = $1, test_date = $2, ip_op_internal = $3, name = $4, address = $5,
        telephone = $6, region = $7, age = $8, age_in_days = $9, gender = $10,
        family_background_items = $11, others_family = $12,
        diabetes = $13, specify_diabetes = $14, bp = $15, specify_bp = $16,
        vomiting = $17, specify_vomiting = $18, elderly_pregnancy = $19,
        abortion = $20, specify_abortion = $21, ototoxic_medication = $22,
        radiation_exposure = $23, rh_incompatibility = $24, infections = $25,
        specify_infections = $26, habits_alcohol = $27, habits_smoking = $28,
        complications = $29, specify_complications = $30,
        full_term = $31, premature = $32, jaundice = $33, jaundice_timing = $34,
        treatment = $35, delivery_type = $36, prolonged_labour = $37,
        birth_cry = $38, delayed_cry_duration = $39, nicu = $40, nicu_days = $41,
        apgar_immediate = $42, apgar_5min = $43, hypoxia = $44, head_trauma = $45,
        neonatal_jaundice = $46, fetal_distress = $47, birth_asphyxia = $48,
        amniotic_aspiration = $49, vegetative_skills = $50,
        postnatal_infections = $51, specify_postnatal_infections = $52,
        other_findings = $53,
        reflex_moro = $54, reflex_rooting = $55, reflex_sucking = $56,
        reflex_tonic = $57, reflex_babinski = $58, reflex_palmar = $59,
        reflex_plantar = $60,
        oae_type = $61, oae_trial = $62, oae_right_result = $63, oae_left_result = $64,
        boa_trial = $65, boa_responses = $66, boa_results = $67,
        aabr_trial = $68, aabr_responses = $69, aabr_results = $70,
        recommendation_pediatrician = $71, recommendation_psychologist = $72,
        recommendation_ot = $73, recommendation_pt = $74, recommendation_ent = $75,
        recommendation_hat = $76, recommendation_earmold = $77,
        recommendation_speech_therapy = $78, recommendation_speech_evaluation = $79,
        recommendation_audiological_evaluation = $80,
        recommendation_follow_up = $81,

        updated_at = CURRENT_TIMESTAMP
      WHERE id = $82
      RETURNING *;
    `;

    const values = [
      formattedDateOfBirth, formattedTestDate, formData.ipOpInternal, formData.name,
      formData.address, formData.telephone, formData.region, formData.age,
      formData.ageindays ? parseInt(formData.ageindays) : null, formData.gender,
      JSON.stringify(formData.familyBackgroundItems), formData.othersFamily,
      formData.diabetes, formData.specifyDiabetes, formData.bp, formData.specifyBp,
      formData.vomiting, formData.specifyVomiting, formData.elderlyPregnancy,
      formData.abortion, formData.specifyAbortion, formData.ototoxicMedication,
      formData.radiationExposure, formData.rhIncompatibility, formData.infections,
      formData.specifyInfections, formData.habits.alcohol, formData.habits.smoking,
      formData.complications, formData.specifyComplications,
      formData.fullTerm, formData.premature, formData.jaundice, formData.jaundiceTiming,
      formData.treatment, formData.deliveryType, formData.prolongedLabour,
      formData.birthCry, formData.delayedCryDuration, formData.nicu, formData.nicuDays,
      formData.apgarImmediate, formData.apgar5min, formData.hypoxia, formData.headTrauma,
      formData.neonatalJaundice, formData.fetalDistress, formData.birthAsphyxia,
      formData.amnioticAspiration, formData.vegetativeSkills, formData.postnatalInfections,
      formData.specifyPostnatalInfections, formData.otherFindings,
      formData.reflexes.moro, formData.reflexes.rooting, formData.reflexes.sucking,
      formData.reflexes.tonic, formData.reflexes.babinski, formData.reflexes.palmar,
      formData.reflexes.plantar,
      formData.oae.type, formData.oae.trial, formData.oae.rightResult, formData.oae.leftResult,
      formData.boa.trial, JSON.stringify(formData.boa.responses), formData.boa.results,
      formData.aabr.trial, JSON.stringify(formData.aabr.responses), formData.aabr.results,
      formData.recommendation.pediatrician, formData.recommendation.psychologist,
      formData.recommendation.ot, formData.recommendation.pt, formData.recommendation.ent,
      formData.recommendation.hat, formData.recommendation.earmold,
      formData.recommendation.speechTherapy, formData.recommendation.speechEvaluation,
      formData.recommendation.audiologicalEvaluation,
      formData.recommendation.followUp,
      id
    ];

    const result = await client.query(query, values);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Newborn screening record not found' });
    }

    // Parse JSON data
    const record = result.rows[0];
    if (record.family_background_items) {
      record.family_background_items = JSON.parse(record.family_background_items);
    }
    if (record.boa_responses) {
      record.boa_responses = JSON.parse(record.boa_responses);
    }
    if (record.aabr_responses) {
      record.aabr_responses = JSON.parse(record.aabr_responses);
    }

    res.json({
      message: 'Newborn screening record updated successfully',
      data: record
    });
  } catch (error) {
    console.error('Error updating newborn screening record:', error);
    res.status(500).json({ error: 'Failed to update newborn screening record' });
  } finally {
    client.release();
  }
});

module.exports = router;