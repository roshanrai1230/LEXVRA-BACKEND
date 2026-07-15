const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '../applications.json');

// Helper to read DB
const getApplications = () => {
  try {
    if (!fs.existsSync(DB_FILE)) {
      return [];
    }
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading applications DB:', error);
    return [];
  }
};

// Helper to write DB
const saveApplications = (applications) => {
  fs.writeFileSync(DB_FILE, JSON.stringify(applications, null, 2));
};

// @route   GET /api/careers
// @desc    Get all applications
router.get('/', (req, res) => {
  try {
    const appsDB = getApplications();
    const sortedApps = [...appsDB].sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));
    res.json(sortedApps);
  } catch (error) {
    console.error('Error fetching applications:', error);
    res.status(500).json({ error: 'Server error while fetching applications' });
  }
});

// @route   POST /api/careers/apply
// @desc    Submit a new job application
router.post('/apply', (req, res) => {
  try {
    const { name, mobile, email, experience, message, cvUrl, profile } = req.body;
    
    if (!name || !email || !mobile || !cvUrl || !profile) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const newApp = {
      id: Date.now(),
      profile,
      name,
      mobile,
      email,
      experience: experience || 'N/A',
      message: message || '',
      cvUrl,
      appliedAt: new Date().toISOString(),
      status: 'Pending',
      isRead: false
    };

    const appsDB = getApplications();
    appsDB.push(newApp);
    saveApplications(appsDB);

    res.status(201).json({ message: 'Application submitted successfully', application: newApp });
  } catch (error) {
    console.error('Error submitting application:', error);
    res.status(500).json({ error: 'Server error while submitting application' });
  }
});

// @route   GET /api/careers/unread-count
// @desc    Get count of unread applications
router.get('/unread-count', (req, res) => {
  try {
    const appsDB = getApplications();
    const count = appsDB.filter(a => a.isRead === false).length;
    res.json({ unreadApplications: count });
  } catch (error) {
    console.error('Error fetching unread count:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PUT /api/careers/mark-read
// @desc    Mark all applications as read
router.put('/mark-read', (req, res) => {
  try {
    const appsDB = getApplications();
    let updated = false;
    appsDB.forEach(app => {
      if (app.isRead === false) {
        app.isRead = true;
        updated = true;
      }
    });
    if (updated) saveApplications(appsDB);
    res.json({ message: 'All applications marked as read' });
  } catch (error) {
    console.error('Error marking as read:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   DELETE /api/careers/:id
// @desc    Delete an application
router.delete('/:id', (req, res) => {
  try {
    const appId = req.params.id.toString();
    const appsDB = getApplications();
    const appIndex = appsDB.findIndex(a => a.id.toString() === appId);
    
    if (appIndex === -1) {
      return res.status(404).json({ error: 'Application not found' });
    }

    appsDB.splice(appIndex, 1);
    saveApplications(appsDB);
    res.json({ message: 'Application deleted successfully' });
  } catch (error) {
    console.error('Error deleting application:', error);
    res.status(500).json({ error: 'Server error while deleting application' });
  }
});

module.exports = router;
