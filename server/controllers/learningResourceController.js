const LearningResource = require("../models/LearningResource");

const categories = [
  "Documentation",
  "Tutorials",
  "Coding Guidelines",
  "Project Setup",
  "Tools & Technologies",
  "Interview Preparation",
];

const resourceTypes = [
  "Article",
  "Video",
  "Document",
  "Website",
  "Text",
];

// Convert incoming values to boolean
const parseBoolean = (value, defaultValue = false) => {
  if (value === undefined || value === null) {
    return defaultValue;
  }

  return value === true || value === "true";
};

// Escape special regex characters
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// Get resources
const getLearningResources = async (req, res) => {
  try {
    const filter = {};

    // Intern can only see published resources
    if (req.user.role === "Intern") {
      filter.isPublished = true;
    }

    if (req.query.category) {
      filter.category = req.query.category;
    }

    if (req.query.resourceType) {
      filter.resourceType = req.query.resourceType;
    }

    if (req.query.search) {
      const search = escapeRegex(req.query.search.trim());

      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
      ];
    }

    // Admin can optionally filter by publication status
    if (
      req.user.role === "Admin" &&
      req.query.isPublished !== undefined
    ) {
      filter.isPublished = parseBoolean(req.query.isPublished);
    }

    const resources = await LearningResource.find(filter)
      .populate("createdBy", "fullName")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: resources.length,
      resources,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch learning resources",
      error: error.message,
    });
  }
};

// Get resource categories
const getResourceCategories = async (req, res) => {
  res.status(200).json({
    success: true,
    categories,
  });
};

// Add resource (Admin only)
const createLearningResource = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      resourceType,
      url,
      content,
      isPublished,
    } = req.body;

    if (!title || !description || !category || !resourceType) {
      return res.status(400).json({
        success: false,
        message: "Title, description, category and resource type are required.",
      });
    }

    if (!categories.includes(category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid resource category.",
      });
    }

    if (!resourceTypes.includes(resourceType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid resource type.",
      });
    }

    if (resourceType !== "Text" && !url) {
      return res.status(400).json({
        success: false,
        message: "Resource URL is required.",
      });
    }

    const resource = await LearningResource.create({
      title,
      description,
      category,
      resourceType,
      url: url || "",
      content: content || "",
      isPublished: parseBoolean(isPublished),
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Learning resource added successfully.",
      resource,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create learning resource",
      error: error.message,
    });
  }
};

// Update resource (Admin only)
const updateLearningResource = async (req, res) => {
  try {
    const resource = await LearningResource.findById(req.params.id);

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: "Learning resource not found.",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "category",
      "resourceType",
      "url",
      "content",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        resource[field] = req.body[field];
      }
    });

    if (req.body.isPublished !== undefined) {
      resource.isPublished = parseBoolean(req.body.isPublished);
    }

    await resource.save();

    res.status(200).json({
      success: true,
      message: "Learning resource updated successfully.",
      resource,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update learning resource",
      error: error.message,
    });
  }
};

// Delete resource (Admin only)
const deleteLearningResource = async (req, res) => {
  try {
    const resource = await LearningResource.findById(req.params.id);

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: "Learning resource not found.",
      });
    }

    await resource.deleteOne();

    res.status(200).json({
      success: true,
      message: "Learning resource deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete learning resource",
      error: error.message,
    });
  }
};

module.exports = {
  getLearningResources,
  getResourceCategories,
  createLearningResource,
  updateLearningResource,
  deleteLearningResource,
};