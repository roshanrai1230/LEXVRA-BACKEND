const express = require('express');
const router = express.Router();
const Contact = require('../models/Contact');

// Temporary in-memory database
let fakeContactsDB = [];

// @route   POST /api/contacts
// @desc    Submit a new contact form lead
router.post('/', async (req, res) => {
  try {
    const { firstName, lastName, email, message } = req.body;
    
    // Temporarily bypass MongoDB so it works locally without a database
    
    // Fake a saved contact response
    const fakeContact = {
      _id: Date.now().toString(),
      firstName,
      lastName,
      email,
      message,
      status: 'New',
      createdAt: new Date(),
      isRead: false
    };
    
    // Save to our temporary in-memory database
    fakeContactsDB.push(fakeContact);

    res.status(201).json(fakeContact);
  } catch (error) {
    console.error('Error saving contact:', error);
    res.status(500).json({ error: 'Server error while saving contact' });
  }
});

// @route   GET /api/contacts/unread-count
// @desc    Get count of unread messages
router.get('/unread-count', (req, res) => {
  try {
    const count = fakeContactsDB.filter(c => c.isRead === false).length;
    res.json({ unreadContacts: count });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PUT /api/contacts/mark-read
// @desc    Mark all messages as read
router.put('/mark-read', (req, res) => {
  try {
    fakeContactsDB.forEach(c => {
      c.isRead = true;
    });
    res.json({ message: 'All messages marked as read' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/contacts
// @desc    Get all contact leads
router.get('/', async (req, res) => {
  try {
    // Return from in-memory database instead of MongoDB
    // Sort by newest first
    const contacts = [...fakeContactsDB].sort((a, b) => b.createdAt - a.createdAt);
    res.json(contacts);
  } catch (error) {
    console.error('Error fetching contacts:', error);
    res.status(500).json({ error: 'Server error while fetching contacts' });
  }
});

// @route   PATCH /api/contacts/:id
// @desc    Update contact status
router.patch('/:id', async (req, res) => {
  try {
    const { status } = req.body;
    
    // Update in our temporary in-memory database
    const index = fakeContactsDB.findIndex(c => c._id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: 'Contact not found' });
    }
    
    fakeContactsDB[index].status = status;
    res.json(fakeContactsDB[index]);
  } catch (error) {
    console.error('Error updating contact:', error);
    res.status(500).json({ error: 'Server error while updating contact' });
  }
});

// @route   DELETE /api/contacts/:id
// @desc    Delete a contact lead
router.delete('/:id', async (req, res) => {
  try {
    // Delete from our temporary in-memory database
    const index = fakeContactsDB.findIndex(c => c._id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: 'Contact not found' });
    }
    
    fakeContactsDB.splice(index, 1);
    res.json({ message: 'Contact deleted successfully' });
  } catch (error) {
    console.error('Error deleting contact:', error);
    res.status(500).json({ error: 'Server error while deleting contact' });
  }
});

module.exports = router;