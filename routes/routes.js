const express = require("express");

const router = express.Router();

const todo = require("../controllers/todoController");

router.get("/", todo.getAllTodos);

router.get("/:id", todo.getTodoById);

router.post("/", todo.createTodo);

router.put("/:id", todo.updateTodo);

router.delete("/:id", todo.deleteTodo);

module.exports = router;
