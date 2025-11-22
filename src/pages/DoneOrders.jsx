import { useState, useEffect } from "react";
import "../Home.scss";

export default function DoneOrders() {
  const [orders, setOrders] = useState([]);
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null); // Для просмотра прикреплённых файлов

  useEffect(() => {
    const saved = localStorage.getItem("doneOrders");
    if (saved) setOrders(JSON.parse(saved));
  }, []);

  const doneOrders = orders.filter((o) => o.statusAll === true);

  const monthNames = [
    "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
    "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"
  ];

  const formatSum = (value) =>
    (!value && value !== 0 ? "—" : Number(value).toLocaleString("ru-RU"));

  const totalProfit = doneOrders.reduce(
    (sum, o) => sum + parseFloat(o.price || 0),
    0
  );

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const monthlyProfit = doneOrders
    .filter((o) => {
      if (!o.dateDone) return false;
      const d = new Date(o.dateDone);
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
    })
    .reduce((sum, o) => sum + Number(o.price || 0), 0);

  return (
    <div className="home-container">
      <h1>✅ Выполненные заказы</h1>

      {doneOrders.length === 0 ? (
        <p style={{ textAlign: "center", color: "#ccc" }}>
          Нет выполненных заказов
        </p>
      ) : (
        doneOrders.map((order) => {
          const monthName = order.dateDone
            ? monthNames[new Date(order.dateDone).getMonth()]
            : "—";

          return (
            <div className="order-card" key={order.id}>
              <div className="order-info">
                <h2>{order.title}</h2>
                <p>Тип: {order.type || "—"}</p>
                <p>Кол-во: {order.quantity || "—"}</p>
                <p>
                  Дата: {order.dateAccepted} → {order.dateDone || "—"}
                </p>
                <p>📅 Месяц выполнения: {monthName}</p>
                <p>💰 Сумма заказа: {formatSum(order.price)} сум</p>
                <p>Метод: {order.paymentMethod || "—"}</p>
                <p>💼 Заклад: {formatSum(order.deposit)}</p>
                <p>📉 Расход: {formatSum(order.expense)}</p>

                {/* Чек */}
                {order.receipt && (
                  <img
                    src={order.receipt}
                    alt="Чек"
                    className="receipt-img"
                    onClick={() => setSelectedReceipt(order.receipt)}
                  />
                )}

              {/* 🔹 Прикреплённые файлы этапов (горизонтально) */}
{order.files && (
  <div className="order-files-row" style={{ display: "flex", gap: "0.5rem", marginTop: "0.5rem", flexWrap: "wrap" }}>
    {Object.entries(order.files).map(([stage, file]) => {
      if (!file) return null;
      return (
        <div key={stage} style={{ textAlign: "center" }}>
          <strong style={{ display: "block", fontSize: "0.75rem" }}>
            {stage.charAt(0).toUpperCase() + stage.slice(1)}
          </strong>
          <img
            src={file}
            alt={stage}
            style={{
              width: "100px",
              borderRadius: "6px",
              cursor: "pointer",
              marginTop: "0.25rem",
            }}
            onClick={() => setSelectedFile(file)}
          />
        </div>
      );
    })}
  </div>
)}

              </div>
            </div>
          );
        })
      )}

      {/* 📊 Блок прибыли */}
      <div className="profit-summary">
        <h2>📆 Прибыль за месяц: {formatSum(monthlyProfit)} сум</h2>
        <h2>📊 Общая прибыль: {formatSum(totalProfit)} сум</h2>
      </div>

      {/* Модалки */}
      {selectedReceipt && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedReceipt(null)}
        >
          <div onClick={(e) => e.stopPropagation()} style={{ position: "relative" }}>
            <img
              src={selectedReceipt}
              alt="Чек"
              style={{ maxHeight: "90vh", maxWidth: "90vw", borderRadius: "8px" }}
            />
            <button
              style={{
                position: "absolute",
                top: "-10px",
                right: "-10px",
                background: "#fff",
                borderRadius: "50%",
                border: "none",
                padding: "5px 10px",
                cursor: "pointer",
                fontWeight: "bold",
              }}
              onClick={() => setSelectedReceipt(null)}
            >
              ✖
            </button>
          </div>
        </div>
      )}

      {selectedFile && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedFile(null)}
        >
          <div onClick={(e) => e.stopPropagation()} style={{ position: "relative" }}>
            <img
              src={selectedFile}
              alt="Файл этапа"
              style={{ maxHeight: "90vh", maxWidth: "90vw", borderRadius: "8px" }}
            />
            <button
              style={{
                position: "absolute",
                top: "-10px",
                right: "-10px",
                background: "#fff",
                borderRadius: "50%",
                border: "none",
                padding: "5px 10px",
                cursor: "pointer",
                fontWeight: "bold",
              }}
              onClick={() => setSelectedFile(null)}
            >
              ✖
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
