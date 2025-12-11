const express = require("express");
const router = express.Router();
const { verifyAccessToken } = require("../middleware/authMiddleware");

const { getTodos, addTodo, updateTodo, deleteTodo } =
  require("../controllers/todoController");

router.use(verifyAccessToken);

router.get("/", getTodos);
router.post("/", addTodo);
router.put("/:id", updateTodo);
router.delete("/:id", deleteTodo);

module.exports = router;
