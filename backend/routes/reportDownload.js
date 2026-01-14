// routes/reportDownload.js
const express = require('express');
const router = express.Router();
const pool = require('../db'); // adjust path if needed
const ExcelJS = require('exceljs');
const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawnSync } = require('child_process');
const sevenBin = require('7zip-bin'); // command line 7z binary path

// Helper: fetch patient + forms (uses existing SQL from your code)
async function fetchPatientAndForms(patientId) {
  // fetch patient
  const patientRes = await pool.query(
    `SELECT * FROM registrations WHERE id = $1 LIMIT 1`, [patientId]
  );

  if (!patientRes.rows.length) return null;
  const patient = patientRes.rows[0];

  // fetch forms using your existing patient-forms SQL (you can reuse the endpoint)
  const formsQuery = ` ... `; 
  // For brevity reuse simple combined query: use your /api/patient-forms/:patientId style query
  // I will call the simpler endpoint approach: run the same big query as in your server
  const formsRes = await pool.query(
    `SELECT 'HearingAidTraining' as form_type, created_at, data, id as form_id FROM hearing_aid_training WHERE patient_id = $1
     UNION ALL
     SELECT 'CaseHistoryAdult' as form_type, created_at, data, id as form_id FROM case_history_adult WHERE patient_id = $1
     -- add other unions as needed (copy the full union query from your existing endpoint)
     ORDER BY created_at DESC`,
    [patientId]
  );

  return { patient, forms: formsRes.rows };
}

// Create Excel file (returns path)
async function createExcelFile(patient, forms, outDir) {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Patient Report');

  // Header row
  sheet.addRow(['Field', 'Value']);
  sheet.addRow(['Name', patient.name || '']);
  sheet.addRow(['Age', patient.age || '']);
  sheet.addRow(['IP Number', patient.ip_number || '']);
  sheet.addRow(['OP Number', patient.op_number || '']);
  sheet.addRow(['Phone', patient.phone || '']);
  sheet.addRow(['Address', patient.address || '']);
  sheet.addRow([]); // empty
  sheet.addRow(['Forms (most recent first)']);
  sheet.addRow(['Form Type', 'Created At', 'Form ID', 'Data (JSON)']);

  for (const f of forms) {
    sheet.addRow([f.form_type, f.created_at ? new Date(f.created_at).toLocaleString() : '', f.form_id || '', typeof f.data === 'object' ? JSON.stringify(f.data) : f.data]);
  }

  const filePath = path.join(outDir, `patient_${patient.id}_report.xlsx`);
  await workbook.xlsx.writeFile(filePath);
  return filePath;
}

// Create PDF via a basic HTML template using puppeteer
async function createPdfFile(patient, forms, outDir) {
  // Build a simple HTML string (you can style this as you like)
  const html = `
  <html>
  <head>
    <meta charset="utf-8" />
    <style>
      body { font-family: Arial, sans-serif; padding: 20px; }
      h1 { color: #2c3e50; }
      table { width: 100%; border-collapse: collapse; margin-top: 12px; }
      th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
      th { background: #f3f3f3; }
      pre { white-space: pre-wrap; word-wrap: break-word; }
    </style>
  </head>
  <body>
    <h1>Patient Report</h1>
    <h2>Demographics</h2>
    <table>
      <tr><th>Name</th><td>${patient.name || ''}</td></tr>
      <tr><th>Age</th><td>${patient.age || ''}</td></tr>
      <tr><th>IP Number</th><td>${patient.ip_number || ''}</td></tr>
      <tr><th>OP Number</th><td>${patient.op_number || ''}</td></tr>
      <tr><th>Phone</th><td>${patient.phone || ''}</td></tr>
      <tr><th>Address</th><td>${patient.address || ''}</td></tr>
    </table>

    <h2>Forms</h2>
    ${forms.map(f => `
      <h3>${f.form_type} — ${f.created_at ? new Date(f.created_at).toLocaleString() : ''}</h3>
      <pre>${typeof f.data === 'object' ? JSON.stringify(f.data, null, 2) : f.data}</pre>
    `).join('')}
  </body>
  </html>
  `;

  // Launch puppeteer, render PDF
  // NOTE: in many hosting environments you must configure puppeteer (or use puppeteer-core and a chrome binary)
  const browser = await puppeteer.launch({
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'networkidle0' });
  const filePath = path.join(outDir, `patient_${patient.id}_report.pdf`);
  await page.pdf({ path: filePath, format: 'A4', printBackground: true, margin: { top: '20px', bottom: '20px' } });
  await browser.close();
  return filePath;
}

// Create passworded zip (requires 7z binary provided by 7zip-bin)
function createPasswordZip(filePath, password, outDir) {
  const outZip = path.join(outDir, path.basename(filePath, path.extname(filePath)) + '.zip');
  const sevenPath = sevenBin.path7za; // path to 7za binary from 7zip-bin

  const args = ['a', '-tzip', outZip, filePath, `-p${password}`, '-mem=AES256'];
  const res = spawnSync(sevenPath, args, { stdio: 'inherit' });

  if (res.error) throw res.error;
  if (res.status !== 0) {
    throw new Error(`7z failed with status ${res.status}`);
  }
  return outZip;
}

// Clean helper
function cleanupFiles(files) {
  for (const f of files) {
    try { fs.unlinkSync(f); } catch (e) { /* ignore */ }
  }
}

// POST route: generate and return file or passworded zip
router.post('/download-patient/:patientId', async (req, res) => {
  const patientId = req.params.patientId;
  const { format = 'pdf', password } = req.body || {};

  if (!['pdf', 'excel'].includes(format)) {
    return res.status(400).json({ message: 'Invalid format. Use "pdf" or "excel".' });
  }

  try {
    const pf = await fetchPatientAndForms(patientId);
    if (!pf) return res.status(404).json({ message: 'Patient not found' });

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), `report-${Date.now()}-`));
    let generatedPath;

    if (format === 'excel') {
      generatedPath = await createExcelFile(pf.patient, pf.forms, tmpDir);
    } else {
      generatedPath = await createPdfFile(pf.patient, pf.forms, tmpDir);
    }

    if (password && password.trim().length > 0) {
      // create password-protected zip
      try {
        const zipPath = createPasswordZip(generatedPath, password, tmpDir);
        // send zip
        res.download(zipPath, path.basename(zipPath), (err) => {
          cleanupFiles([generatedPath, zipPath]);
          fs.rmdirSync(tmpDir, { recursive: true });
          if (err) console.error('Error sending zip:', err);
        });
      } catch (zipErr) {
        console.error('7z error:', zipErr);
        cleanupFiles([generatedPath]);
        fs.rmdirSync(tmpDir, { recursive: true });
        return res.status(500).json({ message: 'Failed to create password-protected archive', error: zipErr.message });
      }
    } else {
      // send generated file directly
      res.download(generatedPath, path.basename(generatedPath), (err) => {
        cleanupFiles([generatedPath]);
        fs.rmdirSync(tmpDir, { recursive: true });
        if (err) console.error('Error sending file:', err);
      });
    }
  } catch (err) {
    console.error('Report generation error:', err);
    return res.status(500).json({ message: 'Server error generating report', error: err.message });
  }
});

module.exports = router;
