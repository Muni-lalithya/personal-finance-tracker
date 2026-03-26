import { useEffect, useState } from "react";

function App() {
  const [expenses, setExpenses] = useState([]);
  const [form, setForm] = useState({
    title: "",
    amount: "",
    category: "",
    date: ""
  });
  const [sortAsc, setSortAsc] = useState(false); // toggle sort

  // Fetch expenses from backend
  const fetchExpenses = () => {
    fetch("http://localhost:8080/api/transactions")
      .then(res => res.json())
      .then(data => {
        // Sort by date
        const sorted = data.sort((a, b) =>
          sortAsc ? new Date(a.date) - new Date(b.date) : new Date(b.date) - new Date(a.date)
        );
        setExpenses(sorted);
      })
      .catch(err => console.error(err));
  };

  useEffect(() => {
    fetchExpenses();
  }, [sortAsc]);

  // Handle input change
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Add expense
  const addExpense = () => {
    fetch("http://localhost:8080/api/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, amount: Number(form.amount), userId: "user1" })
    })
      .then(res => res.json())
      .then(() => {
        fetchExpenses();
        setForm({ title: "", amount: "", category: "", date: "" });
      })
      .catch(err => console.error(err));
  };

  // Delete expense
  const deleteExpense = (id) => {
    fetch(`http://localhost:8080/api/transactions/${id}`, { method: "DELETE" })
      .then(() => fetchExpenses())
      .catch(err => console.error(err));
  };

  // Calculate total
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  // Calculate monthly totals
  const monthlyTotals = expenses.reduce((acc, e) => {
    const month = new Date(e.date).toLocaleString("default", { month: "long", year: "numeric" });
    acc[month] = (acc[month] || 0) + e.amount;
    return acc;
  }, {});

  return (
    <div style={{ maxWidth: "800px", margin: "auto", fontFamily: "Arial, sans-serif" }}>
      <h1 style={{ textAlign: "center", color: "#2E86C1" }}>Finance Tracker 💰</h1>

      <div style={{ backgroundColor: "#D6EAF8", padding: "20px", borderRadius: "8px", marginBottom: "20px" }}>
        <h2 style={{ color: "#1B4F72" }}>Add Expense</h2>
        <input
          name="title" placeholder="Title" value={form.title} onChange={handleChange}
          style={{ marginRight: "10px", padding: "5px" }}
        />
        <input
          name="amount" placeholder="Amount" value={form.amount} onChange={handleChange}
          style={{ marginRight: "10px", padding: "5px" }}
        />
        <input
          name="category" placeholder="Category" value={form.category} onChange={handleChange}
          style={{ marginRight: "10px", padding: "5px" }}
        />
        <input
          name="date" type="date" value={form.date} onChange={handleChange}
          style={{ marginRight: "10px", padding: "5px" }}
        />
        <button onClick={addExpense} style={{ padding: "5px 15px", backgroundColor: "#28B463", color: "white", border: "none", borderRadius: "5px" }}>Add</button>
      </div>

      <div style={{ marginBottom: "20px" }}>
        <h2 style={{ color: "#1B4F72" }}>All Expenses</h2>
        <button onClick={() => setSortAsc(!sortAsc)} style={{ marginBottom: "10px", padding: "5px 10px", borderRadius: "5px", border: "none", backgroundColor: "#F1C40F" }}>
          Sort by Date {sortAsc ? "(Asc)" : "(Desc)"}
        </button>
        <table border="1" align="center" style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead style={{ backgroundColor: "#85C1E9" }}>
            <tr>
              <th>Title</th>
              <th>Amount</th>
              <th>Category</th>
              <th>Date</th>
              <th>Delete</th>
            </tr>
          </thead>
          <tbody>
            {expenses.length === 0 ? (
              <tr><td colSpan="5">No data</td></tr>
            ) : (
              expenses.map((e) => (
                <tr key={e.id}>
                  <td>{e.title}</td>
                  <td>{e.amount}</td>
                  <td>{e.category}</td>
                  <td>{e.date}</td>
                  <td>
                    <button onClick={() => deleteExpense(e.id)} style={{ padding: "3px 8px", backgroundColor: "#E74C3C", color: "white", border: "none", borderRadius: "3px" }}>Delete</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div style={{ backgroundColor: "#D5F5E3", padding: "20px", borderRadius: "8px" }}>
        <h2 style={{ color: "#145A32" }}>Monthly Totals</h2>
        <ul>
          {Object.entries(monthlyTotals).map(([month, amount]) => (
            <li key={month}>{month}: {amount}</li>
          ))}
        </ul>
        <h3>Total Expenses: {total}</h3>
      </div>
    </div>
  );
}

export default App;