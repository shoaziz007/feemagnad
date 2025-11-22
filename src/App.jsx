import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";

import Home from "./pages/Home";
import DoneOrders from "./pages/DoneOrders";
import PendingOrders from "./pages/PendingOrders";
import TaskFilters from "./pages/TaskFilters"; // твоя статистика прибыли

import "./Home.scss";

export default function App() {
  const [orders, setOrders] = useState(() => {
    const saved = localStorage.getItem("orders");
    return saved ? JSON.parse(saved) : [];
  });

  // сохраняем в localStorage при изменении
  useEffect(() => {
    localStorage.setItem("orders", JSON.stringify(orders));
  }, [orders]);

  return (
    <Router>
      <nav className="task-filters">
  {/* Логотип слева */}
  <div className="logo-container">
    <img src="/fremagnad.png" alt="Логотип" className="logo" />
  </div> 
        <Link to="/" className="filter-button active">
          <span className="emoji">🏠</span> Все
        </Link>
        <Link to="/done" className="filter-button">
          <span className="emoji">✅</span> Выполненные
        </Link>
        <Link to="/pending" className="filter-button">
          <span className="emoji">⏳</span> Невыполненные
        </Link>
        <Link to="/profit" className="filter-button">
          <span className="emoji">💰</span> Общая прибыль
        </Link>
      </nav>

      <Routes>
        <Route path="/" element={<Home orders={orders} setOrders={setOrders} />} />
<Route path="/done" element={<DoneOrders orders={orders} />} />
<Route path="/pending" element={<PendingOrders orders={orders} />} />
<Route path="/profit" element={<TaskFilters orders={orders} />} />
      </Routes>
    </Router>
  );
}
