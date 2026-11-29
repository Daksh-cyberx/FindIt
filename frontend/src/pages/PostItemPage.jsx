import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { apiFetch } from "../api/apiClient";
import { ITEM_CATEGORIES } from "../constants/categories";

const todayIso = () => new Date().toISOString().split("T")[0];

const PostItemPage = () => {
  const [searchParams] = useSearchParams();
  const initialType =
    searchParams.get("type") === "found" ? "found" : "lost";

  const navigate = useNavigate();

  const [type, setType] = useState(initialType);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(ITEM_CATEGORIES[0]);
  const [place, setPlace] = useState("");
  const [date, setDate] = useState(todayIso());
  const [photoUrl, setPhotoUrl] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [similarItems, setSimilarItems] = useState({ items: [], total: 0 });
  const [checkingItems, setCheckingItems] = useState(false);
  const [matchCheckError, setMatchCheckError] = useState("");

  useEffect(() => {
    let active = true;
    let timeoutId;
    const checkOppositePosts = async () => {
      setCheckingItems(true);
      setSimilarItems({ items: [], total: 0 });
      setMatchCheckError("");
      try {
        const oppositeType = type === "lost" ? "found" : "lost";
        const params = new URLSearchParams({ type: oppositeType, category, limit: "3" });
        if (title.trim()) params.set("search", title.trim());
        const data = await apiFetch(`/api/items/similar?${params.toString()}`, {
          skipAuthRefresh: true,
        });
        if (active) setSimilarItems({ items: data.items || [], total: data.total || 0 });
      } catch (err) {
        if (active) setMatchCheckError(err.message);
      } finally {
        if (active) setCheckingItems(false);
      }
    };
    timeoutId = window.setTimeout(checkOppositePosts, title.trim() ? 300 : 0);
    return () => { active = false; window.clearTimeout(timeoutId); };
  }, [type, category, title]);

  const oppositeType = type === "lost" ? "found" : "lost";
  const matchesParams = new URLSearchParams({ type: oppositeType, category });
  if (title.trim()) matchesParams.set("search", title.trim());
  const viewAllMatchesUrl = `/matches?${matchesParams.toString()}`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const data = await apiFetch("/api/items", {
        method: "POST",
        body: JSON.stringify({
          type,
          title,
          category,
          place,
          date,
          photoUrl,
          description,
        }),
      });
      navigate(`/items/${data.item._id}`, {
        state: {
          justCreated: true,
          initialMatchesCount: data.possibleMatches?.length || 0,
        },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: 660, margin: "0 auto" }}>
        <h2 style={{ marginTop: 0 }}>Post a Lost or Found Item</h2>
        <p style={{ color: "var(--text-muted)", marginTop: -6 }}>
          Before publishing, FindIt checks for open posts in the same category
          with the opposite status, so you can review possible matches first.
        </p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="tabs">
            <button
              type="button"
              className={`tab-btn ${type === "lost" ? "active" : ""}`}
              onClick={() => setType("lost")}
            >
              I Lost Something
            </button>
            <button
              type="button"
              className={`tab-btn ${type === "found" ? "active" : ""}`}
              onClick={() => setType("found")}
            >
              I Found Something
            </button>
          </div>

          <section className="similar-post-check" aria-live="polite">
            <div className="similar-post-heading">
              <div>
                <span className="section-eyebrow">QUICK CHECK BEFORE YOU POST</span>
                <h3>{similarItems.total > 0 ? `${similarItems.total} possible ${oppositeType} match${similarItems.total === 1 ? "" : "es"}` : `Check ${oppositeType} posts in ${category}`}</h3>
              </div>
              {checkingItems && <span className="similar-post-loading">Checking…</span>}
            </div>
            {matchCheckError ? (
              <p className="similar-post-empty">Couldn’t check existing posts right now. You can still publish and browse later.</p>
            ) : !checkingItems && similarItems.total === 0 ? (
              <p className="similar-post-empty">No open {oppositeType} posts match this category{title.trim() ? " and title search" : ""}.</p>
            ) : (
              <>
                <div className="similar-post-list">
                  {similarItems.items.map((match) => (
                    <Link to={`/items/${match._id}`} target="_blank" rel="noreferrer" className="similar-post-row" key={match._id}>
                      {match.photoUrl ? <img src={match.photoUrl} alt="" /> : <span className="similar-post-placeholder">{match.category === "Books & Notes" ? "▤" : "◇"}</span>}
                      <span className="similar-post-info"><strong>{match.title}</strong><small>{match.place} · {new Date(match.date).toLocaleDateString()}</small></span>
                      <span className={`badge badge-${match.type}`}>{match.type}</span>
                      <span className="similar-post-arrow">↗</span>
                    </Link>
                  ))}
                </div>
                <div className="similar-post-actions"><Link to={viewAllMatchesUrl} className="similar-post-view-all">View all {similarItems.total} matches <span>→</span></Link><small>Review a likely match before publishing to avoid duplicates.</small></div>
              </>
            )}
          </section>

          <div className="form-group">
            <label htmlFor="item-title">Item Title *</label>
            <input
              id="item-title"
              type="text"
              required
              placeholder="e.g. Black Apple AirPods Pro Case"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="filter-grid" style={{ marginBottom: 14 }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="item-category">Category *</label>
              <select
                id="item-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {ITEM_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="item-date">
                Date {type === "lost" ? "Lost" : "Found"} *
              </label>
              <input
                id="item-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="item-place">Campus Place / Location *</label>
            <input
              id="item-place"
              type="text"
              required
              placeholder="e.g. Main Library 2nd Floor"
              value={place}
              onChange={(e) => setPlace(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="item-photo">Photo URL (optional)</label>
            <input
              id="item-photo"
              type="url"
              placeholder="https://example.com/item-photo.jpg"
              value={photoUrl}
              onChange={(e) => setPhotoUrl(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="item-desc">Description &amp; Identifying Details</label>
            <textarea
              id="item-desc"
              rows={4}
              placeholder="Color, brand, stickers, or where it was last seen..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting
              ? "Posting..."
              : `Publish ${type === "lost" ? "Lost" : "Found"} Item`}
          </button>
        </form>
      </div>
    </div>
  );
};

export default PostItemPage;
