const Product = require("../models/productModel");
const TryOnResult = require("../models/tryOnResultModel");

const FIXED_PREVIEW_IMAGE_URL = "/img/try-on.jpg";

// @desc    Upload user image for try-on
// @route   POST /api/tryon/upload-image
// @access  Private (User)
const uploadUserImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Image file is required",
      });
    }

    const relativePath = `/uploads/tryon/users/${req.file.filename}`;

    return res.status(201).json({
      success: true,
      message: "Image uploaded successfully",
      data: {
        imageUrl: relativePath,
        relativePath,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Generate mock try-on preview
// @route   POST /api/tryon/preview
// @access  Private (User)
const generateTryOnPreview = async (req, res) => {
  try {
    const { userImageUrl, productId } = req.body;

    if (!userImageUrl || !productId) {
      return res.status(400).json({
        success: false,
        message: "userImageUrl and productId are required",
      });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Fashion product not found",
      });
    }

    if (product.category !== "fashion") {
      return res.status(400).json({
        success: false,
        message: "Virtual try-on is only available for fashion products",
      });
    }

    if (!product.imageUrl) {
      return res.status(400).json({
        success: false,
        message: "Selected fashion product does not have an image",
      });
    }

    const previewPayload = {
      userImageUrl,
      productImageUrl: product.imageUrl,
      previewImageUrl: FIXED_PREVIEW_IMAGE_URL,
      metadata: {
        position: {
          top: 18,
          left: 22,
          width: 56,
        },
        scale: 1,
      },
      confidence: 0.72,
      engine: "mock-v1",
    };

    return res.status(200).json({
      success: true,
      message: "Mock try-on preview generated",
      data: {
        product: {
          _id: product._id,
          name: product.name,
          imageUrl: product.imageUrl,
        },
        preview: previewPayload,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Save try-on result
// @route   POST /api/tryon/save
// @access  Private (User)
const saveTryOnResult = async (req, res) => {
  try {
    const { productId, userImageUrl, productImageUrl, previewImageUrl, metadata, confidence, engine } = req.body;

    if (!productId || !userImageUrl || !productImageUrl || !previewImageUrl) {
      return res.status(400).json({
        success: false,
        message: "productId, userImageUrl, productImageUrl and previewImageUrl are required",
      });
    }

    const product = await Product.findById(productId);
    if (!product || product.category !== "fashion") {
      return res.status(400).json({
        success: false,
        message: "Valid fashion product is required",
      });
    }

    const saved = await TryOnResult.create({
      user: req.user.id,
      product: productId,
      userImageUrl,
      productImageUrl,
      previewImageUrl: FIXED_PREVIEW_IMAGE_URL,
      metadata,
      confidence,
      engine,
    });

    return res.status(201).json({
      success: true,
      message: "Try-on result saved successfully",
      data: saved,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get my try-on history
// @route   GET /api/tryon/my
// @access  Private (User)
const getMyTryOnResults = async (req, res) => {
  try {
    const results = await TryOnResult.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .populate("product", "name imageUrl price category");

    return res.status(200).json({
      success: true,
      count: results.length,
      data: results,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  uploadUserImage,
  generateTryOnPreview,
  saveTryOnResult,
  getMyTryOnResults,
};
