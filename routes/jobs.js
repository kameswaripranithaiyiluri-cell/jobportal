const express = require('express');
const router = express.Router();
const Job = require('../models/Job');
const { protect, authorize } = require('../middleware/auth');
const { filterJobs, getJobById, isDbConnected } = require('../config/mockData');

// @route   GET /api/jobs
router.get('/', async (req, res) => {
  try {
    const { search, category, employmentType, location, days } = req.query;

    // Use mock data if MongoDB is not connected
    if (!isDbConnected()) {
      const jobs = filterJobs({ search, category, employmentType, location, days });
      return res.json(jobs);
    }

    let query = { status: 'active' };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    if (category) query.category = category;
    if (employmentType) query.employmentType = employmentType;
    if (location) query.location = { $regex: location, $options: 'i' };
    
    // Time period filter
    if (days) {
      const daysNum = parseInt(days);
      if (!isNaN(daysNum) && daysNum > 0) {
        const dateThreshold = new Date();
        dateThreshold.setDate(dateThreshold.getDate() - daysNum);
        query.createdAt = { $gte: dateThreshold };
      }
    }

    const jobs = await Job.find(query).populate('employer', 'name company').sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    // Fallback to mock data on error
    const { search, category, employmentType, location, days } = req.query;
    const jobs = filterJobs({ search, category, employmentType, location, days });
    res.json(jobs);
  }
});

// @route   GET /api/jobs/:id
router.get('/:id', async (req, res) => {
  try {
    // Use mock data if MongoDB is not connected
    if (!isDbConnected()) {
      const job = getJobById(req.params.id);
      if (!job) {
        return res.status(404).json({ message: 'Job not found' });
      }
      return res.json(job);
    }

    const job = await Job.findById(req.params.id).populate('employer', 'name company email');
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    res.json(job);
  } catch (error) {
    // Fallback to mock data
    const job = getJobById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    res.json(job);
  }
});

// @route   POST /api/jobs
router.post('/', protect, authorize('employer'), async (req, res) => {
  try {
    const { title, company, location, description, requirements, salary, employmentType, category } = req.body;
    
    const job = await Job.create({
      title,
      company,
      location,
      description,
      requirements: requirements || [],
      salary,
      employmentType,
      category,
      employer: req.user._id
    });

    res.status(201).json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/jobs/:id
router.put('/:id', protect, authorize('employer'), async (req, res) => {
  try {
    let job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this job' });
    }

    job = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/jobs/:id
router.delete('/:id', protect, authorize('employer'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this job' });
    }

    await Job.findByIdAndDelete(req.params.id);
    res.json({ message: 'Job removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/jobs/employer/myjobs
router.get('/employer/myjobs', protect, authorize('employer'), async (req, res) => {
  try {
    const jobs = await Job.find({ employer: req.user._id }).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;