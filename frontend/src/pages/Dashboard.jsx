import { useEffect, useState } from "react";
import API from "../api/axios";

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalBooks: 0,
    totalMembers: 0,
    borrowed: 0,
    available: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [booksRes, membersRes, txRes] = await Promise.all([
          API.get("/books"),
          API.get("/members"),
          API.get("/borrow"),
        ]);

        const books = booksRes.data;
        const totalAvailable = books.reduce((sum, b) => sum + b.availableCopies, 0);
        const currentlyBorrowed = txRes.data.filter((t) => t.status === "borrowed").length;

        setStats({
          totalBooks: books.length,
          totalMembers: membersRes.data.length,
          borrowed: currentlyBorrowed,
          available: totalAvailable,
        });
      } catch (err) {
        console.error(err);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="container">
      <h2 style={{ marginBottom: "16px" }}>Dashboard</h2>
      <div className="stats-grid">
        <div className="stat-box">
          <h3>{stats.totalBooks}</h3>
          <p>Total Book Titles</p>
        </div>
        <div className="stat-box">
          <h3>{stats.available}</h3>
          <p>Copies Available</p>
        </div>
        <div className="stat-box">
          <h3>{stats.borrowed}</h3>
          <p>Currently Borrowed</p>
        </div>
        <div className="stat-box">
          <h3>{stats.totalMembers}</h3>
          <p>Total Members</p>
        </div>
      </div>
      <div className="card">
        <p>Welcome to your Library Management System. Use the navigation bar above to manage books, members, and borrow/return records.</p>
      </div>
    </div>
  );
};

export default Dashboard;
