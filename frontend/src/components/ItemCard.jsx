import { useState } from "react";
import { Link } from "react-router-dom";

const formatDate = (dateStr) => {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const ItemCard = ({ item }) => {
  const [imgError, setImgError] = useState(false);

  return (
    <Link to={`/items/${item._id}`} className="item-card">
      <div className="item-thumb">
        {item.photoUrl && !imgError ? (
          <img
            src={item.photoUrl}
            alt={item.title}
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="item-placeholder">
            <div>{item.category}</div>
            <small style={{ fontWeight: 400 }}>No photo provided</small>
          </div>
        )}
      </div>

      <div className="item-body">
        <div className="item-badges">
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
            {item.status === "claimed" ? "Claimed" : "Open"}
          </span>
        </div>

        <h3 className="item-title">{item.title}</h3>

        <div className="item-meta">
          <span>
            <strong>Category:</strong> {item.category}
          </span>
          <span>
            <strong>Place:</strong> {item.place}
          </span>
          <span>
            <strong>Date:</strong> {formatDate(item.date)}
          </span>
        </div>

        <div className="item-footer">
          <span>By {item.postedBy?.name || "Campus User"}</span>
          <span style={{ color: "var(--primary)", fontWeight: 600 }}>
            View details &rarr;
          </span>
        </div>
      </div>
    </Link>
  );
};

export default ItemCard;
