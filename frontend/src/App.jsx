import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import "./App.css";

const seedTransactions = [
  {
    id: 1,
    title: "Pizza",
    amount: 350,
    category: "Food",
    type: "Expense",
    date: "2026-07-11",
  },
  {
    id: 2,
    title: "Salary",
    amount: 25000,
    category: "Salary",
    type: "Income",
    date: "2026-07-10",
  },
];
const categories = [
  "Food",
  "Salary",
  "Shopping",
  "Travel",
  "Bills",
  "Health",
  "Entertainment",
  "Other",
];
const money = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount || 0);
const dateValue = (value) => {
  if (!value) return "";
  // Supports both the ISO dates created by this version and older saved dates.
  const parsed = new Date(value);
  if (!Number.isNaN(parsed.getTime())) return parsed.toISOString().slice(0, 10);
  const old = new Date(`${value} 00:00:00`);
  return Number.isNaN(old.getTime()) ? "" : old.toISOString().slice(0, 10);
};
const prettyDate = (value) => {
  const parsed = new Date(dateValue(value) + "T00:00:00");
  return Number.isNaN(parsed.getTime())
    ? value
    : parsed.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
};
function Icon({ name, size = 19 }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };
  const paths = {
    grid: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </>
    ),
    receipt: (
      <>
        <path d="M5 3.5h14v17l-3-1.8-4 1.8-4-1.8-3 1.8z" />
        <path d="M8 8h8M8 12h8M8 16h4" />
      </>
    ),
    chart: (
      <>
        <path d="M4 19V5M4 19h17" />
        <path d="m7 15 4-4 3 2 6-7" />
      </>
    ),
    wallet: (
      <>
        <rect x="3" y="5" width="18" height="15" rx="2" />
        <path d="M3 8h18M16 14h2" />
        <path d="M6 5V3h12" />
      </>
    ),
    plus: (
      <>
        <path d="M12 5v14M5 12h14" />
      </>
    ),
    search: (
      <>
        <circle cx="10.8" cy="10.8" r="6.8" />
        <path d="m16 16 4.5 4.5" />
      </>
    ),
    bell: (
      <>
        <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
        <path d="M10 21h4" />
      </>
    ),
    arrowUp: (
      <>
        <path d="M12 19V5m-6 6 6-6 6 6" />
      </>
    ),
    arrowDown: (
      <>
        <path d="M12 5v14m-6-6 6 6 6-6" />
      </>
    ),
    more: (
      <>
        <circle cx="5" cy="12" r="1" />
        <circle cx="12" cy="12" r="1" />
        <circle cx="19" cy="12" r="1" />
      </>
    ),
    edit: (
      <>
        <path d="m15 5 4 4M4 20l4-.8L19 8a2.8 2.8 0 0 0-4-4L4 15z" />
      </>
    ),
    trash: (
      <>
        <path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" />
      </>
    ),
    close: (
      <>
        <path d="m6 6 12 12M18 6 6 18" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </>
    ),
    filter: (
      <>
        <path d="M4 6h16M7 12h10m-7 6h4" />
      </>
    ),
    chevron: <path d="m7 10 5 5 5-5" />,
  };
  return <svg {...common}>{paths[name] || paths.grid}</svg>;
}

function App() {
  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem("transactions");
      if (!saved) return seedTransactions;
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : seedTransactions;
    } catch {
      return seedTransactions;
    }
  });
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [sortBy, setSortBy] = useState("Newest");
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState({
    title: "",
    amount: "",
    category: "Food",
    type: "Expense",
    date: new Date().toISOString().slice(0, 10),
  });
  const [activeNav, setActiveNav] = useState("Overview");
  const [notice, setNotice] = useState("");

  useEffect(
    () => localStorage.setItem("transactions", JSON.stringify(transactions)),
    [transactions],
  );

  const totals = useMemo(() => {
    const income = transactions
      .filter((t) => t.type === "Income")
      .reduce((sum, t) => sum + Number(t.amount), 0);
    const expense = transactions
      .filter((t) => t.type === "Expense")
      .reduce((sum, t) => sum + Number(t.amount), 0);
    return {
      income,
      expense,
      balance: income - expense,
      savings: income ? Math.round(((income - expense) / income) * 100) : 0,
    };
  }, [transactions]);

  const visibleTransactions = useMemo(() => {
    const result = transactions.filter((t) => {
      const matchesSearch = `${t.title} ${t.category}`
        .toLowerCase()
        .includes(search.toLowerCase());
      return matchesSearch && (filter === "All" || t.type === filter);
    });
    return result.sort((a, b) => {
      if (sortBy === "Oldest") return Number(a.id) - Number(b.id);
      if (sortBy === "Highest amount")
        return Number(b.amount) - Number(a.amount);
      if (sortBy === "Lowest amount")
        return Number(a.amount) - Number(b.amount);
      return Number(b.id) - Number(a.id);
    });
  }, [transactions, search, filter, sortBy]);

  const expenseByCategory = useMemo(
    () =>
      categories
        .map((category) => ({
          name: category,
          value: transactions
            .filter((t) => t.type === "Expense" && t.category === category)
            .reduce((sum, t) => sum + Number(t.amount), 0),
        }))
        .filter((item) => item.value > 0),
    [transactions],
  );
  const monthlyData = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 6 }, (_, index) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const monthItems = transactions.filter((t) =>
        dateValue(t.date).startsWith(key),
      );
      return {
        month: d.toLocaleDateString("en-IN", { month: "short" }),
        Income: monthItems
          .filter((t) => t.type === "Income")
          .reduce((s, t) => s + Number(t.amount), 0),
        Expenses: monthItems
          .filter((t) => t.type === "Expense")
          .reduce((s, t) => s + Number(t.amount), 0),
      };
    });
  }, [transactions]);

  const openNewForm = () => {
    setEditing(null);
    setForm({
      title: "",
      amount: "",
      category: "Food",
      type: "Expense",
      date: new Date().toISOString().slice(0, 10),
    });
    setFormOpen(true);
  };
  const openEditForm = (transaction) => {
    setEditing(transaction);
    setForm({
      ...transaction,
      date: dateValue(transaction.date),
      amount: String(transaction.amount),
    });
    setFormOpen(true);
  };
  const handleSubmit = (event) => {
    event.preventDefault();
    const amount = Number(form.amount);
    if (
      !form.title.trim() ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !form.date
    ) {
      setNotice("Enter a description, a valid amount and a date.");
      return;
    }
    if (editing)
      setTransactions((current) =>
        current.map((t) =>
          t.id === editing.id
            ? {
                ...t,
                ...form,
                title: form.title.trim(),
                amount,
                date: form.date,
              }
            : t,
        ),
      );
    else
      setTransactions((current) => [
        ...current,
        {
          ...form,
          id: Date.now(),
          title: form.title.trim(),
          amount,
          date: form.date,
        },
      ]);
    setFormOpen(false);
    setEditing(null);
    setNotice("");
  };
  const deleteTransaction = (id) =>
    setTransactions((current) => current.filter((t) => t.id !== id));
  const navItems = [
    { label: "Overview", icon: "grid" },
    { label: "Transactions", icon: "receipt" },
    { label: "Analytics", icon: "chart" },
  ];

  return (
    
    <div className="app-shell">
      <aside className="sidebar">
        <a
          className="brand"
          href="#overview"
          onClick={() => setActiveNav("Overview")}
        >
          <span className="brand-mark">
            <Icon name="wallet" size={21} />
          </span>
          <span>
            pennywise<span className="brand-dot">.</span>
          </span>
        </a>
        <div className="side-label">WORKSPACE</div>
        <nav className="side-nav">
          {navItems.map((item) => (
            <a
              key={item.label}
              href={
                item.label === "Overview"
                  ? "#overview"
                  : item.label === "Transactions"
                    ? "#transactions"
                    : "#analytics"
              }
              className={
                activeNav === item.label ? "nav-link active" : "nav-link"
              }
              onClick={() => setActiveNav(item.label)}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
            </a>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">✦</div>
            <strong>Stay on top of it</strong>
            <p>Small steps today make a healthier financial future.</p>
          </div>
          <div className="profile-row">
            <div className="avatar">S</div>
            <div>
              <strong>Sonal Sharma</strong>
              <span>Personal account</span>
            </div>
            <button className="icon-button" aria-label="More profile options">
              <Icon name="more" />
            </button>
          </div>
        </div>
      </aside>

      <main className="main-content" id="overview">
        <header className="topbar">
          <div className="breadcrumb">
            Workspace <span>/</span> <strong>{activeNav}</strong>
          </div>
          <div className="topbar-actions">
            <span className="today-label">
              <Icon name="calendar" size={16} />{" "}
              {new Date().toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </span>
            <button
              className="icon-button notification"
              aria-label="Notifications"
            >
              <Icon name="bell" />
            </button>
            <div className="top-avatar">S</div>
          </div>
        </header>
        <section className="page-heading">
          <div>
            <div className="eyebrow">YOUR MONEY, IN FOCUS</div>
            <h1>
              Good to see you, Sonal <span>✦</span>
            </h1>
            <p>Here’s what’s happening with your money today.</p>
          </div>
          <button className="primary-button" onClick={openNewForm}>
            <Icon name="plus" size={18} /> Add transaction
          </button>
        </section>

        <section className="summary-grid" aria-label="Financial summary">
          <article className="summary-card balance-card">
            <div className="card-topline">
              <span>Total balance</span>
              <span className="metric-icon">
                <Icon name="wallet" />
              </span>
            </div>
            <div className="metric-value">{money(totals.balance)}</div>
            <div className="metric-foot">
              <span className="trend-pill positive">↗ Overview</span>
              <span>Income minus expenses</span>
            </div>
            <div className="balance-decoration" />
          </article>
          <article className="summary-card">
            <div className="card-topline">
              <span>Total income</span>
              <span className="metric-icon income-icon">
                <Icon name="arrowDown" />
              </span>
            </div>
            <div className="metric-value">{money(totals.income)}</div>
            <div className="metric-foot">
              <span className="trend-pill positive">Income</span>
              <span>Money received</span>
            </div>
          </article>
          <article className="summary-card">
            <div className="card-topline">
              <span>Total expenses</span>
              <span className="metric-icon expense-icon">
                <Icon name="arrowUp" />
              </span>
            </div>
            <div className="metric-value">{money(totals.expense)}</div>
            <div className="metric-foot">
              <span className="trend-pill neutral">Expenses</span>
              <span>Money spent</span>
            </div>
          </article>
          <article className="summary-card">
            <div className="card-topline">
              <span>Savings rate</span>
              <span className="metric-icon savings-icon">
                <Icon name="chart" />
              </span>
            </div>
            <div className="metric-value">{totals.savings}%</div>
            <div className="metric-foot">
              <span className="trend-pill positive">
                {totals.savings >= 0 ? "On track" : "Overspending"}
              </span>
              <span>Of total income</span>
            </div>
          </article>
        </section>

        <section className="analytics-grid" id="analytics">
          <article className="panel chart-panel">
            <div className="panel-heading">
              <div>
                <h2>Cash flow</h2>
                <p>Your income and expenses over the last 6 months</p>
              </div>
              <span className="chart-legend">
                <i className="legend-income" /> Income{" "}
                <i className="legend-expense" /> Expenses
              </span>
            </div>
            <div className="chart-area">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} barGap={7}>
                  <CartesianGrid stroke="#edf0f3" vertical={false} />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#929ba6", fontSize: 12 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#929ba6", fontSize: 11 }}
                    tickFormatter={(v) => (v >= 1000 ? `${v / 1000}k` : v)}
                    width={38}
                  />
                  <Tooltip
                    formatter={(v) => money(v)}
                    cursor={{ fill: "#f7f9fa" }}
                  />
                  <Bar
                    dataKey="Income"
                    fill="#159a75"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={22}
                  />
                  <Bar
                    dataKey="Expenses"
                    fill="#f0a36b"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={22}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </article>
          <article className="panel category-panel">
            <div className="panel-heading">
              <div>
                <h2>Spending by category</h2>
                <p>Where your money goes</p>
              </div>
              <span className="subtle-badge">All time</span>
            </div>
            {expenseByCategory.length ? (
              <>
                <div className="donut-wrap">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={expenseByCategory}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={57}
                        outerRadius={82}
                        paddingAngle={3}
                        stroke="none"
                      >
                        {expenseByCategory.map((entry, index) => (
                          <Cell
                            key={entry.name}
                            fill={
                              [
                                "#159a75",
                                "#f0a36b",
                                "#7188d8",
                                "#d58ab5",
                                "#8b9aa8",
                                "#e1c15b",
                                "#7eafaa",
                                "#a18bd0",
                              ][index % 8]
                            }
                          />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v) => money(v)} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="donut-center">
                    <strong>{money(totals.expense)}</strong>
                    <span>Total spent</span>
                  </div>
                </div>
                <div className="category-legend">
                  {expenseByCategory.slice(0, 4).map((item, index) => (
                    <div key={item.name}>
                      <span>
                        <i
                          style={{
                            background: [
                              "#159a75",
                              "#f0a36b",
                              "#7188d8",
                              "#d58ab5",
                            ][index % 4],
                          }}
                        />
                        {item.name}
                      </span>
                      <strong>{money(item.value)}</strong>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="empty-chart">
                <div className="empty-icon">
                  <Icon name="chart" size={24} />
                </div>
                <strong>No spending data yet</strong>
                <span>Add an expense to see your breakdown.</span>
              </div>
            )}
          </article>
        </section>

        <section className="panel transactions-panel" id="transactions">
          <div className="transactions-heading">
            <div>
              <h2>Recent transactions</h2>
              <p>A clear view of your latest activity</p>
            </div>
            <button
              className="text-button"
              onClick={() => {
                setActiveNav("Transactions");
                document
                  .getElementById("transactions")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              View activity <span>→</span>
            </button>
          </div>
          <div className="toolbar">
            <label className="search-box">
              <Icon name="search" size={18} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search transactions..."
              />
            </label>
            <label className="select-box">
              <Icon name="filter" size={17} />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option>All</option>
                <option>Income</option>
                <option>Expense</option>
              </select>
              <Icon name="chevron" size={15} />
            </label>
            <label className="select-box sort-select">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option>Newest</option>
                <option>Oldest</option>
                <option>Highest amount</option>
                <option>Lowest amount</option>
              </select>
              <Icon name="chevron" size={15} />
            </label>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>DESCRIPTION</th>
                  <th>CATEGORY</th>
                  <th>DATE</th>
                  <th>TYPE</th>
                  <th className="amount-column">AMOUNT</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {visibleTransactions.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <div className="transaction-name">
                        <span
                          className={`transaction-symbol ${t.type === "Income" ? "symbol-income" : "symbol-expense"}`}
                        >
                          {t.type === "Income" ? (
                            <Icon name="arrowDown" size={17} />
                          ) : (
                            <Icon name="arrowUp" size={17} />
                          )}
                        </span>
                        <strong>{t.title}</strong>
                      </div>
                    </td>
                    <td>
                      <span className="category-chip">{t.category}</span>
                    </td>
                    <td className="date-cell">{prettyDate(t.date)}</td>
                    <td>
                      <span
                        className={`type-label ${t.type === "Income" ? "type-income" : "type-expense"}`}
                      >
                        {t.type}
                      </span>
                    </td>
                    <td
                      className={`amount-cell ${t.type === "Income" ? "amount-income" : "amount-expense"}`}
                    >
                      {t.type === "Income" ? "+" : "−"}
                      {money(Number(t.amount))}
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          className="row-action"
                          onClick={() => openEditForm(t)}
                          aria-label={`Edit ${t.title}`}
                        >
                          <Icon name="edit" size={16} />
                        </button>
                        <button
                          className="row-action delete-action"
                          onClick={() => deleteTransaction(t.id)}
                          aria-label={`Delete ${t.title}`}
                        >
                          <Icon name="trash" size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {visibleTransactions.length === 0 && (
              <div className="empty-table">
                <strong>No transactions found</strong>
                <span>Try another search or add a new transaction.</span>
              </div>
            )}
          </div>
          <div className="table-footer">
            <span>
              Showing <strong>{visibleTransactions.length}</strong> of{" "}
              <strong>{transactions.length}</strong> transactions
            </span>
            <span>Stored on this device</span>
          </div>
        </section>
        <footer className="app-footer">
          <span>© {new Date().getFullYear()} Pennywise</span>
          <span>
            Made for mindful money habits <b>✦</b>
          </span>
        </footer>
      </main>

      {formOpen && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setFormOpen(false);
          }}
        >
          <section
            className="transaction-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
          >
            <div className="modal-heading">
              <div>
                <span className="eyebrow">YOUR FINANCES</span>
                <h2 id="modal-title">
                  {editing ? "Edit transaction" : "Add a transaction"}
                </h2>
                <p>Keep your money activity up to date.</p>
              </div>
              <button
                className="icon-button"
                onClick={() => setFormOpen(false)}
                aria-label="Close"
              >
                <Icon name="close" />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <label className="field-label">
                Description
                <input
                  autoFocus
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Grocery shopping"
                />
              </label>
              <div className="form-row">
                <label className="field-label">
                  Amount (₹)
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={form.amount}
                    onChange={(e) =>
                      setForm({ ...form, amount: e.target.value })
                    }
                    placeholder="0.00"
                  />
                </label>
                <label className="field-label">
                  Type
                  <select
                    value={form.type}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        type: e.target.value,
                        category:
                          e.target.value === "Income" &&
                          form.category === "Food"
                            ? "Salary"
                            : form.category,
                      })
                    }
                  >
                    <option>Expense</option>
                    <option>Income</option>
                  </select>
                </label>
              </div>
              <div className="form-row">
                <label className="field-label">
                  Category
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                  >
                    {categories.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label className="field-label">
                  Date
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                  />
                </label>
              </div>
              {notice && <p className="form-notice">{notice}</p>}
              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setFormOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-button">
                  {editing ? "Save changes" : "Add transaction"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
export default App;
