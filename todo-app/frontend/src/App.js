import React, { useState, useEffect } from 'react';
import './App.css';

const API_URL = process.env.REACT_APP_API_URL || '/api';

function App() {
  const [todos, setTodos] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/todos`);
      const data = await res.json();
      setTodos(data);
    } catch (err) {
      setError('Failed to connect to backend. Make sure the server is running.');
    } finally {
      setLoading(false);
    }
  };

  const addTodo = async () => {
    if (!input.trim()) return;
    try {
      const res = await fetch(`${API_URL}/todos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: input.trim() }),
      });
      const newTodo = await res.json();
      setTodos([newTodo, ...todos]);
      setInput('');
    } catch (err) {
      setError('Failed to add todo.');
    }
  };

  const toggleTodo = async (id) => {
    try {
      const res = await fetch(`${API_URL}/todos/${id}`, { method: 'PUT' });
      const updated = await res.json();
      setTodos(todos.map(t => t._id === id ? updated : t));
    } catch (err) {
      setError('Failed to update todo.');
    }
  };

  const deleteTodo = async (id) => {
    try {
      await fetch(`${API_URL}/todos/${id}`, { method: 'DELETE' });
      setTodos(todos.filter(t => t._id !== id));
    } catch (err) {
      setError('Failed to delete todo.');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') addTodo();
  };

  const completedCount = todos.filter(t => t.completed).length;

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <div className="header-icon">✓</div>
          <h1>Todo App</h1>
          <p className="subtitle">Containerized with Docker & Kubernetes</p>
        </header>

        {error && (
          <div className="error-banner">
            <span>⚠️ {error}</span>
            <button onClick={() => setError('')}>✕</button>
          </div>
        )}

        <div className="stats-bar">
          <span className="stat">
            <span className="stat-number">{todos.length}</span> Total
          </span>
          <span className="stat">
            <span className="stat-number completed-num">{completedCount}</span> Done
          </span>
          <span className="stat">
            <span className="stat-number pending-num">{todos.length - completedCount}</span> Pending
          </span>
        </div>

        <div className="input-section">
          <input
            type="text"
            className="todo-input"
            placeholder="What needs to be done?"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button className="add-btn" onClick={addTodo}>
            <span>+</span> Add
          </button>
        </div>

        <div className="todo-list">
          {loading ? (
            <div className="loading">
              <div className="spinner"></div>
              <p>Loading todos...</p>
            </div>
          ) : todos.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <p>No todos yet. Add one above!</p>
            </div>
          ) : (
            todos.map(todo => (
              <div key={todo._id} className={`todo-item ${todo.completed ? 'completed' : ''}`}>
                <button
                  className={`checkbox ${todo.completed ? 'checked' : ''}`}
                  onClick={() => toggleTodo(todo._id)}
                  aria-label="Toggle todo"
                >
                  {todo.completed && '✓'}
                </button>
                <span className="todo-title">{todo.title}</span>
                <span className="todo-date">
                  {new Date(todo.createdAt).toLocaleDateString()}
                </span>
                <button
                  className="delete-btn"
                  onClick={() => deleteTodo(todo._id)}
                  aria-label="Delete todo"
                >
                  🗑
                </button>
              </div>
            ))
          )}
        </div>

        {todos.length > 0 && (
          <div className="progress-bar-container">
            <div
              className="progress-bar"
              style={{ width: `${(completedCount / todos.length) * 100}%` }}
            ></div>
          </div>
        )}

        <footer className="footer">
          <p>React · Node.js · MongoDB · Docker · Kubernetes</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
