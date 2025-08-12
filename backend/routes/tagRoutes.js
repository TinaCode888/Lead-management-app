const express = require("express");
const router = express.Router();
const Tag = require("../models/Tag");

// Create a new tag
router.post("/", async (req, res) => {
  try {
    const { name } = req.body;
    const existing = await Tag.findOne({ name });
    if (existing) return res.status(409).json({ message: "Tag already exists" });

    const tag = new Tag({ name });
    await tag.save();
    res.status(201).json(tag);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all tags
router.get("/", async (req, res) => {
  try {
    const tags = await Tag.find();
    res.json(tags);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
