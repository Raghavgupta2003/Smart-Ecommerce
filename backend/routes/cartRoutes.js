const express = require("express");

const {
  getMyCart,
  addItemToCart,
  updateCartItemQuantity,
  removeItemFromCart,
  clearCart,
} = require("../controllers/cartController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", protect, getMyCart);
router.delete("/", protect, clearCart);

router.post("/items", protect, addItemToCart);
router.put("/items/:productId", protect, updateCartItemQuantity);
router.delete("/items/:productId", protect, removeItemFromCart);

module.exports = router;
