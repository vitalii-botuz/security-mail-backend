const controller = require('../core/controllers/MessagesController');
const { Router } = require("express");

const router = Router();

router.get("/", controller.getMessages);
router.get("/:chatId", controller.getMessagesByChat);
router.get("/message/:id", controller.getMessageById);

router.post("/", controller.addMessage);
router.put("/:id", controller.updateMessage);
router.delete("/:id", controller.removeMessage);

router.patch("/read/:id", controller.markMessageAsRead);

module.exports = router;