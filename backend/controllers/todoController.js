const db = require("../config/db");

const getTodos = async (req, res) => {
  try {
    const [rows] = await db.query(
     "SELECT * FROM todos WHERE userId = ? ORDER BY taskDate ASC",
      [req.user.id]
    );

    res.json(rows);
  } catch (err) {
    console.error("getTodos error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

const addTodo = async (req, res) => {
  try {
    const { title, taskDate } = req.body; // taskDate added!

    const [result] = await db.query(
      "INSERT INTO todos (title, completed, userId, taskDate) VALUES (?, ?, ?, ?)",
      [title, 0, req.user.id, taskDate]
    );

    res.json({
      id: result.insertId,
      title,
      completed: 0,
      userId: req.user.id,
      taskDate
    });

  } catch (err) {
    console.error("addTodo error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

const updateTodo = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, completed, taskDate } = req.body;

    const [rows] = await db.query(
      "SELECT * FROM todos WHERE id = ? AND userId = ?",
      [id, req.user.id]
    );

    if (!rows.length) return res.status(404).json({ message: "Todo not found" });

    const old = rows[0];

    const newTitle = title !== undefined ? title : old.title;
    const newCompleted = completed !== undefined ? completed : old.completed;
    const newTaskDate = taskDate !== undefined ? taskDate : old.taskDate;

    await db.query(
      "UPDATE todos SET title = ?, completed = ?, taskDate = ? WHERE id = ? AND userId = ?",
      [newTitle, newCompleted, newTaskDate, id, req.user.id]
    );

    res.json({
      id: Number(id),
      title: newTitle,
      completed: newCompleted,
      taskDate: newTaskDate
    });

  } catch (err) {
    console.error("updateTodo error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


const deleteTodo = async (req, res) => {
  const { id } = req.params;

  await db.query("DELETE FROM todos WHERE id = ? AND userId = ?", [
    id,
    req.user.id
  ]);

  res.json({ message: "Todo deleted" });
};

module.exports = { getTodos, addTodo, updateTodo, deleteTodo };
