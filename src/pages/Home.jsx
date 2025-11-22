import { useState, useEffect } from "react";
import "../Home.scss";

export default function Home({ orders, setOrders }) {
  const [form, setForm] = useState({
    title: "",
    type: "",
    quantity: "",
    dateAccepted: "",
    dateDone: "",
    price: "",
    deposit: "",
    expense: "",
    paymentMethod: "cash",
    receipt: null,
    statusAll: false,
    // new fields will be set for each order when added
  });

  const [editingOrder, setEditingOrder] = useState(null);
  const [search, setSearch] = useState("");
  const [selectedReceipt, setSelectedReceipt] = useState(null); 
  // Дата принятия заказа
  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    setForm((prev) => ({ ...prev, dateAccepted: today }));
  }, []);

  // Таймер перерисовки
  const [, setTick] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => setTick((t) => t + 1), 60000);
    return () => clearInterval(interval);
  }, []);

  // Загрузка фото чека
  const handleReceiptUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () =>
      setForm((prev) => ({ ...prev, receipt: reader.result }));
    reader.readAsDataURL(file);
  };

  // добавление заказа (с новыми полями status/files)
  const addOrder = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    const newOrder = {
      id: Date.now(),
      ...form,
      // status per stage
      status: { design: false, print: false, delivery: false },
      files: { design: null, print: null, delivery: null },
      statusAll: false,
    };

    setOrders([...orders, newOrder]);

    setForm({
      title: "",
      type: "",
      quantity: "",
      dateAccepted: new Date().toISOString().split("T")[0],
      dateDone: "",
      price: "",
      deposit: "",
      expense: "",
      paymentMethod: "cash",
      receipt: null,
      statusAll: false,
    });
  };

  // Удалить заказ
  const deleteOrder = (id) => {
    setOrders(orders.filter((o) => o.id !== id));
  };

  // Обновить общий статус заказа (готов/не готов)
  const setOrderOverallDone = (id, done) => {
    setOrders(orders.map((o) => (o.id === id ? { ...o, statusAll: done } : o)));
  };

  // Обновить статус этапа или файлы
  const updateOrder = (id, patch) => {
    setOrders(orders.map((o) => (o.id === id ? { ...o, ...patch } : o)));
  };

  // обновление вложенных (status/files)
  const updateOrderNested = (id, key, nestedPatch) => {
    setOrders(
      orders.map((o) => {
        if (o.id !== id) return o;
        return { ...o, [key]: { ...o[key], ...nestedPatch } };
      })
    );
  };

  // фильтрация по поиску
  const filteredOrders = orders.filter(
    (o) =>
      o.title.toLowerCase().includes(search.toLowerCase()) ||
      (o.type && o.type.toLowerCase().includes(search.toLowerCase()))
  );

  // Таймер до дедлайна
  const getTimeLeft = (dateDone) => {
    if (!dateDone) return "—";
    const now = new Date();
    const target = new Date(dateDone);

    const diff = target - now;
    if (diff <= 0) return "⏰ Время вышло";

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);

    return `${days}д ${hours}ч ${minutes}м`;
  };

  // StageControls — переиспользуемый компонент внутри файла
 function StageControls({ order, compact = true, onChange }) {
  const disabled = order.statusAll; // если заказ подтверждён — блокируем

  const stages = [
    { key: "design", label: "Дизайн" },
    { key: "print", label: "Печать" },
    { key: "delivery", label: "Доставка" },
  ];

  const handleFile = (stageKey, file) => {
    if (!file || disabled) return;
    const reader = new FileReader();
    reader.onload = () => {
      onChange("files", { [stageKey]: reader.result });
    };
    reader.readAsDataURL(file);
  };

  const confirmStage = (stageKey) => {
    if (disabled) return;

    const hasFile = order.files && order.files[stageKey];
    if (!hasFile) {
      alert("Сначала прикрепите файл.");
      return;
    }
    onChange("status", { [stageKey]: true });
  };

  return (
    <div className="stages-mini">
      {stages.map((s) => {
        const isConfirmed = order.status?.[s.key];
        return (
          <div className="stage-mini-row" key={s.key}>
               <label className={`folder-mini ${disabled ? "disabled" : ""}`}>
  📎
  <input
    type="file"
    accept="image/*"
    disabled={disabled}
    style={{ display: "none" }} // скрываем стандартный текст выбора файла
    onChange={(e) =>
      handleFile(s.key, e.target.files && e.target.files[0])
    }
  />
</label>

            <span className="stage-title">{s.label}</span>

        
            {!isConfirmed ? (
              <button
                className="mini-btn"
                disabled={disabled}
                onClick={() => confirmStage(s.key)}
              >
                Подтвердить
              </button>
            ) : (
              <span className="mini-ok">✔</span>
            )}
          </div>
        );
      })}
    </div>
  );
}


const confirmWholeOrder = (order) => {
  const st = order.status || {};

  if (st.design && st.print && st.delivery) {
    const updatedOrder = {
      ...order,
      statusAll: true,
      status: "done",
      dateDone: new Date().toISOString().split("T")[0],
    };

    // Удаляем из активных
    setOrders((prevOrders) => prevOrders.filter((o) => o.id !== order.id));

    // Добавляем в doneOrders
    const doneList = JSON.parse(localStorage.getItem("doneOrders") || "[]");
    doneList.push(updatedOrder);
    localStorage.setItem("doneOrders", JSON.stringify(doneList));

    alert("Заказ успешно перемещён в Выполненные!");
  } else {
    alert("❗ Сначала подтвердите все этапы!");
  }
};




  return (
    <div className="home-container">
      <h1>"MacPrint" Poligrafiyasining Zakaz bo'limi hisoboti</h1>

      {/* ФОРМА ДОБАВЛЕНИЯ */}
      <form className="order-form" onSubmit={addOrder}>
        <input
          type="text"
          placeholder="Имя принимателя заказа"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />

        <input
          type="text"
          placeholder="Тип печати"
          value={form.type}
          onChange={(e) => setForm({ ...form, type: e.target.value })}
        />

        <input
          type="number"
          placeholder="Количество"
          value={form.quantity}
          onChange={(e) => setForm({ ...form, quantity: e.target.value })}
        />

        {/* ДАТЫ */}
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          <input type="date" value={form.dateAccepted} readOnly />

          <input
            type="date"
            value={form.dateDone}
            min={new Date().toISOString().split("T")[0]}
            onChange={(e) => setForm({ ...form, dateDone: e.target.value })}
          />
        </div>

        {/* ОПЛАТА */}
        <div className="payment-section">
          <div className="payment-inputs">
            {/* Цена */}
            <input
              type="text"
              placeholder="💰 Сумма"
              value={
                form.price ? Number(form.price).toLocaleString("ru-RU") + " сум" : ""
              }
              onChange={(e) =>
                setForm({
                  ...form,
                  price: e.target.value.replace(/\D/g, ""),
                })
              }
            />

            {/* Заклад */}
            <input
              type="text"
              placeholder="💼 Заклад"
              value={
                form.deposit
                  ? Number(form.deposit).toLocaleString("ru-RU") + " сум"
                  : ""
              }
              onChange={(e) =>
                setForm({
                  ...form,
                  deposit: e.target.value.replace(/\D/g, ""),
                })
              }
            />

            {/* Расход */}
            <input
              type="text"
              placeholder="📉 Расход"
              value={
                form.expense ? Number(form.expense).toLocaleString("ru-RU") + " сум" : ""
              }
              onChange={(e) =>
                setForm({
                  ...form,
                  expense: e.target.value.replace(/\D/g, ""),
                })
              }
            />

            {/* ЧЕК */}
            {form.paymentMethod !== "cash" && (
             <label className="file-label">
  📎
  <input
    type="file"
    accept="image/*"
    onChange={handleReceiptUpload}
    style={{ display: "none" }}
  />
</label>

            )}
          </div>

          <div className="payment-buttons">
            <button
              type="button"
              className={`pay-btn ${form.paymentMethod === "cash" ? "active" : ""}`}
              onClick={() => setForm({ ...form, paymentMethod: "cash", receipt: null })}
            >
              💵 Наличкой
            </button>

            <button
              type="button"
              className={`pay-btn ${form.paymentMethod === "card" ? "active" : ""}`}
              onClick={() => setForm({ ...form, paymentMethod: "card" })}
            >
              💳 Картой
            </button>

            <button
              type="button"
              className={`pay-btn ${form.paymentMethod === "transfer" ? "active" : ""}`}
              onClick={() => setForm({ ...form, paymentMethod: "transfer" })}
            >
              🏦 Перечисление
            </button>
          </div>
        </div>

        <button type="submit">➕ Добавить заказ</button>
      </form>

      {/* ПОИСК */}
      <input
        className="search-input"
        type="text"
        placeholder="Поиск по названию..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* СПИСОК ЗАКАЗОВ */}
      <div className="orders-list">
        {filteredOrders.length === 0 ? (
          <p style={{ textAlign: "center", color: "#ccc" }}>Пока нет заказов</p>
        ) : (
          filteredOrders.map((order) => (
            <div className="order-card" key={order.id}> 
            <div className="order-card-top">
              <div className="order-info">
                <h2>
                  {order.title}{" "}
                  {order.statusAll && <span className="badge-done">Готов</span>}
                </h2>
                <p>
                  Тип: {order.type || "—"} | Кол-во: {order.quantity || "—"}
                </p>
                <p>
                  Принят: {order.dateAccepted} | До: {order.dateDone || "—"}
                </p>

                <p>
                  ⏳ Статус:{" "}
                  <strong>
                    {order.statusAll
                      ? "✔ Успешно выполнено"
                      : getTimeLeft(order.dateDone)}
                  </strong>
                </p>

                <p>
                  💰 Оплата:{" "}
                  {order.paymentMethod === "cash"
                    ? "Наличкой"
                    : order.paymentMethod === "card"
                    ? "Картой"
                    : "Перевод"}{" "}
                  | Сумма:{" "}
                  {order.price ? Number(order.price).toLocaleString("ru-RU") : "—"}{" "}
                  сум
                </p>

                <p>
                  💼 Заклад:{" "}
                  {order.deposit ? Number(order.deposit).toLocaleString("ru-RU") : "—"}{" "}
                  сум
                </p>

                <p>
                  📉 Расход:{" "}
                  {order.expense ? Number(order.expense).toLocaleString("ru-RU") : "—"}{" "}
                  сум
                </p>

                {/* существующий чек (если есть) */}
                {order.receipt && (
                  <>
                    <img
                      src={order.receipt}
                      alt="Чек"
                      className="receipt-img"
                      onClick={() => setSelectedReceipt(order.receipt)}
                    />

                    {selectedReceipt && (
                      <div
                        className="receipt-modal-overlay"
                        onClick={() => setSelectedReceipt(null)}
                      >
                        <div
                          className="receipt-modal"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <img src={selectedReceipt} alt="Чек" className="receipt-full" />
                          <button className="close-modal" onClick={() => setSelectedReceipt(null)}>
                            ✖
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
                 {/* === здесь блок этапов прямо в карточке === */}
                <div className="card-stages">
                  <StageControls
                    order={order}
                    compact={true}
                    onChange={(key, patch) => updateOrderNested(order.id, key, patch)}
                  />

                  <button
  className="confirm-whole-btn"
  disabled={order.statusAll}
  onClick={() => confirmWholeOrder(order)}
>
  {order.statusAll ? "Готов" : "Подтвердить весь заказ"}
</button> 
                </div> 
                </div> 


              <div className="order-actions"> 

           <button
  className="edit-btn"
  disabled={order.statusAll}
  onClick={() => !order.statusAll && setEditingOrder(order)}
>
  ✏
</button> 

                <button className="delete-button" onClick={() => deleteOrder(order.id)}>
                  🗑 Удалить
                </button>
              </div> 
            </div>
          ))
        )}
      </div>

      {/* МОДАЛКА РЕДАКТИРОВАНИЯ */}
      {editingOrder && (
        <div className="edit-modal" onClick={() => setEditingOrder(null)}>
          <div className="edit-window" onClick={(e) => e.stopPropagation()}>
            <h2>Редактировать заказ</h2>

            <input
              type="text"
              value={editingOrder.title}
              onChange={(e) =>
                setEditingOrder({ ...editingOrder, title: e.target.value })
              }
            />

            <input
              type="text"
              value={editingOrder.type}
              onChange={(e) => setEditingOrder({ ...editingOrder, type: e.target.value })}
            />

            <input
              type="number"
              value={editingOrder.quantity}
              onChange={(e) =>
                setEditingOrder({
                  ...editingOrder,
                  quantity: e.target.value,
                })
              }
            />

            <input
              type="date"
              value={editingOrder.dateDone}
              onChange={(e) =>
                setEditingOrder({
                  ...editingOrder,
                  dateDone: e.target.value,
                })
              }
            />

            {/* Цена */}
            <input
              type="text"
              value={
                editingOrder.price ? Number(editingOrder.price).toLocaleString("ru-RU") : ""
              }
              onChange={(e) =>
                setEditingOrder({
                  ...editingOrder,
                  price: e.target.value.replace(/\D/g, ""),
                })
              }
            />

            {/* Заклад */}
            <input
              type="text"
              value={
                editingOrder.deposit ? Number(editingOrder.deposit).toLocaleString("ru-RU") : ""
              }
              onChange={(e) =>
                setEditingOrder({
                  ...editingOrder,
                  deposit: e.target.value.replace(/\D/g, ""),
                })
              }
            /> 

            <div className="edit-actions">
              <button
                onClick={() => {
                  // сохраняем изменения
                  setOrders(
                    orders.map((o) => (o.id === editingOrder.id ? editingOrder : o))
                  );
                  setEditingOrder(null);
                }}
              >
                💾 Сохранить
              </button>

              <button onClick={() => setEditingOrder(null)}>Отмена</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
