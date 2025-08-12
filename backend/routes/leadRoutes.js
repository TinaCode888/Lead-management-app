const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const Lead = require('../models/Lead');
const User = require('../models/User');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');
const { importLeads, exportLeads, getMyLeads, updateAssignedLead, getAgentPerformance, getDashboardStats, getStatusDistribution } = require('../controllers/leadController');

// GET all leads 
router.get('/', verifyToken, async (req, res) => {
  try {
    const leads = await Lead.find()
      .populate('assignedTo', 'name')
      .populate('tags', 'name');
    res.json(leads);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CREATE a lead
router.post('/', verifyToken, async (req, res) => {
  try {
    const { name, email, phone, source, status, tags, assignedTo } = req.body;

    const lead = new Lead({
      name,
      email,
      phone,
      source,
      status,
      tags,
      assignedTo: assignedTo || null,
      createdBy: req.user.id,
    });

    await lead.save();
    res.status(201).json(lead);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE a lead
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ message: 'Lead not found' });

    const {
      name,
      email,
      phone,
      source,
      status,
      tags,
      assignedTo,
    } = req.body;

    lead.name = name || lead.name;
    lead.email = email || lead.email;
    lead.phone = phone || lead.phone;
    lead.source = source || lead.source;
    lead.status = status || lead.status;
    lead.tags = tags !== undefined ? tags : lead.tags;
    lead.assignedTo = assignedTo !== undefined ? assignedTo : lead.assignedTo;

    await lead.save();
    res.json(lead);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE a lead
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ error: 'Lead not found' });

    await lead.deleteOne();
    res.json({ message: 'Lead deleted' });
  } catch (err) {
    res.status(400).json({ error: 'Failed to delete lead' });
  }
});

// ASSIGN a lead to an agent
router.put('/:id/assign', verifyToken, authorizeRoles('superadmin'), async (req, res) => {
  try {
    const { agentId } = req.body;
    const agent = await User.findById(agentId);

    if (!agent || agent.role !== 'agent') {
      return res.status(400).json({ message: 'Invalid agent ID' });
    }

    const lead = await Lead.findByIdAndUpdate(
      req.params.id,
      { assignedTo: agentId },
      { new: true }
    );

    res.json(lead);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// FILTER and SEARCH leads
router.get('/search', verifyToken, async (req, res) => {
  const { filterType, value, query } = req.query;
  const user = req.user;

  let filter = {};

  if (query) {
    const searchRegex = new RegExp(query, 'i');
    filter.$or = [
      { name: searchRegex },
      { email: searchRegex },
      { phone: searchRegex },
    ];
  }

  if (filterType && value) {
    if (filterType === 'status') filter.status = value;
    else if (filterType === 'tags') filter.tags = value;
    else if (filterType === 'agent') filter.assignedTo = value;
    else if (filterType === 'date') {
      const [start, end] = value.split(',');
      filter.createdAt = { $gte: new Date(start), $lte: new Date(end) };
    }
  }

  if (user.role === 'agent') {
    filter.assignedTo = user.id;
  }

  try {
    const leads = await Lead.find(filter).populate('assignedTo', 'name').populate('tags', 'name');
    res.json(leads);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// REMOVE Tag from a lead
router.put('/:id/remove-tag', verifyToken, async (req, res) => {
  try {
    const { tagId } = req.body;
    const leadId = req.params.id;

    const updatedLead = await Lead.findByIdAndUpdate(
      leadId,
      { $pull: { tags: tagId } },
      { new: true }
    ).populate('tags');

    res.json(updatedLead);
  } catch (err) {
    res.status(500).json({ message: 'Failed to remove tag', error: err });
  }
});

// Import leads
router.post('/import', verifyToken, authorizeRoles('superadmin', 'subadmin'), upload.single('file'), importLeads);

// Export leads
router.get('/export', verifyToken, authorizeRoles('superadmin', 'subadmin'), exportLeads);

//agent routes
router.get('/my', verifyToken, authorizeRoles('agent'), getMyLeads);
router.put('/:id', verifyToken, authorizeRoles('agent'), updateAssignedLead);

// dashboard
router.get('/dashboard/stats', verifyToken, authorizeRoles('superadmin', 'subadmin'), getDashboardStats);
router.get('/dashboard/status-distribution', verifyToken, authorizeRoles('superadmin', 'subadmin'), getStatusDistribution);
router.get('/dashboard/agent-performance', verifyToken, authorizeRoles('superadmin', 'subadmin'), getAgentPerformance);

module.exports = router;
