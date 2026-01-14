const express = require("express");
const router = express.Router();
const pool = require("../db");
const ExcelJS = require("exceljs");
const puppeteer = require("puppeteer");
const fs = require("fs");
const path = require("path");
const os = require("os");


// ✅ Fetch ALL columns + ALL table rows
async function fetchFormData(table) {
  try {
    // Fetch all column names safely
    const colRes = await pool.query(`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_name = $1
      ORDER BY ordinal_position
    `, [table]);

    const columns = colRes.rows.map(c => c.column_name);

    // Fetch table data
    const dataRes = await pool.query(`SELECT * FROM ${table} ORDER BY id DESC`);

    return { columns, rows: dataRes.rows };

  } catch (err) {
    console.error("❌ fetchFormData error:", err);
    throw err;
  }
}


// ✅ Create Excel with all columns
async function createExcel(formName, columns, rows, outDir) {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(formName);

  sheet.addRow(columns);

  rows.forEach(row => {
    sheet.addRow(columns.map(c => row[c] ?? ""));
  });

  const file = path.join(outDir, `${formName}.xlsx`);
  await workbook.xlsx.writeFile(file);
  return file;
}


// ✅ Create PDF with all columns
async function createPdf(formName, columns, rows, outDir) {
  const tableHtml = `
    <table border="1" cellpadding="5" cellspacing="0">
      <thead>
        <tr>${columns.map(c => `<th>${c}</th>`).join("")}</tr>
      </thead>
      <tbody>
        ${rows.map(row => `
          <tr>${columns.map(c => `<td>${row[c] ?? ""}</td>`).join("")}</tr>
        `).join("")}
      </tbody>
    </table>
  `;

  const html = `
    <html>
      <body>
        <h1>${formName} - All Records</h1>
        ${tableHtml}
      </body>
    </html>
  `;

  const browser = await puppeteer.launch({ args: ["--no-sandbox"] });
  const page = await browser.newPage();
  await page.setContent(html);

  const file = path.join(outDir, `${formName}.pdf`);
  await page.pdf({ path: file, format: "A4" });

  await browser.close();
  return file;
}


// 🚀 MASTER DOWNLOAD ROUTE
router.post("/download-form", async (req, res) => {
    const { key } = req.body;

if (key !== "Varun@6361") {
    return res.status(401).json({ message: "Invalid key" });
}

  console.log("🔥 BODY RECEIVED:", req.body);

  const { table, formName, format } = req.body;

  if (!table || !formName)
    return res.status(400).json({ message: "table + formName required" });

  try {
    const { columns, rows } = await fetchFormData(table);

    if (!rows.length)
      return res.status(404).json({ message: "No records found" });

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), `${table}-`));

    let filePath;
    if (format === "pdf") {
      filePath = await createPdf(formName, columns, rows, tmpDir);
    } else {
      filePath = await createExcel(formName, columns, rows, tmpDir);
    }

    // WINDOWS-SAFE deletion fix
    res.download(filePath, path.basename(filePath), () => {
      setTimeout(() => {
        try {
          fs.rmSync(tmpDir, { recursive: true, force: true });
          console.log("🗑 Temp folder deleted:", tmpDir);
        } catch (err) {
          console.warn("⚠ Temp folder delete failed:", err.message);
        }
      }, 500); // delay to unlock file
    });

  } catch (err) {
    console.error("❌ DOWNLOAD ERROR:", err);
    res.status(500).json({ message: "Error", error: err.message });
  }
});


module.exports = router;
