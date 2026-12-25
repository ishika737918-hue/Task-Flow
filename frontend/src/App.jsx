import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  const API = "http://localhost:5000/api/tasks";

  // Fetch tasks from backend
  const fetchTasks = async () => {
    try {
      const response = await fetch(API);
      const data = await response.json();
      setTasks(data);
    } catch (error) {
      alert("Unable to connect to backend!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Add task
  const addTask = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      alert("Please enter task title");
      return;
    }

    try {
      const response = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
       body: JSON.stringify({
  title,
  description,
  priority,
  dueDate: dueDate || null,
  status: "Pending",

        }),
      });

      if (!response.ok) throw new Error("Failed to add task");


      setTitle("");
      setDescription("");
      setPriority("Medium");
      setDueDate("");
      fetchTasks();
    } catch (error) {
      alert(error.message);
    }
  };

  // Update task status
  const updateStatus = async (id, status) => {
    try {
      const response = await fetch(`${API}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) throw new Error("Failed to update task");

      fetchTasks();
    } catch (error) {
      alert(error.message);
    }
  };
  // Update task due date
const updateDueDate = async (id, dueDate) => {
  try {
    const response = await fetch(`${API}/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ dueDate }),
    });

    if (!response.ok) {
      throw new Error("Failed to update due date");
    }

    fetchTasks();
  } catch (error) {
    alert(error.message);
  }
};

  // Delete task
  const deleteTask = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;

    try {
      const response = await fetch(`${API}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete task");

      fetchTasks();
    } catch (error) {
      alert(error.message);
    }
  };

  const filteredTasks = tasks.filter((task) => {
  const matchesSearch = task.title
    .toLowerCase()
    .includes(search.toLowerCase());

  const matchesStatus =
    filterStatus === "All" || task.status === filterStatus;

  return matchesSearch && matchesStatus;
});

  const pendingTasks = tasks.filter(
    (task) => task.status === "Pending"
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  return (
    <div className="app">
      <h1>TaskFlow</h1>
      <p>Manage your tasks efficiently</p>

      <div className="dashboard">
        <div className="stat-card">
          <h3>Total Tasks</h3>
          <h2>{tasks.length}</h2>
        </div>

        <div className="stat-card">
          <h3>Pending Tasks</h3>
          <h2>{pendingTasks}</h2>
        </div>

        <div className="stat-card">
          <h3>Completed Tasks</h3>
          <h2>{completedTasks}</h2>
        </div>
      </div>

      <form onSubmit={addTask} className="task-form">
        <h2>Add New Task</h2>

        <input
          type="text"
          placeholder="Task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <input
          type="text"
          placeholder="Task description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <input
  type="date"
  value={dueDate}
  onChange={(e) => setDueDate(e.target.value)}
/>
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
        >
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>

        <button type="submit">Add Task</button>
      </form>

      <input
        type="text"
        placeholder="Search tasks..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="filter-buttons">
  <button onClick={() => setFilterStatus("All")}>All</button>
  <button onClick={() => setFilterStatus("Pending")}>Pending</button>
  <button onClick={() => setFilterStatus("In Progress")}>In Progress</button>
  <button onClick={() => setFilterStatus("Completed")}>Completed</button>
</div>
      <h2>My Tasks</h2>

      {loading ? (  
        <p>Loading tasks...</p>
      ) : filteredTasks.length === 0 ? (
        <p>No tasks found. Add your first task!</p>
      ) : (
        filteredTasks.map((task) => (
          <div className="task-card" key={task._id}>
            <h3>{task.title}</h3>
            <p>{task.description}</p>
            <p>Priority: {task.priority}</p>
           <input
  type="date"
  value={task.dueDate ? task.dueDate.slice(0, 10) : ""}
  onChange={(e) => updateDueDate(task._id, e.target.value)}
/>

            <select
              value={task.status}
              onChange={(e) => updateStatus(task._id, e.target.value)}
            >
              <option>Pending</option>
              <option>In Progress</option>
              <option>Completed</option>
            </select>

            <button onClick={() => deleteTask(task._id)}>
              Delete
            </button>
          </div>
        ))
      )}
    </div>
  );
}

export default App;
