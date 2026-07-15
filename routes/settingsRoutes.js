const express = require('express');
const router = express.Router();

// Temporary in-memory database for settings
let settingsDB = {
  heroSliders: [
    {
      id: 1,
      image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop",
      title: "Build the <br className=\"hidden md:block\" /> <span className=\"text-transparent bg-clip-text bg-gradient-to-r from-accent to-purple-500\">Future</span>",
      description: "Lexvra delivers premium IT solutions designed to scale your business. From web development to advanced AI integration, we build the digital infrastructure of tomorrow.",
      button1Text: "Start a Project",
      button1Link: "/contact",
      button2Text: "Explore Services",
      button2Link: "#services"
    }
  ]
};

// @route   GET /api/settings
// @desc    Get homepage settings
router.get('/', (req, res) => {
  try {
    res.json(settingsDB);
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({ error: 'Server error while fetching settings' });
  }
});

// @route   POST /api/settings
// @desc    Update homepage settings
router.post('/', (req, res) => {
  try {
    const { heroSliders } = req.body;
    
    if (heroSliders !== undefined) settingsDB.heroSliders = heroSliders;
    
    res.json({ message: 'Settings updated successfully', settings: settingsDB });
  } catch (error) {
    console.error('Error updating settings:', error);
    res.status(500).json({ error: 'Server error while updating settings' });
  }
});

module.exports = router;
