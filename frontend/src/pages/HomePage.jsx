import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { apiFetch } from "../api/apiClient";
import ItemCard from "../components/ItemCard";
import { ITEM_CATEGORIES } from "../constants/categories";
import { BoltIcon, BoxIcon, FileIcon, MapPinIcon, SearchIcon, ShieldIcon, UsersIcon } from "../components/Icons";

const HomePage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [place, setPlace] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (typeFilter !== "all") params.set("type", typeFilter);
      if (search.trim()) params.set("search", search.trim());
      if (category !== "All") params.set("category", category);
      if (place.trim()) params.set("place", place.trim());
      if (dateFrom) params.set("dateFrom", dateFrom);
      if (dateTo) params.set("dateTo", dateTo);
      const data = await apiFetch(`/api/items?${params.toString()}`, { skipAuthRefresh: true });
      setItems(data.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [typeFilter, search, category, place, dateFrom, dateTo]);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const resetFilters = () => {
    setTypeFilter("all"); setSearch(""); setCategory("All"); setPlace(""); setDateFrom(""); setDateTo("");
  };

  return (
    <main className="home-page">
      <div className="container home-container">
        <section className="home-hero">
          <div className="home-hero-copy">
            <span className="hero-kicker"><span className="live-dot" /> THE KRMU CAMPUS COMMUNITY</span>
            <h1 className="hero-title">Lost something?<br /><span>Found together.</span></h1>
            <p className="hero-subtitle">Your campus. Your community. Your items.</p>
            <p className="hero-desc">A trusted space for K.R. Mangalam students to report lost belongings, return found items, and help each other get back to what matters.</p>
            <div className="hero-actions">
              <Link to="/post?type=lost" className="btn btn-primary">Report a lost item <span aria-hidden="true">↗</span></Link>
              <Link to="/post?type=found" className="btn btn-outline">I found something</Link>
            </div>
            <div className="hero-social-proof"><div className="avatar-stack"><span>AK</span><span>RM</span><span>PS</span><span>+</span></div><span><strong>A community that cares</strong><br />Students helping students, every day.</span></div>
          </div>
          <div className="home-hero-visual">
            <img src="/images/krmu-campus.webp" alt="K.R. Mangalam University campus" />
            <div className="hero-photo-shade" />
            <div className="hero-campus-caption"><span className="caption-mark"><ShieldIcon size={19} /></span><span><strong>One campus. One community.</strong><small>FindIt · K.R. Mangalam University</small></span></div>
            <div className="hero-floating-card"><span className="floating-icon"><UsersIcon /></span><span><strong>Good things find their way back.</strong><small>Powered by our campus community</small></span><span className="floating-sparkle">✦</span></div>
          </div>
          <div className="hero-glow hero-glow-one" /><div className="hero-glow hero-glow-two" />
        </section>

        <section className="trust-strip" aria-label="FindIt benefits">
          <div className="trust-item"><span className="trust-icon"><ShieldIcon /></span><span><strong>Safe &amp; secure</strong><small>Your campus, your community</small></span></div>
          <div className="trust-item"><span className="trust-icon"><UsersIcon /></span><span><strong>Community powered</strong><small>Every student can help</small></span></div>
          <div className="trust-item"><span className="trust-icon"><BoltIcon /></span><span><strong>Quick to use</strong><small>Report in just a minute</small></span></div>
          <div className="trust-note"><span className="online-dot" /> Made for life at KRMU</div>
        </section>

        <section className="home-section intro-section">
          <div className="about-card">
            <div className="about-content"><span className="section-eyebrow">A LITTLE HELP GOES A LONG WAY</span><h2 className="section-title">Built for our campus community</h2><p>Lost a notebook between lectures? Found keys in the library? FindIt makes it easy to reconnect people with the things they thought were gone.</p>
              <div className="about-pillars"><div className="pillar-row"><span className="pillar-icon"><ShieldIcon /></span><span><strong>Trust, built in</strong><small>Private claims and secure campus accounts.</small></span></div><div className="pillar-row"><span className="pillar-icon"><UsersIcon /></span><span><strong>Better, together</strong><small>A kinder, more connected campus starts here.</small></span></div></div>
            </div>
            <div className="about-media"><img src="/images/krmu-campus-2.webp" alt="K.R. Mangalam students working together" /><div className="about-media-overlay"><span className="campus-seal"><UsersIcon /> Student-powered kindness</span></div></div>
          </div>
        </section>

        <section className="home-section features-card">
          <div className="section-header"><span className="section-eyebrow">MADE FOR THE WAY STUDENTS MOVE</span><h2 className="section-title">Everything you need, in one place</h2><p className="section-sub">A simpler way to turn a lost moment into a happy reunion.</p></div>
          <div className="features-grid">
            <article className="feature-tile"><span className="feature-icon"><FileIcon /></span><div><h3>Easy item reports</h3><p>Share the details that help your item find its way back.</p></div></article>
            <article className="feature-tile"><span className="feature-icon"><BoxIcon /></span><div><h3>Smart possible matches</h3><p>Helpful matches bring similar lost and found posts together.</p></div></article>
            <article className="feature-tile"><span className="feature-icon"><SearchIcon /></span><div><h3>Find it faster</h3><p>Search by item, category, campus spot, or date.</p></div></article>
            <article className="feature-tile"><span className="feature-icon"><ShieldIcon /></span><div><h3>Private &amp; secure</h3><p>Keep ownership claims and personal details protected.</p></div></article>
            <article className="feature-tile"><span className="feature-icon"><BoltIcon /></span><div><h3>Stay in the loop</h3><p>See what is happening with your posts and claims.</p></div></article>
            <article className="feature-tile"><span className="feature-icon"><UsersIcon /></span><div><h3>Campus community</h3><p>Small acts of honesty make a big difference for everyone.</p></div></article>
          </div>
        </section>

        <section className="home-section steps-card">
          <div className="section-header"><span className="section-eyebrow">THREE SIMPLE STEPS</span><h2 className="section-title">From lost to found, together.</h2></div>
          <div className="steps-grid"><article className="step-item"><span className="step-circle"><FileIcon /></span><h3><span className="step-num">1</span>Share the details</h3><p>Post what went missing or what you found.</p></article><article className="step-item"><span className="step-circle"><SearchIcon /></span><h3><span className="step-num">2</span>Find a match</h3><p>Browse campus posts or check suggested matches.</p></article><article className="step-item"><span className="step-circle"><UsersIcon /></span><h3><span className="step-num">3</span>Connect safely</h3><p>Submit a claim and coordinate a safe return.</p></article><article className="step-item"><span className="step-circle"><ShieldIcon /></span><h3><span className="step-num">4</span>Back together</h3><p>Close the loop and get back to your day.</p></article></div>
        </section>

        <section className="home-section browse-section" id="browse">
          <div className="browse-heading"><div><span className="section-eyebrow">THE LATEST FROM CAMPUS</span><h2 className="section-title">Browse lost &amp; found</h2><p className="section-sub">A little scroll could bring a big relief.</p></div><Link to="/post?type=lost" className="btn btn-primary">Post an item <span aria-hidden="true">↗</span></Link></div>
          <aside className="what-next-guide" aria-labelledby="what-next-title">
            <div className="guide-heading"><span className="guide-help-icon">?</span><div><h3 id="what-next-title">Not sure what to do?</h3><p>Start by checking the board. You may not need to create a new post.</p></div></div>
            <div className="guide-steps">
              <div className="guide-step"><span className="guide-step-number">01</span><p><strong>Found something?</strong> Search Lost Items first. If there’s no match, post it as Found.</p></div>
              <div className="guide-step"><span className="guide-step-number">02</span><p><strong>Lost something?</strong> Search Found Items first. If it isn’t listed, post a Lost report.</p></div>
              <div className="guide-step"><span className="guide-step-number">03</span><p><strong>Found a possible match?</strong> Submit a claim with details only the owner would know. Skip a duplicate post.</p></div>
            </div>
          </aside>
          <div className="filter-panel browse-filters">
            <div className="browse-filter-top"><div className="tabs">{[{ id: "all", label: "Everything" }, { id: "lost", label: "Lost items" }, { id: "found", label: "Found items" }].map(tab => <button key={tab.id} type="button" className={`tab-btn ${typeFilter === tab.id ? "active" : ""}`} onClick={() => setTypeFilter(tab.id)}>{tab.label}</button>)}</div><button type="button" className="reset-link" onClick={resetFilters}>Clear filters</button></div>
            <div className="filter-grid"><div className="form-group" style={{ marginBottom: 0 }}><label htmlFor="search-input">Search the board</label><div className="input-with-icon"><SearchIcon /><input id="search-input" type="text" placeholder="Try ‘blue water bottle’" value={search} onChange={e => setSearch(e.target.value)} /></div></div><div className="form-group" style={{ marginBottom: 0 }}><label htmlFor="category-select">Category</label><select id="category-select" value={category} onChange={e => setCategory(e.target.value)}><option value="All">All categories</option>{ITEM_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}</select></div><div className="form-group" style={{ marginBottom: 0 }}><label htmlFor="place-input">Campus location</label><div className="input-with-icon"><MapPinIcon /><input id="place-input" type="text" placeholder="Library, cafeteria..." value={place} onChange={e => setPlace(e.target.value)} /></div></div><div className="form-group" style={{ marginBottom: 0 }}><label htmlFor="date-from">From</label><input id="date-from" type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} /></div><div className="form-group" style={{ marginBottom: 0 }}><label htmlFor="date-to">To</label><input id="date-to" type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} /></div></div>
          </div>
          {error && <div className="alert alert-error">{error}</div>}
          {loading ? <div className="item-loading-grid" aria-label="Loading items"><div /><div /><div /></div> : items.length === 0 ? <div className="empty-state browse-empty"><span className="empty-icon"><SearchIcon size={26} /></span><h3>No matching items just yet</h3><p>Try another search, or be the first to add a report.</p><Link to="/post?type=lost" className="btn btn-outline">Report an item</Link></div> : <div className="items-grid">{items.map((item, index) => <div className="item-enter" style={{ "--item-index": index }} key={item._id}><ItemCard item={item} /></div>)}</div>}
        </section>

        <section className="community-banner"><img src="/images/krmu-campus-3.webp" alt="K.R. Mangalam students learning together" /><div className="community-banner-overlay"><div><span className="section-eyebrow">KRMU, LOOKING OUT FOR KRMU</span><h2>Good people make<br />a great campus.</h2><p>Every item returned is a reminder that we look out for each other.</p><Link to="/register" className="btn btn-white">Join the community <span aria-hidden="true">↗</span></Link></div><div className="community-shield"><ShieldIcon size={34} /><strong>Trust · Respect · Responsibility</strong><small>It starts with us.</small></div></div></section>
      </div>
      <footer className="site-footer"><div className="footer-inner"><Link to="/" className="footer-brand"><span className="footer-brand-mark"><ShieldIcon size={19} /></span><span><strong>FindIt</strong><small>K.R. Mangalam University</small></span></Link><div className="footer-pillars"><span>Secure &amp; private</span><span>Built for students</span><span>Better together</span></div><span className="footer-credit">Made for campus life <span>♥</span></span></div></footer>
    </main>
  );
};

export default HomePage;
