import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { apiFetch } from "../api/apiClient";

const formatDate = (value) => new Date(value).toLocaleDateString(undefined, {
  year: "numeric", month: "short", day: "numeric",
});

const SimilarItemsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const type = searchParams.get("type") === "found" ? "found" : "lost";
  const category = searchParams.get("category") || "Other";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => setSearch(searchParams.get("search") || ""), [searchParams]);

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({ type, category, page: String(page), limit: "8" });
      const query = searchParams.get("search");
      if (query) params.set("search", query);
      const data = await apiFetch(`/api/items/similar?${params.toString()}`, { skipAuthRefresh: true });
      setItems(data.items || []);
      setTotal(data.total || 0);
      setPages(data.pages || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [type, category, page, searchParams]);

  useEffect(() => { loadItems(); }, [loadItems]);

  const runSearch = (event) => {
    event.preventDefault();
    const next = new URLSearchParams(searchParams);
    if (search.trim()) next.set("search", search.trim());
    else next.delete("search");
    next.delete("page");
    setSearchParams(next);
  };

  const changePage = (nextPage) => {
    const next = new URLSearchParams(searchParams);
    if (nextPage > 1) next.set("page", String(nextPage));
    else next.delete("page");
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main className="container similar-items-page">
      <Link to="/post" className="back-link">← Back to post form</Link>
      <header className="similar-items-header">
        <span className="section-eyebrow">QUICK CHECK BEFORE YOU POST</span>
        <h1>Possible {type} matches</h1>
        <p>Open {type} posts in <strong>{category}</strong>. If one is yours, open it and submit a claim instead of creating a duplicate post.</p>
      </header>

      <form className="similar-items-search" onSubmit={runSearch}>
        <label className="sr-only" htmlFor="similar-search">Search title, description, or campus location</label>
        <input id="similar-search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search title, details, or campus location" />
        <button type="submit" className="btn btn-primary">Search</button>
        {searchParams.get("search") && <button type="button" className="btn btn-outline" onClick={() => { setSearch(""); const next = new URLSearchParams(searchParams); next.delete("search"); next.delete("page"); setSearchParams(next); }}>Clear</button>}
      </form>

      <div className="similar-items-count">{loading ? "Searching posts…" : `${total} open ${type} post${total === 1 ? "" : "s"} found`}</div>
      {error && <div className="alert alert-error">{error}</div>}
      {loading ? <div className="card">Loading possible matches…</div> : items.length === 0 ? (
        <div className="empty-state similar-items-empty"><h2>No matching posts found</h2><p>Try a different search, or go back and publish your {type === "lost" ? "lost" : "found"} item.</p><Link to="/post" className="btn btn-primary">Back to post form</Link></div>
      ) : (
        <>
          <div className="similar-items-grid">
            {items.map((item) => (
              <article className="similar-item-card" key={item._id}>
                {item.photoUrl ? <img src={item.photoUrl} alt={item.title} className="similar-item-photo" /> : <div className="similar-item-photo similar-item-photo-empty">{item.category === "Books & Notes" ? "▤" : "◇"}</div>}
                <div className="similar-item-content">
                  <span className={`badge badge-${item.type}`}>{item.type}</span>
                  <h2>{item.title}</h2>
                  <p>{item.description || "No extra details provided."}</p>
                  <div className="similar-item-meta"><span>{item.place}</span><span>{formatDate(item.date)}</span><span>Posted by {item.postedBy?.name || "Campus user"}</span></div>
                  <Link to={`/items/${item._id}`} className="btn btn-outline btn-sm">View post &amp; claim <span>→</span></Link>
                </div>
              </article>
            ))}
          </div>
          {pages > 1 && <nav className="similar-pagination" aria-label="Match results pages"><button type="button" className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => changePage(page - 1)}>← Previous</button><span>Page {page} of {pages}</span><button type="button" className="btn btn-outline btn-sm" disabled={page >= pages} onClick={() => changePage(page + 1)}>Next →</button></nav>}
        </>
      )}
    </main>
  );
};

export default SimilarItemsPage;
