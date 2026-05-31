const Todo = require("../models/Todo");
const redis = require("../redis");

/// GET ALL
exports.getAllTodos = async (req, res) => {
  try {
    const cacheKey = "todos:all";

    const cache = await redis.get(cacheKey);

    if (cache) {
      console.log("GET ALL => REDIS");

      return res.json(JSON.parse(cache));
    }

    const todos = await Todo.find()
      .sort({
        dateTime: -1,
      })
      .lean();

    await redis.set(cacheKey, JSON.stringify(todos), "EX", 300);

    console.log("GET ALL => MONGODB");

    res.json(todos);
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};

/// GET BY ID
exports.getTodoById = async (req, res) => {
  try {
    const id = req.params.id;

    const cacheKey = `todo:${id}`;

    const cache = await redis.get(cacheKey);

    if (cache) {
      console.log("GET BY ID => REDIS");

      return res.json(JSON.parse(cache));
    }

    const todo = await Todo.findById(id).lean();

    if (!todo) {
      return res.status(404).json({
        message: "Todo not found",
      });
    }

    await redis.set(cacheKey, JSON.stringify(todo), "EX", 300);

    console.log("GET BY ID => MONGODB");

    res.json(todo);
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};

/// CREATE
exports.createTodo = async (req, res) => {
  try {
    const todo = await Todo.create({
      ...req.body,
      dateTime: Date.now(),
    });

    await redis.del("todos:all");

    res.status(201).json(todo);
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};

/// UPDATE
exports.updateTodo = async (req, res) => {
  try {
    const todo = await Todo.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });

    if (!todo) {
      return res.status(404).json({
        message: "Todo not found",
      });
    }

    await redis.del("todos:all");

    await redis.del(`todo:${req.params.id}`);

    res.json(todo);
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};

/// DELETE
exports.deleteTodo = async (req, res) => {
  try {
    const todo = await Todo.findByIdAndDelete(req.params.id);

    if (!todo) {
      return res.status(404).json({
        message: "Todo not found",
      });
    }

    await redis.del("todos:all");

    await redis.del(`todo:${req.params.id}`);

    res.json({
      message: "Deleted successfully",
    });
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};
