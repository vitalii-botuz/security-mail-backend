const controller = require('../core/controllers/ChatController');
const { Router } = require("express");

const router = Router();

router.get("/", controller.getChats);
router.get("/:id", controller.getChatById);
router.get("/chats/:userId", controller.getChatsByUser);

router.post("/", controller.addChat);
router.put("/:id", controller.updateChat);
router.delete("/:id", controller.removeChat);

module.exports = router;