const router = require("express").Router();
const controller = require("../controllers/complaintController");

router.post("/", controller.createComplaint);
router.get("/", controller.getAllComplaints);
router.get("/:id", controller.getComplaint);
router.put("/:id", controller.updateStatus);

module.exports = router;