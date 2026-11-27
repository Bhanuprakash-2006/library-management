import { useEffect, useState } from "react";
import API from "../api/axios";

const emptyForm = { name: "", email: "", phone: "", address: "" };

const Members = () => {
  const [members, setMembers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const fetchMembers = async () => {
    const { data } = await API.get("/members");
    setMembers(data);
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  const openAddModal = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowModal(true);
  };

  const openEditModal = (m) => {
    setForm({ name: m.name, email: m.email, phone: m.phone || "", address: m.address || "" });
    setEditingId(m._id);
    setShowModal(true);
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await API.put(`/members/${editingId}`, form);
      } else {
        await API.post("/members", form);
      }
      setShowModal(false);
      fetchMembers();
    } catch (err) {
      alert(err.response?.data?.message || "Error saving member");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this member?")) return;
    await API.delete(`/members/${id}`);
    fetchMembers();
  };

  return (
    <div className="container">
      <div className="top-row">
        <h2>Members</h2>
        <button className="btn" onClick={openAddModal}>+ Add Member</button>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Address</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {members.map((m) => (
              <tr key={m._id}>
                <td>{m.name}</td>
                <td>{m.email}</td>
                <td>{m.phone}</td>
                <td>{m.address}</td>
                <td>
                  <button className="btn" style={{ marginRight: "6px" }} onClick={() => openEditModal(m)}>Edit</button>
                  <button className="btn btn-danger" onClick={() => handleDelete(m._id)}>Delete</button>
                </td>
              </tr>
            ))}
            {members.length === 0 && (
              <tr><td colSpan="5" style={{ textAlign: "center", padding: "20px" }}>No members found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-box">
            <h3>{editingId ? "Edit Member" : "Add Member"}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Name</label>
                <input name="name" value={form.name} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input type="email" name="email" value={form.email} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input name="phone" value={form.phone} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label>Address</label>
                <input name="address" value={form.address} onChange={handleChange} />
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

export default Members;
