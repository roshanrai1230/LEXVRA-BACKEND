const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '../jobs.json');

// Helper to read DB
const getJobs = () => {
  try {
    if (!fs.existsSync(DB_FILE)) {
      return [];
    }
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading jobs DB:', error);
    return [];
  }
};

// Helper to write DB
const saveJobs = (jobs) => {
  fs.writeFileSync(DB_FILE, JSON.stringify(jobs, null, 2));
};

// @route   GET /api/jobs
// @desc    Get all active job postings
router.get('/', (req, res) => {
  try {
    const jobs = getJobs();
    res.json(jobs);
  } catch (error) {
    console.error('Error fetching jobs:', error);
    res.status(500).json({ error: 'Server error while fetching jobs' });
  }
});

// @route   POST /api/jobs
// @desc    Post a new job
router.post('/', (req, res) => {
  try {
    const { title, department, location, type } = req.body;
    
    if (!title || !department || !location || !type) {
      return res.status(400).json({ error: 'All fields are required (title, department, location, type)' });
    }

    const jobs = getJobs();
    const newJob = {
      id: Date.now().toString(),
      title,
      department,
      location,
      type
    };

    jobs.unshift(newJob); // Add to the top
    saveJobs(jobs);

    res.status(201).json({ message: 'Job posted successfully', job: newJob });
  } catch (error) {
    console.error('Error posting job:', error);
    res.status(500).json({ error: 'Server error while posting job' });
  }
});

// @route   DELETE /api/jobs/:id
// @desc    Delete a job
router.delete('/:id', (req, res) => {
  try {
    const jobId = req.params.id;
    const jobs = getJobs();
    const jobIndex = jobs.findIndex(j => j.id === jobId);
    
    if (jobIndex === -1) {
      return res.status(404).json({ error: 'Job not found' });
    }

    jobs.splice(jobIndex, 1);
    saveJobs(jobs);
    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    console.error('Error deleting job:', error);
    res.status(500).json({ error: 'Server error while deleting job' });
  }
});

module.exports = router;
