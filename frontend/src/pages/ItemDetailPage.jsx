import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { apiFetch } from "../api/apiClient";
import { useAuth } from "../context/AuthContext";

const formatDate = (dateStr) =>
  new Date(dateStr).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

const ItemDetailPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin } = useAuth();

  const [item, setItem] = useState(null);
  const [possibleMatches, setPossibleMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [claimMessage, setClaimMessage] = useState("");
  const [contactInfo, setContactInfo] = useState("");
  const [isUrgent, setIsUrgent] = useState(false);
  const [urgentReason, setUrgentReason] = useState("");
  const [claimFeedback, setClaimFeedback] = useState({ type: "", text: "" });
  const [submittingClaim, setSubmittingClaim] = useState(false);

  useEffect(() => {
    let active = true;
    const loadItem = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await apiFetch(`/api/items/${id}`, {
          skipAuthRefresh: true,
        });
        if (active) {
          setItem(data.item);
          setPossibleMatches(data.possibleMatches || []);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadItem();
    return () => {
      active = false;
    };
  }, [id]);

  const handleClaimSubmit = async (e) => {
    e.preventDefault();
    setClaimFeedback({ type: "", text: "" });
    setSubmittingClaim(true);
    try {
      const data = await apiFetch("/api/claims", {
        method: "POST",
        body: JSON.stringify({
          itemId: item._id,
          message: claimMessage,
          contactInfo,
          isUrgent,
          urgentReason,
        }),
      });
      setClaimFeedback({ type: "success", text: data.message });
      setClaimMessage("");
      setContactInfo("");
      setUrgentReason("");
      setIsUrgent(false);
    } catch (err) {
      setClaimFeedback({ type: "error", text: err.message });
    } finally {
      setSubmittingClaim(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    try {
      await apiFetch(`/api/items/${item._id}`, { method: "DELETE" });
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="card">Loading item details...</div>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="container">
        <div className="alert alert-error">{error || "Item not found"}</div>
        <Link to="/" className="btn btn-outline">
          &larr; Back to Browse
        </Link>
      </div>
    );
  }

  const isOwner = user && item.postedBy?._id === user._id;
  const canDelete = isOwner || isAdmin;
  const justCreated = location.state?.justCreated;

  return (
    <div className="container">
      <div style={{ marginBottom: 14 }}>
        <Link to="/" className="btn btn-outline btn-sm">
          &larr; Back to Browse
        </Link>
      </div>

      {justCreated && (
        <div className="alert alert-success">
          Post published!{" "}
          {item.type === "lost" && possibleMatches.length > 0
            ? `We found ${possibleMatches.length} possible match(es) below.`
            : ""}
        </div>
      )}

      <div className="detail-layout">
        <div className="card">
          {item.photoUrl && (
            <img
              src={item.photoUrl}
              alt={item.title}
              className="detail-photo"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          )}

          <div className="item-badges" style={{ marginBottom: 12 }}>
            <span
              className={`badge ${
                item.type === "lost" ? "badge-lost" : "badge-found"
              }`}
            >
              {item.type}
            </span>
            <span
              className={`badge ${
                item.status === "claimed" ? "badge-claimed" : "badge-open"
              }`}
            >
              {item.status === "claimed" ? "Claimed / Resolved" : "Open"}
            </span>
          </div>

          <h1 style={{ margin: "0 0 12px" }}>{item.title}</h1>
          <p style={{ color: "var(--text-muted)", marginBottom: 18 }}>
            {item.description || "No additional description provided."}
          </p>

          <div className="item-meta" style={{ fontSize: "0.95rem", gap: 8 }}>
            <div>
              <strong>Category:</strong> {item.category}
            </div>
            <div>
              <strong>Place:</strong> {item.place}
            </div>
            <div>
              <strong>Date {item.type === "lost" ? "Lost" : "Found"}:</strong>{" "}
              {formatDate(item.date)}
            </div>
            <div>
              <strong>Posted By:</strong> {item.postedBy?.name}{" "}
              {item.postedBy?.campusId ? `(${item.postedBy.campusId})` : ""}
            </div>
          </div>

          {canDelete && (
            <div style={{ marginTop: 20, display: "flex", gap: 10 }}>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={handleDelete}
              >
                Delete Post
              </button>
              {isOwner && (
                <Link to="/my-activity" className="btn btn-outline btn-sm">
                  Review Claims on My Posts
                </Link>
              )}
            </div>
          )}
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>Claim This Item</h3>

          {item.status === "claimed" ? (
            <div className="alert alert-success" style={{ marginBottom: 0 }}>
              This item has already been claimed and approved by the finder.
            </div>
          ) : !isAuthenticated ? (
            <div>
              <p style={{ color: "var(--text-muted)" }}>
                Log in to submit a claim with ownership proof so the finder can
                verify and approve your request.
              </p>
              <Link to="/login" className="btn btn-primary">
                Login to Claim
              </Link>
            </div>
          ) : isOwner ? (
            <div className="alert alert-info" style={{ marginBottom: 0 }}>
              You posted this item. Any claims submitted by students will appear
              in your{" "}
              <Link to="/my-activity" style={{ textDecoration: "underline" }}>
                My Claims &amp; Posts
              </Link>{" "}
              dashboard for approval or rejection.
            </div>
          ) : (
            <form onSubmit={handleClaimSubmit}>
              {claimFeedback.text && (
                <div
                  className={`alert ${
                    claimFeedback.type === "success"
                      ? "alert-success"
                      : "alert-error"
                  }`}
                >
                  {claimFeedback.text}
                </div>
              )}

              <div className="form-group">
                <label htmlFor="claim-msg">
                  Proof of Ownership / Identifying Details *
                </label>
                <textarea
                  id="claim-msg"
                  rows={4}
                  required
                  minLength={5}
                  placeholder="Describe unique marks, stickers, lock-screen, contents, or serial details..."
                  value={claimMessage}
                  onChange={(e) => setClaimMessage(e.target.value)}
                />
              </div>

              <div className="urgent-claim-option">
                <label className="urgent-checkbox-row" htmlFor="claim-urgent">
                  <input
                    id="claim-urgent"
                    type="checkbox"
                    checked={isUrgent}
                    onChange={(e) => setIsUrgent(e.target.checked)}
                  />
                  <span><strong>This claim is urgent</strong><small>Tell the finder why you need a quick response.</small></span>
                </label>
                {isUrgent && (
                  <div className="form-group urgent-reason-field">
                    <label htmlFor="urgent-reason">Why is this urgent? *</label>
                    <textarea
                      id="urgent-reason"
                      rows={2}
                      required
                      maxLength={300}
                      placeholder="For example, my laptop is needed for an exam today."
                      value={urgentReason}
                      onChange={(e) => setUrgentReason(e.target.value)}
                    />
                    <small>This note is private to you and the finder. It won’t appear on the public item listing.</small>
                  </div>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="claim-contact">
                  Preferred Contact (Phone / Hostel / Email)
                </label>
                <input
                  id="claim-contact"
                  type="text"
                  placeholder="e.g. +91-98xxx or Hostel C-204"
                  value={contactInfo}
                  onChange={(e) => setContactInfo(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="btn btn-success"
                style={{ width: "100%" }}
                disabled={submittingClaim}
              >
                {submittingClaim ? "Submitting Claim..." : "Submit Claim"}
              </button>
            </form>
          )}
        </div>
      </div>

      {item.type === "lost" && (
        <section className="matches-section">
          <div className="matches-header">
            <div>
              <h2 style={{ margin: 0, color: "#1e3a8a" }}>
                Possible Matches Found on Campus
              </h2>
              <small style={{ color: "var(--text-muted)" }}>
                Showing open <strong>Found</strong> items with the same category (
                {item.category}), similar title keywords, and within 7 days of{" "}
                {formatDate(item.date)}.
              </small>
            </div>
            <span className="badge badge-open">
              {possibleMatches.length} Match{possibleMatches.length === 1 ? "" : "es"}
            </span>
          </div>

          {possibleMatches.length === 0 ? (
            <p style={{ margin: 0, color: "var(--text-muted)" }}>
              No matching found items within 7 days yet. Check back soon!
            </p>
          ) : (
            <div className="items-grid">
              {possibleMatches.map((match) => (
                <div key={match._id} className="match-card">
                  <div className="item-badges">
                    <span className="badge badge-found">Found Match</span>
                    <span className="badge badge-neutral">
                      {match.matchMeta.daysDifference === 0
                        ? "Same day"
                        : `${match.matchMeta.daysDifference} day(s) apart`}
                    </span>
                  </div>

                  <h3 style={{ margin: "4px 0" }}>{match.title}</h3>

                  <div className="keyword-pills">
                    {match.matchMeta.matchedKeywords.map((kw) => (
                      <span key={kw} className="keyword-pill">
                        keyword: {kw}
                      </span>
                    ))}
                    {match.matchMeta.samePlace && (
                      <span className="keyword-pill">Same place</span>
                    )}
                  </div>

                  <div className="item-meta">
                    <span>
                      <strong>Place:</strong> {match.place}
                    </span>
                    <span>
                      <strong>Date Found:</strong> {formatDate(match.date)}
                    </span>
                    <span>
                      <strong>Found By:</strong> {match.postedBy?.name}
                    </span>
                  </div>

                  <Link
                    to={`/items/${match._id}`}
                    className="btn btn-primary btn-sm"
                    style={{ marginTop: "auto" }}
                  >
                    Inspect &amp; Claim Match &rarr;
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};

export default ItemDetailPage;
