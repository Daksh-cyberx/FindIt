import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api/apiClient";

const formatDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

const AdminPage = () => {
  const [stats, setStats] = useState(null);
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, itemsRes] = await Promise.all([
        apiFetch("/api/admin/stats"),
        apiFetch("/api/admin/items"),
      ]);
      setStats(statsRes.stats);
      setItems(itemsRes.items || []);
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleRemoveFakePost = async (itemId, title) => {
    if (
      !window.confirm(
        `Remove "${title}" as a fake/invalid post? This also deletes its claims.`
      )
    ) {
      return;
    }

    setFeedback({ type: "", text: "" });
    try {
      const data = await apiFetch(`/api/admin/items/${itemId}`, {
        method: "DELETE",
      });
      setFeedback({ type: "success", text: data.message });
      await loadAdminData();
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    }
  };

  const filteredItems = items.filter((item) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.place.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      (item.postedBy?.name || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="container">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          flexWrap: "wrap",
          marginBottom: 18,
        }}
      >
        <div>
          <h1 style={{ margin: 0 }}>Security Staff Moderation Panel</h1>
          <p style={{ margin: "4px 0 0", color: "var(--text-muted)" }}>
            RBAC-protected admin console to audit campus posts and remove fake
            listings.
          </p>
        </div>
        <span className="badge badge-admin">Admin / Security Staff</span>
      </div>

      {feedback.text && (
        <div
          className={`alert ${
            feedback.type === "success" ? "alert-success" : "alert-error"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{stats.totalItems}</div>
            <div className="stat-label">Total Posts</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.lostItems}</div>
            <div className="stat-label">Lost Reports</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.foundItems}</div>
            <div className="stat-label">Found Reports</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.claimedItems}</div>
            <div className="stat-label">Resolved / Claimed</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.pendingClaims}</div>
            <div className="stat-label">Pending Claims</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.totalUsers}</div>
            <div className="stat-label">Registered Users</div>
          </div>
        </div>
      )}

      <div className="card">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            marginBottom: 14,
            flexWrap: "wrap",
          }}
        >
          <h3 style={{ margin: 0 }}>All Campus Posts ({filteredItems.length})</h3>
          <input
            type="text"
            style={{ maxWidth: 280 }}
            placeholder="Filter by title, place, user..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <p>Loading moderation queue...</p>
        ) : filteredItems.length === 0 ? (
          <div className="empty-state">No posts match this filter.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Place</th>
                  <th>Date</th>
                  <th>Posted By</th>
                  <th>Status</th>
                  <th>Claims</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <span className={`badge badge-${item.type}`}>
                        {item.type}
                      </span>
                    </td>
                    <td>
                      <Link
                        to={`/items/${item._id}`}
                        style={{ color: "var(--primary)", fontWeight: 600 }}
                      >
                        {item.title}
                      </Link>
                    </td>
                    <td>{item.category}</td>
                    <td>{item.place}</td>
                    <td>{formatDate(item.date)}</td>
                    <td>
                      {item.postedBy?.name || "Unknown"}
                      <br />
                      <small style={{ color: "var(--text-muted)" }}>
                        {item.postedBy?.email}
                      </small>
                    </td>
                    <td>
                      <span className={`badge badge-${item.status}`}>
                        {item.status}
                      </span>
                    </td>
                    <td>{item.claimCount}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() =>
                          handleRemoveFakePost(item._id, item.title)
                        }
                      >
                        Remove Fake Post
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPage;
