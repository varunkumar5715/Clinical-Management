const express = require('express');
const router = express.Router();
const pool = require('../db');

// POST route to save prenatal history data
router.post('/', async (req, res) => {
  try {
    const {
      opNumber,
      date,
      husbandName,
      husbandAge,
      husbandEducation,
      husbandOccupation,
      clientName,
      clientAge,
      clientEducation,
      clientOccupation,
      address,
      phoneNo,
      consanguinity,
      relationship,
      socioEconomicStatus,
      familyNature,
      location,
      birthAt,
      childAge,
      childSex,
      siblings,
      term,
      pretermReason,
      siblingDisorders,
      speechProblems,
      speechProblemsSpecify,
      hearingImpairment,
      hearingImpairmentSpecify,
      mentalRetardation,
      mentalRetardationSpecify,
      neurologicalDisorders,
      neurologicalDisordersSpecify,
      congenitalDefects,
      congenitalDefectsSpecify,
      physicalDefects,
      physicalDefectsSpecify,
      siblingHistory,
      others,
      diabetesHistory,
      abnormalBpHistory,
      excessiveVomiting,
      pregnancyAge,
      abortions,
      ototoxicMedication,
      radiationExposure,
      radiationExposureTimes,
      rhIncompatibility,
      infection,
      infectionOthers,
      alcoholSmoking,
      otherComplications,
      otherRelevantFindings,
      fetalMovementsPerDay,
      soundExposureMovements,
      counsellingDone,
      counsellingDetails
    } = req.body;

    // Check if a record with this OP number already exists
    const existingRecord = await pool.query(
      'SELECT * FROM prenatal_history WHERE op_number = $1',
      [opNumber]
    );

    if (existingRecord.rows.length > 0) {
      // Update existing record
      const query = `
        UPDATE prenatal_history SET
          date = $1, husband_name = $2, husband_age = $3, husband_education = $4, husband_occupation = $5,
          client_name = $6, client_age = $7, client_education = $8, client_occupation = $9, address = $10,
          phone_no = $11, consanguinity = $12, relationship = $13, socio_economic_status = $14, family_nature = $15,
          location = $16, birth_at = $17, child_age = $18, child_sex = $19, siblings = $20, term = $21,
          preterm_reason = $22, sibling_disorders = $23, speech_problems = $24, speech_problems_specify = $25,
          hearing_impairment = $26, hearing_impairment_specify = $27, mental_retardation = $28, mental_retardation_specify = $29,
          neurological_disorders = $30, neurological_disorders_specify = $31, congenital_defects = $32, congenital_defects_specify = $33,
          physical_defects = $34, physical_defects_specify = $35, sibling_history = $36, others = $37,
          diabetes_history = $38, abnormal_bp_history = $39, excessive_vomiting = $40, pregnancy_age = $41,
          abortions = $42, ototoxic_medication = $43, radiation_exposure = $44, radiation_exposure_times = $45,
          rh_incompatibility = $46, infection = $47, infection_others = $48, alcohol_smoking = $49,
          other_complications = $50, other_relevant_findings = $51, fetal_movements_per_day = $52,
          sound_exposure_movements = $53, counselling_done = $54, counselling_details = $55,
          updated_at = CURRENT_TIMESTAMP
        WHERE op_number = $56
        RETURNING *
      `;

      const values = [
        date, husbandName, husbandAge, husbandEducation, husbandOccupation,
        clientName, clientAge, clientEducation, clientOccupation, address,
        phoneNo, consanguinity, relationship, socioEconomicStatus, familyNature,
        location, birthAt, childAge, childSex, siblings, term,
        pretermReason, siblingDisorders, speechProblems, speechProblemsSpecify,
        hearingImpairment, hearingImpairmentSpecify, mentalRetardation, mentalRetardationSpecify,
        neurologicalDisorders, neurologicalDisordersSpecify, congenitalDefects, congenitalDefectsSpecify,
        physicalDefects, physicalDefectsSpecify, siblingHistory, others,
        diabetesHistory, abnormalBpHistory, excessiveVomiting, pregnancyAge,
        abortions, ototoxicMedication, radiationExposure, radiationExposureTimes,
        rhIncompatibility, infection, infectionOthers, alcoholSmoking,
        otherComplications, otherRelevantFindings, fetalMovementsPerDay,
        soundExposureMovements, counsellingDone, counsellingDetails,
        opNumber
      ];

      const result = await pool.query(query, values);
      res.json({
        message: 'Prenatal history data updated successfully',
        data: result.rows[0]
      });
    } else {
      // Insert new record - FIXED: Now has exactly 56 placeholders for 56 columns
      const query = `
        INSERT INTO prenatal_history (
          op_number, date, husband_name, husband_age, husband_education, husband_occupation,
          client_name, client_age, client_education, client_occupation, address, phone_no,
          consanguinity, relationship, socio_economic_status, family_nature, location,
          birth_at, child_age, child_sex, siblings, term, preterm_reason, sibling_disorders,
          speech_problems, speech_problems_specify, hearing_impairment, hearing_impairment_specify,
          mental_retardation, mental_retardation_specify, neurological_disorders, neurological_disorders_specify,
          congenital_defects, congenital_defects_specify, physical_defects, physical_defects_specify,
          sibling_history, others, diabetes_history, abnormal_bp_history, excessive_vomiting,
          pregnancy_age, abortions, ototoxic_medication, radiation_exposure, radiation_exposure_times,
          rh_incompatibility, infection, infection_others, alcohol_smoking, other_complications,
          other_relevant_findings, fetal_movements_per_day, sound_exposure_movements,
          counselling_done, counselling_details
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17,
          $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32,
          $33, $34, $35, $36, $37, $38, $39, $40, $41, $42, $43, $44, $45, $46, $47,
          $48, $49, $50, $51, $52, $53, $54, $55, $56
        ) RETURNING *
      `;

      const values = [
        opNumber, date, husbandName, husbandAge, husbandEducation, husbandOccupation,
        clientName, clientAge, clientEducation, clientOccupation, address, phoneNo,
        consanguinity, relationship, socioEconomicStatus, familyNature, location,
        birthAt, childAge, childSex, siblings, term, pretermReason, siblingDisorders,
        speechProblems, speechProblemsSpecify, hearingImpairment, hearingImpairmentSpecify,
        mentalRetardation, mentalRetardationSpecify, neurologicalDisorders, neurologicalDisordersSpecify,
        congenitalDefects, congenitalDefectsSpecify, physicalDefects, physicalDefectsSpecify,
        siblingHistory, others, diabetesHistory, abnormalBpHistory, excessiveVomiting,
        pregnancyAge, abortions, ototoxicMedication, radiationExposure, radiationExposureTimes,
        rhIncompatibility, infection, infectionOthers, alcoholSmoking, otherComplications,
        otherRelevantFindings, fetalMovementsPerDay, soundExposureMovements,
        counsellingDone, counsellingDetails
      ];

      console.log('Number of values:', values.length); // Should be 56
      
      const result = await pool.query(query, values);
      res.json({
        message: 'Prenatal history data saved successfully',
        data: result.rows[0]
      });
    }
  } catch (error) {
    console.error('Error saving prenatal history data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET route to retrieve prenatal history data by OP number
router.get('/:opNumber', async (req, res) => {
  try {
    const { opNumber } = req.params;
    const result = await pool.query(
      'SELECT * FROM prenatal_history WHERE op_number = $1',
      [opNumber]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Prenatal history not found for this OP number' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching prenatal history data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET route to retrieve all prenatal history data
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM prenatal_history ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching prenatal history data:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;