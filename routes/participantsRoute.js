const controller = require('../core/controllers/ParticipantController');
const { Router } = require("express");

const router = Router();

router.get("/", controller.getParticipants);
router.get("/chat/:chatId", controller.getParticipantsByChat);
router.get("/:chatId/:userId", controller.getParticipant);
router.get("/user/:userId", controller.getUserChats);

router.post("/", controller.addParticipant);
router.delete("/delete", controller.removeParticipant);

module.exports = router;