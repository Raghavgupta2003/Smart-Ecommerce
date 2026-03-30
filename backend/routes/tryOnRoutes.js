const express = require("express");

const {
  uploadUserImage,
  generateTryOnPreview,
  saveTryOnResult,
  getMyTryOnResults,
} = require("../controllers/tryOnController");
const { protect, authorize } = require("../middleware/authMiddleware");
const { uploadTryOnImage } = require("../middleware/uploadMiddleware");

const router = express.Router();

router.post(
  "/upload-image",
  protect,
  authorize("user"),
  uploadTryOnImage.single("userImage"),
  uploadUserImage
);
router.post("/preview", protect, authorize("user"), generateTryOnPreview);
router.post("/save", protect, authorize("user"), saveTryOnResult);
router.get("/my", protect, authorize("user"), getMyTryOnResults);

module.exports = router;
