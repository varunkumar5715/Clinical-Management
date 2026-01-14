// ./routes/therapyVideosRoutes.js
const express = require('express');
const router = express.Router();
const pool = require('../db');
const multer = require('multer');

// Configure multer for memory storage (no disk storage needed)
const storage = multer.memoryStorage(); // Store file in memory as Buffer

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 500 * 1024 * 1024 // 500MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedMimeTypes = [
      'video/mp4',
      'video/mpeg',
      'video/ogg',
      'video/quicktime',
      'video/webm',
      'video/x-msvideo',
      'video/3gpp',
      'video/3gpp2'
    ];
    
    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only video files are allowed!'), false);
    }
  }
});

// Utility function for consistent DB queries
const dbQuery = async (text, params) => {
  try {
    const res = await pool.query(text, params);
    return res.rows;
  } catch (err) {
    console.error('DB Query Error:', err.message, 'Query:', text);
    if (err.code) {
      console.error('PostgreSQL Error Code:', err.code);
    }
    throw err;
  }
};

// Error handling wrapper
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// ==========================================================
// THERAPY VIDEO ENDPOINTS - STORED IN DATABASE
// ==========================================================

// Health check for videos route
router.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Therapy videos route is working' });
});

// 1. GET ALL THERAPY VIDEOS (metadata only, no video data)
router.get('/', asyncHandler(async (req, res) => {
  console.log('=== GET ALL THERAPY VIDEOS REQUEST ===');
  const videos = await dbQuery(`
    SELECT 
      id,
      op_number,
      case_name,
      student_clinician,
      date,
      video_file_name,
      video_file_size,
      video_mime_type,
      description,
      uploaded_at
    FROM therapy_videos 
    ORDER BY uploaded_at DESC
  `);
  console.log(`✅ Found ${videos.length} therapy videos`);
  res.json(videos);
}));

// 2. POST - UPLOAD NEW THERAPY VIDEO (store in database)
router.post('/', upload.single('video_file'), asyncHandler(async (req, res) => {
  console.log('=== THERAPY VIDEO UPLOAD REQUEST ===');
  console.log('Request Body:', req.body);
  console.log('Uploaded File Info:', {
    originalname: req.file?.originalname,
    size: req.file?.size,
    mimetype: req.file?.mimetype,
    bufferLength: req.file?.buffer?.length
  });

  const {
    op_number,
    case_name,
    student_clinician,
    date,
    description
  } = req.body;

  // Basic validation
  if (!op_number || !case_name || !student_clinician || !date) {
    console.log('❌ Missing required fields');
    return res.status(400).json({ 
      message: 'Missing required fields: OP Number, Case Name, Student Clinician, and Date are required.' 
    });
  }

  if (!req.file) {
    console.log('❌ No video file uploaded');
    return res.status(400).json({ 
      message: 'No video file uploaded. Please select a video file.' 
    });
  }

  if (!req.file.buffer) {
    console.log('❌ No video data in buffer');
    return res.status(400).json({ 
      message: 'Video file data is missing. Please try uploading again.' 
    });
  }

  try {
    // Insert into database with binary data
    const insertQuery = `
      INSERT INTO therapy_videos (
        op_number, 
        case_name, 
        student_clinician, 
        date, 
        video_data,  -- Binary video data
        video_file_name,
        video_file_size,
        video_mime_type,
        description
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING id, op_number, case_name, student_clinician, date, video_file_name, video_file_size, video_mime_type, description, uploaded_at;
    `;

    const values = [
      op_number,
      case_name,
      student_clinician,
      date,
      req.file.buffer, // Binary data from memory storage
      req.file.originalname,
      req.file.size,
      req.file.mimetype,
      description || null
    ];

    console.log('Inserting video into database...');
    const newVideo = await dbQuery(insertQuery, values);
    
    console.log(`✅ Therapy video uploaded successfully to database: ${newVideo[0].case_name}`);
    res.status(201).json({ 
      message: 'Therapy video uploaded successfully!', 
      data: newVideo[0] 
    });

  } catch (error) {
    console.error('❌ Error uploading therapy video to database:', error);
    res.status(500).json({ 
      message: 'Failed to upload therapy video to database.', 
      error: error.message 
    });
  }
}));

// 3. GET VIDEO STREAM FROM DATABASE
router.get('/stream/:id', asyncHandler(async (req, res) => {
  console.log('=== VIDEO STREAM REQUEST FROM DATABASE ===');
  const videoId = req.params.id;

  try {
    // Get video binary data from database
    const videos = await dbQuery(
      `SELECT 
        video_data, 
        video_mime_type,
        video_file_size,
        video_file_name
       FROM therapy_videos WHERE id = $1`,
      [videoId]
    );
    
    if (videos.length === 0) {
      console.log('❌ Video not found in database');
      return res.status(404).json({ message: 'Video not found.' });
    }

    const videoData = videos[0].video_data;
    const mimeType = videos[0].video_mime_type;
    const fileSize = videos[0].video_file_size;

    if (!videoData) {
      console.log('❌ No video data found in database record');
      return res.status(404).json({ message: 'Video data not found in database.' });
    }

    console.log(`✅ Streaming video from database: ${videos[0].video_file_name}, Size: ${fileSize} bytes`);

    // Set headers for video streaming
    res.setHeader('Content-Type', mimeType);
    res.setHeader('Content-Length', fileSize);
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Content-Disposition', `inline; filename="${videos[0].video_file_name}"`);

    // Handle range requests for video streaming
    const range = req.headers.range;
    if (range) {
      const parts = range.replace(/bytes=/, "").split("-");
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const chunksize = (end - start) + 1;

      // Create buffer slice for the range
      const chunk = videoData.slice(start, end + 1);

      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Content-Length': chunksize,
      });
      res.end(chunk);
    } else {
      // Send entire video
      res.writeHead(200);
      res.end(videoData);
    }

  } catch (error) {
    console.error('❌ Error streaming video from database:', error);
    res.status(500).json({ 
      message: 'Error streaming video from database.', 
      error: error.message 
    });
  }
}));

// 4. GET VIDEO METADATA (without binary data)
router.get('/:id', asyncHandler(async (req, res) => {
  console.log('=== GET VIDEO METADATA REQUEST ===');
  const videoId = req.params.id;
  
  try {
    const videos = await dbQuery(
      `SELECT 
        id,
        op_number,
        case_name,
        student_clinician,
        date,
        video_file_name,
        video_file_size,
        video_mime_type,
        description,
        uploaded_at
       FROM therapy_videos WHERE id = $1`,
      [videoId]
    );
    
    if (videos.length === 0) {
      console.log('❌ Video metadata not found');
      return res.status(404).json({ message: 'Video not found.' });
    }
    
    console.log(`✅ Found video metadata: ${videos[0].case_name}`);
    res.status(200).json(videos[0]);
  } catch (error) {
    console.error('❌ Error fetching video metadata:', error);
    res.status(500).json({ message: 'Failed to fetch video metadata.', error: error.message });
  }
}));

// 5. DELETE THERAPY VIDEO FROM DATABASE
router.delete('/:id', asyncHandler(async (req, res) => {
  console.log('=== DELETE THERAPY VIDEO REQUEST ===');
  const videoId = req.params.id;

  try {
    const deleteQuery = 'DELETE FROM therapy_videos WHERE id = $1 RETURNING *;';
    const deletedVideo = await dbQuery(deleteQuery, [videoId]);

    if (deletedVideo.length === 0) {
      console.log('❌ Therapy video not found for deletion');
      return res.status(404).json({ message: 'Therapy video not found.' });
    }

    console.log(`✅ Therapy video deleted successfully from database: ${deletedVideo[0].case_name}`);
    res.status(200).json({ 
      message: 'Therapy video deleted successfully', 
      data: deletedVideo[0] 
    });

  } catch (error) {
    console.error('❌ Error deleting therapy video from database:', error);
    res.status(500).json({ 
      message: 'Failed to delete therapy video from database.', 
      error: error.message 
    });
  }
}));

// 6. GET VIDEOS LIST WITH PAGINATION (for gallery)
router.get('/list', asyncHandler(async (req, res) => {
  console.log('=== GET VIDEOS LIST REQUEST ===');
  
  const {
    page = 1,
    limit = 9,
    search = '',
    sortBy = 'uploaded_at',
    sortOrder = 'DESC'
  } = req.query;

  try {
    const offset = (page - 1) * limit;
    
    // Build WHERE clause for search
    let whereClause = '';
    const queryParams = [limit, offset];
    let paramCount = 2;

    if (search) {
      whereClause = `WHERE 
        op_number ILIKE $${++paramCount} OR 
        case_name ILIKE $${paramCount} OR 
        student_clinician ILIKE $${paramCount}`;
      queryParams.push(`%${search}%`);
    }

    // Get total count for pagination
    const countQuery = `
      SELECT COUNT(*) as total 
      FROM therapy_videos 
      ${whereClause}
    `;
    const countResult = await dbQuery(countQuery, search ? [queryParams[queryParams.length - 1]] : []);
    const total = parseInt(countResult[0].total);

    // Get videos metadata (without binary data)
    const videosQuery = `
      SELECT 
        id,
        op_number,
        case_name,
        student_clinician,
        date,
        video_file_name,
        video_file_size,
        video_mime_type,
        description,
        uploaded_at
      FROM therapy_videos 
      ${whereClause}
      ORDER BY ${sortBy} ${sortOrder}
      LIMIT $1 OFFSET $2
    `;

    const videos = await dbQuery(videosQuery, queryParams);

    console.log(`✅ Found ${videos.length} videos out of ${total} total`);

    res.json({
      videos,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalVideos: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });

  } catch (error) {
    console.error('❌ Error fetching videos list:', error);
    res.status(500).json({ 
      message: 'Failed to fetch videos list.', 
      error: error.message 
    });
  }
}));

// Multer error handling middleware
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        message: 'File too large. Maximum size is 500MB.'
      });
    }
  }
  res.status(400).json({
    message: error.message
  });
});

module.exports = router;