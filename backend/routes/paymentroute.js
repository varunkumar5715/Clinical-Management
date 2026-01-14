// server/routes/paymentroute.js
const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const pool = require("../db"); // your existing pool file

// Ensure upload directory exists
const UPLOAD_DIR = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Multer storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const safeName = file.originalname.replace(/\s+/g, "_").replace(/[^a-zA-Z0-9_\.-]/g, "");
    cb(null, `${timestamp}_${safeName}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit (adjust if needed)
});

// POST /api/payments
// Expects multipart/form-data with optional file field "screenshot"
router.post("/", upload.single("screenshot"), async (req, res) => {
  try {
    const {
      form_name,
      ip_op_number,
      department,
      services,        // expected as JSON string or array
      total_amount,
      payment_method,  // 'cash' or 'online'
      receipt_number,
      transaction_number
    } = req.body;

    // Basic validation
    if (!form_name || !ip_op_number || !department) {
      return res.status(400).json({ error: "form_name, ip_op_number and department are required." });
    }

    // Parse services: accept JSON string or array or comma-separated
    let servicesArr = [];
    if (services) {
      if (typeof services === "string") {
        // try JSON parse first
        try {
          const parsed = JSON.parse(services);
          if (Array.isArray(parsed)) servicesArr = parsed;
          else servicesArr = [parsed];
        } catch (e) {
          // fallback: comma-separated ids
          servicesArr = services.split(",").map(s => s.trim()).filter(Boolean);
        }
      } else if (Array.isArray(services)) {
        servicesArr = services;
      } else {
        servicesArr = [services];
      }
    }

    if (servicesArr.length === 0) {
      return res.status(400).json({ error: "Please provide at least one service in the 'services' field." });
    }

    if (!payment_method) {
      return res.status(400).json({ error: "Please provide payment_method (cash or online)." });
    }

    if (payment_method === "cash" && (!receipt_number || receipt_number.trim() === "")) {
      return res.status(400).json({ error: "Receipt number is required for cash payments." });
    }

    if (payment_method === "online" && (!transaction_number || transaction_number.trim() === "") && !req.file) {
      return res.status(400).json({ error: "Transaction number and/or screenshot required for online payments." });
    }

    // Build screenshot path (store relative path so you can serve later)
    const screenshotPath = req.file ? path.join("uploads", req.file.filename) : null;

    // Insert into DB - payments table expected (see SQL example below)
    const insertQuery = `
      INSERT INTO payments
        (form_name, ip_op_number, department, services, total_amount,
         payment_method, receipt_number, transaction_number, screenshot_path)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      RETURNING id, created_at;
    `;

    // services stored as JSONB
    const values = [
      form_name,
      ip_op_number,
      department,
      JSON.stringify(servicesArr),
      Number(total_amount) || 0,
      payment_method,
      receipt_number && receipt_number.trim() !== "" ? receipt_number.trim() : null,
      transaction_number && transaction_number.trim() !== "" ? transaction_number.trim() : null,
      screenshotPath
    ];

    const result = await pool.query(insertQuery, values);

    return res.status(201).json({
      message: "Payment recorded successfully",
      id: result.rows[0].id,
      created_at: result.rows[0].created_at
    });
  } catch (err) {
    console.error("Error saving payment:", err);
    return res.status(500).json({ error: "Server error while saving payment." });
  }
});

module.exports = router;
