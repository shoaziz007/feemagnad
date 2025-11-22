import { useState, useEffect } from "react";
import "../Home.scss";

export default function PendingOrders() {
  const [orders, setOrders] = useState([]);
  const [selectedReceipt, setSelectedReceipt] = useState(null); // выбранный чек для просмотра

  useEffect(() => {
    const saved = localStorage.getItem("orders");
    if (saved) setOrders(JSON.parse(saved));
  }, []);

const pendingOrders = orders.filter((o) => o.statusAll !== true);

  const monthNames = [
    "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
    "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"
  ];

  const formatSum = (value) => (!value && value !== 0 ? "—" : Number(value).toLocaleString("ru-RU"));

  const totalPending = pendingOrders.reduce((sum, o) => sum + parseFloat(o.price || 0), 0);

  return (
    <div className="home-container">
      <h1>⏳ Невыполненные заказы</h1>

      {pendingOrders.length === 0 ? (
        <p style={{ textAlign: "center", color: "#ccc" }}>Все заказы выполнены!</p>
      ) : (
        pendingOrders.map((order) => {
          const monthName = order.dateAccepted ? monthNames[new Date(order.dateAccepted).getMonth()] : "—";

          return (
            <div className="order-card" key={order.id}>
              <div className="order-info">
                <h2>{order.title}</h2>
                <p>Тип: {order.type || "—"}</p>
                <p>Кол-во: {order.quantity || "—"}</p>
                <p>Дата: {order.dateAccepted} → {order.dateDone || "—"}</p>
                <p>📅 Месяц создания: {monthName}</p>
                <p>💰 Потенциал: {formatSum(order.price)} сум</p>
                <p>Метод: {order.paymentMethod || "—"}</p>
                <p>💼 Заклад: {formatSum(order.deposit)}</p>
                <p>📉 Расход: {formatSum(order.expense)}</p>

                {/* Чек */}
                {order.receipt && (
                  <img
                    src={order.receipt}
                    alt="Чек"
                    style={{
                      width: "120px",
                      borderRadius: "8px",
                      marginTop: "0.5rem",
                      cursor: "pointer"
                    }}
                    onClick={() => setSelectedReceipt(order.receipt)}
                  />
                )}
              </div>
            </div>
          );
        })
      )}

      <div className="profit-summary">
        <h2>📊 Потенциальная прибыль: {formatSum(totalPending)} сум</h2>
      </div>

      {/* МОДАЛ ДЛЯ ПРОСМОТРА ЧЕКА */}
      {selectedReceipt && (
        <div
          className="modal-overlay"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0,0,0,0.7)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 999
          }}
          onClick={() => setSelectedReceipt(null)}
        >
          <div
            style={{ position: "relative" }}
            onClick={(e) => e.stopPropagation()}
          >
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
                fontWeight: "bold"
              }}
              onClick={() => setSelectedReceipt(null)}
            >
              ✖
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
