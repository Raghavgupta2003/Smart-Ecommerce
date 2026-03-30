const Product = require("../models/productModel");
const { enrichProductWithPricing } = require("../utils/groceryPricing");

const buildProductFilter = (query) => {
  const filter = {};

  if (query.category) {
    filter.category = query.category.toLowerCase();
  }

  if (query.minRating) {
    filter.rating = { $gte: Number(query.minRating) };
  }

  if (query.search) {
    filter.name = { $regex: query.search, $options: "i" };
  }

  if (query.minPrice || query.maxPrice) {
    filter.price = {};

    if (query.minPrice) {
      filter.price.$gte = Number(query.minPrice);
    }

    if (query.maxPrice) {
      filter.price.$lte = Number(query.maxPrice);
    }
  }

  return filter;
};

const getSortOption = (sortBy) => {
  switch (sortBy) {
    case "price_asc":
      return { price: 1 };
    case "price_desc":
      return { price: -1 };
    case "rating_desc":
      return { rating: -1 };
    case "popularity_desc":
      return { soldCount: -1 };
    case "expiry_asc":
      return { expiryDate: 1 };
    case "newest":
    default:
      return { createdAt: -1 };
  }
};

const validateGroceryExpiry = ({ category, expiryDate }) => {
  if (category !== "grocery") {
    return null;
  }

  if (!expiryDate) {
    return "expiryDate is required for grocery products";
  }

  const parsed = new Date(expiryDate);
  if (Number.isNaN(parsed.getTime())) {
    return "expiryDate must be a valid date";
  }

  return null;
};

// @desc    Create product
// @route   POST /api/products
// @access  Private/Admin
const createProduct = async (req, res) => {
  try {
    const payload = {
      ...req.body,
      category: req.body.category ? req.body.category.toLowerCase() : req.body.category,
    };

    const expiryError = validateGroceryExpiry(payload);
    if (expiryError) {
      return res.status(400).json({
        success: false,
        message: expiryError,
      });
    }

    const product = await Product.create({
      ...payload,
      createdBy: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: enrichProductWithPricing(product),
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all products with filtering/sorting/pagination
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = buildProductFilter(req.query);
    const sort = getSortOption(req.query.sortBy);

    if (req.query.sortBy === "expiry_asc") {
      if (!filter.category) {
        filter.category = "grocery";
      }
      filter.expiryDate = { $ne: null };
    }

    const [products, total] = await Promise.all([
      Product.find(filter).sort(sort).skip(skip).limit(limit),
      Product.countDocuments(filter),
    ]);

    const enrichedProducts = products.map((product) => enrichProductWithPricing(product));

    if (req.query.sortBy === "expiry_asc") {
      enrichedProducts.sort((a, b) => {
        const aDays = a.pricing.daysToExpiry === null ? Number.POSITIVE_INFINITY : a.pricing.daysToExpiry;
        const bDays = b.pricing.daysToExpiry === null ? Number.POSITIVE_INFINITY : b.pricing.daysToExpiry;
        return aDays - bDays;
      });
    }

    res.status(200).json({
      success: true,
      count: enrichedProducts.length,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      data: enrichedProducts,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get single product by ID
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      data: enrichProductWithPricing(product),
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid product ID",
    });
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const incomingCategory = req.body.category
      ? req.body.category.toLowerCase()
      : product.category;

    const payload = {
      ...req.body,
      category: incomingCategory,
    };

    const expiryDate = req.body.expiryDate !== undefined ? req.body.expiryDate : product.expiryDate;
    const expiryError = validateGroceryExpiry({
      category: incomingCategory,
      expiryDate,
    });

    if (expiryError) {
      return res.status(400).json({
        success: false,
        message: expiryError,
      });
    }

    const updatedProduct = await Product.findByIdAndUpdate(req.params.id, payload, {
      returnDocument: "after",
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      data: enrichProductWithPricing(updatedProduct),
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    await Product.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid product ID",
    });
  }
};

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};
