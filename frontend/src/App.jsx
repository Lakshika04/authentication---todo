import React, { useState, useEffect } from "react";
import axios from "axios";

const API_BASE = "http://localhost:5000"


const App = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState("");
  const [editTodoId, setEditTodoId] = useState(null);
  const [editText, setEditText] = useState("");

  // --- Check if user is already logged in ---
  useEffect(() => {
    const user = localStorage.getItem("user");
    if (user) setIsLoggedIn(true);
  }, []);

  // --- Fake Login ---
  // const handleLogin = (e) => {
  //   e.preventDefault();
  //   if (email === "test@gmail.com" && password === "1234") {
  //     localStorage.setItem("user", email);
  //     setIsLoggedIn(true);
  //     fetchTodos();
  //     alert("Login successful!");
  //   } else {
  //     alert("Invalid credentials!");
  //   }
  // };

  const handleLogin = async(e)=>{
    e.preventDefault();
    try {
      const response= await axios.post(`${API_BASE}/user/login`,{
        email: email,
        password: password
      })
      const token= response.data.token
      console.log(token)

      console.log(response.data.user)

      if (response.data.user) {
        localStorage.setItem("user",response.data.user.email)
        localStorage.setItem("token",token)
        setIsLoggedIn(true)
        fetchTodos();
      }
    } catch (error) {
      console.log(error)
    }
  }

  // --- Logout ---
  const handleLogout = () => {
    localStorage.removeItem("user");
    setIsLoggedIn(false);
    setTodos([]);
  };

  // --- Fetch Todos (Read) ---
  const fetchTodos = async () => {
    try {
      const res = await axios.get(`${API_BASE}/todo/todo`);
       console.log("Fetched todos:", res.data);
      setTodos(res.data.todoo);
    } catch (err) {
      console.error("Error fetching todos:", err);
    }
  };

  // --- Add Todo (Create) ---
  const addTodo = async () => {
    if (!newTodo.trim()) return alert("Please enter a todo");

    try {
      const res = await axios.post(`${API_BASE}/todo/add`, {
        title: newTodo,
        completed: false,
        description: newTodo,
      });
      // backend returns the created document in `newTodo`
      setTodos([...todos, res.data.newTodo]);
      setNewTodo("");
    } catch (err) {
      console.error("Error adding todo:", err);
    }
  };

  // --- Delete Todo (Delete) ---
  const deleteTodo = async (id) => {
    try {
      await axios.delete(`${API_BASE}/todo/${id}`);
      setTodos(todos.filter((todo) => todo._id !== id));
    } catch (err) {
      console.error("Error deleting todo:", err);
    }
  };

  // --- Edit Todo (Update) ---
  const startEdit = (id, title) => {
    setEditTodoId(id);
    setEditText(title);
  };

  const saveEdit = async (id) => {
    try {
      const res = await axios.put(`${API_BASE}/todo/${id}`, {
        title: editText,
        completed: false,
      });
      // controller returns the updated document in `updateTodo`
      setTodos(
        todos.map((todo) =>
          todo._id === id ? { ...todo, title: res.data.updateTodo.title } : todo
        )
      );
      setEditTodoId(null);
      setEditText("");
    } catch (err) {
      console.error("Error updating todo:", err);
    }
  };

  // --- Fetch todos on login ---
  useEffect(() => {
    if (isLoggedIn) fetchTodos();
  }, [isLoggedIn]);

  // --- If not logged in, show login page ---
  if (!isLoggedIn) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-2xl font-bold mb-4">Login to Continue</h2>
        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Email"
            className="border p-2 mb-2 w-60"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          /><br />
          <input
            type="password"
            placeholder="Password"
            className="border p-2 mb-4 w-60"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          /><br />
          <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">
            Login
          </button>
        </form>
      </div>
    );
  }

  // --- Todo Page ---
  return (
    <div className="p-6 max-w-lg mx-auto">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Welcome, {localStorage.getItem("user")}</h2>
        <button onClick={handleLogout} className="bg-red-500 text-white px-3 py-1 rounded">
          Logout
        </button>
      </div>

      {/* Add Todo */}
      <div className="mb-4">
        <input
          className="border p-2 w-60 mr-2"
          type="text"
          placeholder="Enter new todo..."
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
        />
        <button className="bg-green-500 text-white px-3 py-2 rounded" onClick={addTodo}>
          Add
        </button>
      </div>

      {/* Todo List */}
      <ul>
        {todos.map((todo) => (
          <li
            key={todo._id}
            className="border p-2 mb-2 rounded flex justify-between items-center"
          >
            {editTodoId === todo._id ? (
              <>
                <input
                  className="border p-1 mr-2 flex-1"
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                />
                <button
                  className="bg-blue-500 text-white px-2 py-1 rounded mr-1"
                  onClick={() => saveEdit(todo._id)}
                >
                  Save
                </button>
                <button
                  className="bg-gray-400 text-white px-2 py-1 rounded"
                  onClick={() => setEditTodoId(null)}
                >
                  Cancel
                </button>
              </>
            ) : (
              <>
                <span>{todo.title}</span>
                <div>
                  <button
                    className="bg-yellow-500 text-white px-2 py-1 rounded mr-2"
                    onClick={() => startEdit(todo._id, todo.title)}
                  >
                    Edit
                  </button>
                  <button
                    className="bg-red-500 text-white px-2 py-1 rounded"
                    onClick={() => deleteTodo(todo._id)}
                  >
                    Delete
                  </button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default App;