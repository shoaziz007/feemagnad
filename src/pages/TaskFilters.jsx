import { useEffect, useState, useMemo } from "react";
import "../Home.scss";

export default function DoneOrdersWrapper() {
  const [doneOrders, setDoneOrders] = useState([]);

  // Загружаем выполненные заказы из localStorage
  useEffect(() => {
    const saved = localStorage.getItem("doneOrders");
    if (saved) setDoneOrders(JSON.parse(saved));
  }, []);

  // Расчёт прибыли
  const {
    monthProfit,
    yearProfit,
    monthly,
    totalProfit,
  } = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    let month = 0,
      year = 0,
      total = 0;
    const monthlyArr = Array.from({ length: 12 }, () => ({ profit: 0 }));

    doneOrders.forEach((o) => {
      const price = Number(o.price) || 0;
      const doneDate = o.dateDone ? new Date(o.dateDone) : null;

      if (o.statusAll && doneDate) {
        const m = doneDate.getMonth();
        const y = doneDate.getFullYear();

        monthlyArr[m].profit += price;

        if (m === currentMonth && y === currentYear) month += price;
        if (y === currentYear) year += price;
        total += price;
      }
    });

    return {
      monthProfit: month,
      yearProfit: year,
      monthly: monthlyArr,
      totalProfit: total,
    };
  }, [doneOrders]);

  const monthNames = [
    "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
    "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"
  ];

  const formatSum = (value) =>
    (!value && value !== 0 ? "—" : Number(value).toLocaleString("ru-RU"));

  return (
    <div className="profit-card">
      <h2>📊 Общая прибыль</h2>

      <div className="profit-divider"></div>

      <p><strong>Прибыль за месяц:</strong> {formatSum(monthProfit)} сум</p>
      <p><strong>Прибыль за год:</strong> {formatSum(yearProfit)} сум</p>
      <p><strong>Сумма всех выполненных заказов:</strong> {formatSum(totalProfit)} сум</p>

      <h3 style={{ marginTop: "1rem" }}>📅 Прибыль по месяцам</h3>

      <div className="year-calendar">
        {monthly.map((m, index) => (
          <div key={index} className="calendar-cell">
            <div className="cell-month">{monthNames[index]}</div>
            <div className="cell-profit">💰 {formatSum(m.profit)} сум</div>
          </div>
        ))}
      </div>
    </div>
  );
}
