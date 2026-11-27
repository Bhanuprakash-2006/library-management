import { useEffect, useState } from "react";
import API from "../api/axios";

const emptyForm = { title: "", author: "", isbn: "", category: "", totalCopies: 1 };

const Books = () => {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const fetchBooks = async (q = "") => {
    const { data } = await API.get(`/books?search=${q}`);
    setBooks(data);
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const handleSearch = (e) => {
    setSearch(e.target.value);
    fetchBooks(e.target.value);
  };

  const openAddModal = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowModal(true);
  };

  const openEditModal = (book) => {
    setForm({
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      category: book.category,
      totalCopies: book.totalCopies,
    });
    setEditingId(book._id);
    setShowModal(true);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await API.put(`/books/${editingId}`, form);
      } else {
        await API.post("/books", form);
      }
      setShowModal(false);
      fetchBooks(search);
    } catch (err) {
      alert(err.response?.data?.message || "Error saving book");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this book?")) return;
    await API.delete(`/books/${id}`);
    fetchBooks(search);
  };

  return (
    <div className="container">
      <div className="top-row">
        <h2>Books</h2>
        <div style={{ display: "flex", gap: "10px" }}>
          <input
            className="search-input"
            placeholder="Search by title, author, ISBN..."
            value={search}
            onChange={handleSearch}
          />
          <button className="btn" onClick={openAddModal}>+ Add Book</button>
        </div>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Author</th>
              <th>ISBN</th>
              <th>Category</th>
              <th>Available / Total</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {books.map((b) => (
              <tr key={b._id}>
                <td>{b.title}</td>
                <td>{b.author}</td>
                <td>{b.isbn}</td>
                <td>{b.category}</td>
                <td>{b.availableCopies} / {b.totalCopies}</td>
                <td>
                  <button className="btn" style={{ marginRight: "6px" }} onClick={() => openEditModal(b)}>Edit</button>
                  <button className="btn btn-danger" onClick={() => handleDelete(b._id)}>Delete</button>
                </td>
              </tr>
            ))}
            {books.length === 0 && (
              <tr><td colSpan="6" style={{ textAlign: "center", padding: "20px" }}>No books found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-box">
            <h3>{editingId ? "Edit Book" : "Add Book"}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Title</label>
                <input name="title" value={form.title} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Author</label>
                <input name="author" value={form.author} onChange={handleChange} required />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>ISBN</label>
                  <input name="isbn" value={form.isbn} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <input name="category" value={form.category} onChange={handleChange} />
                </div>
              </div>
              <div className="form-group">
                <label>Total Copies</label>
                <input
                  type="number"
                  min="1"
                  name="totalCopies"
                  value={form.totalCopies}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Books;
