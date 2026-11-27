import { useEffect, useState } from "react";
import API from "../api/axios";

const BorrowReturn = () => {
  const [transactions, setTransactions] = useState([]);
  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ bookId: "", memberId: "", dueDate: "" });

  const fetchAll = async () => {
    const [txRes, booksRes, membersRes] = await Promise.all([
      API.get("/borrow"),
      API.get("/books"),
      API.get("/members"),
    ]);
    setTransactions(txRes.data);
    setBooks(booksRes.data);
    setMembers(membersRes.data);
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleBorrow = async (e) => {
    e.preventDefault();
    try {
      await API.post("/borrow/borrow", form);
      setShowModal(false);
      setForm({ bookId: "", memberId: "", dueDate: "" });
      fetchAll();
    } catch (err) {
      alert(err.response?.data?.message || "Error borrowing book");
    }
  };

  const handleReturn = async (id) => {
    if (!confirm("Mark this book as returned?")) return;
    await API.put(`/borrow/return/${id}`);
    fetchAll();
  };

  return (
    <div className="container">
      <div className="top-row">
        <h2>Borrow / Return</h2>
        <button className="btn" onClick={() => setShowModal(true)}>+ Borrow a Book</button>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Book</th>
              <th>Member</th>
              <th>Borrow Date</th>
              <th>Due Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((t) => (
              <tr key={t._id}>
                <td>{t.book?.title}</td>
                <td>{t.member?.name}</td>
                <td>{new Date(t.borrowDate).toLocaleDateString()}</td>
                <td>{new Date(t.dueDate).toLocaleDateString()}</td>
                <td>
                  <span className={`badge ${t.status === "returned" ? "badge-success" : "badge-warning"}`}>
                    {t.status}
                  </span>
                </td>
                <td>
                  {t.status === "borrowed" && (
                    <button className="btn" onClick={() => handleReturn(t._id)}>Mark Returned</button>
                  )}
                </td>
              </tr>
            ))}
            {transactions.length === 0 && (
              <tr><td colSpan="6" style={{ textAlign: "center", padding: "20px" }}>No records yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-box">
            <h3>Borrow a Book</h3>
            <form onSubmit={handleBorrow}>
              <div className="form-group">
                <label>Book</label>
                <select name="bookId" value={form.bookId} onChange={handleChange} required>
                  <option value="">Select a book</option>
                  {books.filter((b) => b.availableCopies > 0).map((b) => (
                    <option key={b._id} value={b._id}>{b.title} ({b.availableCopies} available)</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Member</label>
                <select name="memberId" value={form.memberId} onChange={handleChange} required>
                  <option value="">Select a member</option>
                  {members.map((m) => (
                    <option key={m._id} value={m._id}>{m.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Due Date</label>
                <input type="date" name="dueDate" value={form.dueDate} onChange={handleChange} required />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn">Borrow</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BorrowReturn;
