const router = require("express").Router();
const multer = require("multer");
const cloudinary = require("cloudinary").v2;

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.API_KEY,
  api_secret: process.env.API_SECRET
});

const upload = multer({ dest: "uploads/" });

router.post("/", upload.single("image"), async (req,res)=>{
  const result = await cloudinary.uploader.upload(req.file.path);
  res.json({url: result.secure_url});
});

module.exports = router;