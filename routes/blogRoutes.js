const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '../blogs.json');

// Helper to read DB
const getBlogs = () => {
  try {
    if (!fs.existsSync(DB_FILE)) {
      return [];
    }
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading blogs DB:', error);
    return [];
  }
};

// Helper to write DB
const saveBlogs = (blogs) => {
  fs.writeFileSync(DB_FILE, JSON.stringify(blogs, null, 2));
};

// @route   GET /api/blog
// @desc    Get all blog posts
router.get('/', (req, res) => {
  try {
    const blogsDB = getBlogs();
    const sortedBlogs = [...blogsDB].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(sortedBlogs);
  } catch (error) {
    console.error('Error fetching blogs:', error);
    res.status(500).json({ error: 'Server error while fetching blogs' });
  }
});

// @route   GET /api/blog/:id
// @desc    Get a single blog post by id
router.get('/:id', (req, res) => {
  try {
    const blogsDB = getBlogs();
    const blogId = req.params.id.toString();
    const blog = blogsDB.find(b => b.id.toString() === blogId);
    if (!blog) {
      return res.status(404).json({ error: 'Blog not found' });
    }
    res.json(blog);
  } catch (error) {
    console.error('Error fetching blog:', error);
    res.status(500).json({ error: 'Server error while fetching blog' });
  }
});

// @route   POST /api/blog
// @desc    Create a new blog post
router.post('/', (req, res) => {
  try {
    const { title, excerpt, content, image } = req.body;
    
    if (!title || !content) {
      return res.status(400).json({ error: 'Title and content are required' });
    }

    const newBlog = {
      id: Date.now(),
      title,
      excerpt: excerpt || '',
      content,
      image: image || '',
      createdAt: new Date().toISOString()
    };

    const blogsDB = getBlogs();
    blogsDB.push(newBlog);
    saveBlogs(blogsDB);

    res.status(201).json({ message: 'Blog created successfully', blog: newBlog });
  } catch (error) {
    console.error('Error creating blog:', error);
    res.status(500).json({ error: 'Server error while creating blog' });
  }
});

// @route   PUT /api/blog/:id
// @desc    Update a blog post
router.put('/:id', (req, res) => {
  try {
    const { title, excerpt, content, image } = req.body;
    const blogId = req.params.id.toString();
    
    const blogsDB = getBlogs();
    const blogIndex = blogsDB.findIndex(b => b.id.toString() === blogId);
    
    if (blogIndex === -1) {
      return res.status(404).json({ error: 'Blog not found' });
    }

    blogsDB[blogIndex] = {
      ...blogsDB[blogIndex],
      title: title || blogsDB[blogIndex].title,
      excerpt: excerpt !== undefined ? excerpt : blogsDB[blogIndex].excerpt,
      content: content || blogsDB[blogIndex].content,
      image: image !== undefined ? image : blogsDB[blogIndex].image,
    };

    saveBlogs(blogsDB);
    res.json({ message: 'Blog updated successfully', blog: blogsDB[blogIndex] });
  } catch (error) {
    console.error('Error updating blog:', error);
    res.status(500).json({ error: 'Server error while updating blog' });
  }
});

// @route   DELETE /api/blog/:id
// @desc    Delete a blog post
router.delete('/:id', (req, res) => {
  try {
    const blogId = req.params.id.toString();
    const blogsDB = getBlogs();
    const blogIndex = blogsDB.findIndex(b => b.id.toString() === blogId);
    
    if (blogIndex === -1) {
      return res.status(404).json({ error: 'Blog not found' });
    }

    blogsDB.splice(blogIndex, 1);
    saveBlogs(blogsDB);
    res.json({ message: 'Blog deleted successfully' });
  } catch (error) {
    console.error('Error deleting blog:', error);
    res.status(500).json({ error: 'Server error while deleting blog' });
  }
});

module.exports = router;
