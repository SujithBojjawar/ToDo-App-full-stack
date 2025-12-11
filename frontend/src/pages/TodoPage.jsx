import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import { FiPlus, FiTrash, FiEdit } from "react-icons/fi";
import { format } from "date-fns";

export default function TodoPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState("");
  const [editId, setEditId] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());

  useEffect(() => {
    if (!user) navigate("/");
  }, [user]);

  const fetchTodos = async () => {
    const res = await api.get("/todos");
    setTodos(res.data);
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  const handleSubmit = async () => {
    if (!title.trim()) return;

    const taskDate = format(selectedDate, "yyyy-MM-dd");

    if (editId) {
      const res = await api.put(`/todos/${editId}`, { title, taskDate });
      setTodos(prev => prev.map(t => (t.id === editId ? res.data : t)));
      setEditId(null);
    } else {
      const res = await api.post("/todos", { title, taskDate });
      setTodos(prev => [...prev, res.data]);
    }

    setTitle("");
  };

  const deleteTodo = async (id) => {
    await api.delete(`/todos/${id}`);
    setTodos(prev => prev.filter(t => t.id !== id));
  };

  const toggleTodo = async (todo) => {
    const res = await api.put(`/todos/${todo.id}`, {
      completed: !todo.completed,
      taskDate: todo.taskDate
    });

    setTodos(prev => prev.map(t => (t.id === todo.id ? res.data : t)));
  };

  const startEdit = (todo) => {
    setEditId(todo.id);
    setTitle(todo.title);
    setSelectedDate(new Date(todo.taskDate));
  };

  const filteredTodos = todos.filter(
    t => t.taskDate === format(selectedDate, "yyyy-MM-dd")
  );

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div style={styles.page}>
      {/* NAVBAR */}
      <nav style={styles.nav}>
        <h2 style={styles.logo}>✨ MyTasks Pro</h2>
        <div style={styles.navRight}>
          <span>Hi, {user?.name}</span>
          <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
        </div>
      </nav>

      {/* TWO COLUMN LAYOUT */}
      <div style={styles.layout}>
        
        {/* LEFT SIDE - TASK INPUT */}
        <div style={styles.left}>
          <h3>Add Task</h3>

          <div style={styles.inputRow}>
            <input
              type="text"
              placeholder="Task name..."
              style={styles.input}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <button onClick={handleSubmit} style={styles.addBtn}>
              <FiPlus size={22} />
            </button>
          </div>

          <h3 style={{ marginTop: "20px" }}>Tasks on {format(selectedDate, "dd MMM yyyy")}</h3>

          <ul style={styles.list}>
            {filteredTodos.map(todo => (
              <li key={todo.id} style={styles.item}>
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={() => toggleTodo(todo)}
                />

                <span
                  style={{
                    flex: 1,
                    marginLeft: "10px",
                    textDecoration: todo.completed ? "line-through" : "none"
                  }}
                >
                  {todo.title}
                </span>

                <FiEdit size={20} style={styles.iconEdit} onClick={() => startEdit(todo)} />
                <FiTrash size={20} style={styles.iconDelete} onClick={() => deleteTodo(todo.id)} />
              </li>
            ))}
          </ul>
        </div>

        {/* RIGHT SIDE - CALENDAR */}
        <div style={styles.right}>
          <Calendar
            onChange={setSelectedDate}
            value={selectedDate}
          />
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    height: "100vh",
    background: "linear-gradient(135deg,#2a5298,#1e3c72)",
    color: "white",
  },

  nav: {
    height: "70px",
    background: "rgba(0,0,0,0.2)",
    backdropFilter: "blur(10px)",
    padding: "0 30px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },

  layout: {
    display: "flex",
    height: "calc(100vh - 70px)"
  },

  left: {
    flex: 1,
    padding: "40px",
    borderRight: "2px solid rgba(255,255,255,0.2)"
  },

  right: {
    flex: 1,
    display: "flex",
    justifyContent: "center",
    alignItems: "center"
  },

  inputRow: {
    display: "flex",
    gap: "10px"
  },

  input: {
    flex: 1,
    padding: "12px",
    borderRadius: "10px",
    border: "none",
    outline: "none",
    fontSize: "16px"
  },

  addBtn: {
    background: "#4CAF50",
    border: "none",
    borderRadius: "10px",
    width: "50px",
    height: "50px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    cursor: "pointer"
  },

  list: {
    listStyle: "none",
    padding: 0,
    marginTop: "10px"
  },

  item: {
    display: "flex",
    alignItems: "center",
    background: "rgba(255,255,255,0.1)",
    padding: "12px",
    borderRadius: "10px",
    marginBottom: "10px"
  },

  iconEdit: {
    cursor: "pointer",
    marginRight: "15px",
    color: "#ffa726"
  },

  iconDelete: {
    cursor: "pointer",
    color: "#ff4d4d"
  }
};
