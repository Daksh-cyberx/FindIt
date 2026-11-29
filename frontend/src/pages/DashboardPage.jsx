import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api/apiClient";

const formatDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

const DashboardPage = () => {
  const [activeTab, setActiveTab] = useState("received");
  const [receivedClaims, setReceivedClaims] = useState([]);
  const [submittedClaims, setSubmittedClaims] = useState([]);
  const [myItems, setMyItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [claimsRes, itemsRes] = await Promise.all([
        apiFetch("/api/claims/my"),
        apiFetch("/api/items/my"),
      ]);
      setReceivedClaims(claimsRes.receivedClaims || []);
      setSubmittedClaims(claimsRes.submittedClaims || []);
      setMyItems(itemsRes.items || []);
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleReviewClaim = async (claimId, status) => {
    setFeedback({ type: "", text: "" });
    try {
      const data = await apiFetch(`/api/claims/${claimId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setFeedback({ type: "success", text: data.message });
      await loadData();
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    }
  };

  const handleDeletePost = async (itemId) => {
    if (!window.confirm("Delete this post?")) return;
    try {
      await apiFetch(`/api/items/${itemId}`, { method: "DELETE" });
      setFeedback({ type: "success", text: "Post deleted." });
      await loadData();
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    }
  };

  return (
    <div className="container">
      <h1 style={{ marginTop: 0 }}>My Claims &amp; Posted Items</h1>

      {feedback.text && (
        <div
          className={`alert ${
            feedback.type === "success" ? "alert-success" : "alert-error"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="tabs">
        <button
          type="button"
          className={`tab-btn ${activeTab === "received" ? "active" : ""}`}
          onClick={() => setActiveTab("received")}
        >
          Claims to Review ({receivedClaims.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === "submitted" ? "active" : ""}`}
          onClick={() => setActiveTab("submitted")}
        >
          My Submitted Claims ({submittedClaims.length})
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === "posts" ? "active" : ""}`}
          onClick={() => setActiveTab("posts")}
        >
          My Posted Items ({myItems.length})
        </button>
      </div>

      {loading ? (
        <div className="card">Loading your activity...</div>
      ) : activeTab === "received" ? (
        receivedClaims.length === 0 ? (
          <div className="empty-state">
            No one has submitted a claim on your posted items yet.
          </div>
        ) : (
          <div style={{ display: "grid", gap: 14 }}>
            {receivedClaims.map((claim) => (
              <div key={claim._id} className="card">
                <div className="item-badges" style={{ marginBottom: 10 }}>
                  <strong>
                    Item:{" "}
                    {claim.item ? (
                      <Link
                        to={`/items/${claim.item._id}`}
                        style={{ color: "var(--primary)" }}
                      >
                        {claim.item.title}
                      </Link>
                    ) : (
                      "Removed item"
                    )}
                  </strong>
                  <span className={`badge badge-${claim.status}`}>
                    {claim.status}
                  </span>
                  {claim.isUrgent && <span className="badge badge-urgent">Urgent</span>}
                </div>
                <p style={{ margin: "6px 0" }}>
                  <strong>Claimant:</strong> {claim.claimant?.name} (
                  {claim.claimant?.email})
                </p>
                <p style={{ margin: "6px 0" }}>
                  <strong>Proof Message:</strong> {claim.message}
                </p>
                {claim.isUrgent && claim.urgentReason && (
                  <div className="urgent-reason-card"><strong>Urgency note (private)</strong><p>{claim.urgentReason}</p></div>
                )}
                {claim.contactInfo && (
                  <p style={{ margin: "6px 0" }}>
                    <strong>Contact:</strong> {claim.contactInfo}
                  </p>
                )}

                {claim.status === "pending" && (
                  <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
                    <button
                      type="button"
                      className="btn btn-success btn-sm"
                      onClick={() => handleReviewClaim(claim._id, "approved")}
                    >
                      Approve Claim
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => handleReviewClaim(claim._id, "rejected")}
                    >
                      Reject Claim
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )
      ) : activeTab === "submitted" ? (
        submittedClaims.length === 0 ? (
          <div className="empty-state">
            You haven&apos;t submitted any claims yet.
          </div>
        ) : (
          <div style={{ display: "grid", gap: 14 }}>
            {submittedClaims.map((claim) => (
              <div key={claim._id} className="card">
                <div className="item-badges" style={{ marginBottom: 8 }}>
                  <strong>
                    {claim.item ? (
                      <Link
                        to={`/items/${claim.item._id}`}
                        style={{ color: "var(--primary)" }}
                      >
                        {claim.item.title}
                      </Link>
                    ) : (
                      "Removed item"
                    )}
                  </strong>
                  <span className={`badge badge-${claim.status}`}>
                    {claim.status}
                  </span>
                  {claim.isUrgent && <span className="badge badge-urgent">Urgent</span>}
                </div>
                <p style={{ margin: "4px 0", color: "var(--text-muted)" }}>
                  Finder: {claim.finder?.name} | Submitted:{" "}
                  {formatDate(claim.createdAt)}
                </p>
                <p style={{ margin: "6px 0 0" }}>
                  <strong>Your Message:</strong> {claim.message}
                </p>
                {claim.isUrgent && claim.urgentReason && (
                  <div className="urgent-reason-card"><strong>Your private urgency note</strong><p>{claim.urgentReason}</p></div>
                )}
              </div>
            ))}
          </div>
        )
      ) : myItems.length === 0 ? (
        <div className="empty-state">
          You haven&apos;t posted any lost or found items yet.{" "}
          <Link to="/post" style={{ color: "var(--primary)", fontWeight: 600 }}>
            Post one now
          </Link>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 14 }}>
          {myItems.map((item) => (
            <div
              key={item._id}
              className="card"
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
                flexWrap: "wrap",
              }}
            >
              <div>
                <div style={{ display: "flex", gap: 8, marginBottom: 6 }}>
                  <span className={`badge badge-${item.type}`}>
                    {item.type}
                  </span>
                  <span className={`badge badge-${item.status}`}>
                    {item.status}
                  </span>
                </div>
                <Link
                  to={`/items/${item._id}`}
                  style={{ fontWeight: 700, fontSize: "1.05rem" }}
                >
                  {item.title}
                </Link>
                <div style={{ fontSize: "0.86rem", color: "var(--text-muted)" }}>
                  {item.category} &bull; {item.place} &bull;{" "}
                  {formatDate(item.date)}
                </div>
              </div>

              <div style={{ display: "flex", gap: 8 }}>
                <Link
                  to={`/items/${item._id}`}
                  className="btn btn-outline btn-sm"
                >
                  View
                </Link>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDeletePost(item._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
