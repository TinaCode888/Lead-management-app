const Lead = require('../models/Lead');
const User = require('../models/User');
const Tag = require('../models/Tag');
const xlsx = require('xlsx');

exports.removeTagFromLead = async (req, res) => {
  try {
    const { tagId } = req.body;
    const leadId = req.params.id;

    const updatedLead = await Lead.findByIdAndUpdate(
      leadId,
      { $pull: { tags: tagId } },
      { new: true }
    ).populate('tags');

    res.json(updatedLead);
  } catch (error) {
    res.status(500).json({ message: 'Failed to remove tag', error });
  }
};

// IMPORT Leads from Excel
exports.importLeads = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const leads = xlsx.utils.sheet_to_json(sheet);
    const createdBy = req.user?.id || null;

    const formattedLeads = await Promise.all(
      leads.map(async (lead) => {
        // Convert assignedTo email/name → user ID
        let assignedTo = null;
        if (lead.assignedTo) {
          const user = await User.findOne({ email: lead.assignedTo.trim() }); // or use name
          if (user) assignedTo = user._id;
        }

        // Convert tags from comma-separated string → array of ObjectIds
        let tagIds = [];
        if (typeof lead.tags === 'string') {
          const tagNames = lead.tags.split(',').map((tag) => tag.trim());

          tagIds = await Promise.all(
            tagNames.map(async (tagName) => {
              let tagDoc = await Tag.findOne({ name: tagName });
              if (!tagDoc) {
                tagDoc = new Tag({ name: tagName });
                await tagDoc.save();
              }
              return tagDoc._id;
            })
          );

          // Remove nulls (tags not found)
          tagIds = tagIds.filter((id) => id !== null);
        }

        return {
          name: lead.name || '',
          email: lead.email || '',
          phone: lead.phone || '',
          source: lead.source || '',
          status: ['New', 'Contacted', 'Qualified', 'Lost', 'Won'].includes(lead.status) ? lead.status : 'New',
          tags: tagIds,
          notes: [],
          createdBy,
          assignedTo,
        };
      })
    );

    await Lead.insertMany(formattedLeads);
    res.status(200).json({ message: 'Leads imported successfully', count: formattedLeads.length });
  } catch (err) {
    console.error('Error importing leads:', err);
    res.status(500).json({ message: 'Error importing leads', error: err.message });
  }
};

// EXPORT Leads to Excel
exports.exportLeads = async (req, res) => {
  try {
    const leads = await Lead.find().populate('tags', 'name').populate('assignedTo', 'name email').lean();

    const exportData = leads.map(lead => ({
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      source: lead.source,
      status: lead.status,
      tags: lead.tags.map(tag => tag.name).join(", "),
      assignedTo: lead.assignedTo ? lead.assignedTo.name : '', 
      createdAt: new Date(lead.createdAt).toLocaleString(),
      updatedAt: new Date(lead.updatedAt).toLocaleString()
    }));

    const worksheet = xlsx.utils.json_to_sheet(exportData);
    const workbook = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(workbook, worksheet, 'Leads');

    const buffer = xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    res.setHeader('Content-Disposition', 'attachment; filename="leads.xlsx"');
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.send(buffer);
  } catch (err) {
    console.error('Error exporting leads:', err);
    res.status(500).json({ message: 'Error exporting leads', error: err.message });
  }
};

// Get leads assigned to logged-in agent
exports.getMyLeads = async (req, res) => {
  try {
    const agentId = req.user.id; // Comes from decoded JWT

    const leads = await Lead.find({ assignedTo: agentId });

    res.status(200).json(leads);
  } catch (err) {
    console.error("Error fetching assigned leads:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// Update lead if assigned to logged-in agent
exports.updateAssignedLead = async (req, res) => {
  try {
    const agentId = req.user.id;
    const leadId = req.params.id;

    const lead = await Lead.findOne({ _id: leadId, assignedTo: agentId });

    if (!lead) {
      return res.status(403).json({ message: 'You are not authorized to update this lead' });
    }

    Object.assign(lead, req.body);
    await lead.save();

    res.json({ message: 'Lead updated successfully', lead });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error updating lead' });
  }
};


// dashboard
exports.getDashboardStats = async (req, res) => {
  try {
    const totalLeads = await Lead.countDocuments();
    const assignedLeads = await Lead.countDocuments({ assignedTo: { $ne: null } });
    const unassignedLeads = await Lead.countDocuments({ assignedTo: null });

    res.json({
      totalLeads,
      assignedLeads,
      unassignedLeads,
    });
  } catch (err) {
    console.error("Dashboard stats error:", err);
    res.status(500).json({ message: "Error getting dashboard stats" });
  }
};

exports.getStatusDistribution = async (req, res) => {
  try {
    const statusCounts = await Lead.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ]);

    res.json(statusCounts);
  } catch (err) {
    console.error("Status distribution error:", err);
    res.status(500).json({ message: "Error getting status distribution" });
  }
};

exports.getAgentPerformance = async (req, res) => {
  try {
    const performance = await Lead.aggregate([
      {
        $match: { assignedTo: { $ne: null } }
      },
      {
        $group: {
          _id: "$assignedTo",
          totalLeads: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "agent"
        }
      },
      {
        $unwind: "$agent"
      },
      {
        $project: {
          _id: 0,
          agentName: "$agent.name",
          totalLeads: 1
        }
      }
    ]);

    res.json(performance);
  } catch (err) {
    console.error("Agent performance error:", err);
    res.status(500).json({ message: "Error getting performance" });
  }
};
