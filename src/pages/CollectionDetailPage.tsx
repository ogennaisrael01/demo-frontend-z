import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Bookmark, LoaderCircle, RefreshCw } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { getCollection } from "../api/zyaku";
import { Notice } from "../components/Notice";
import type { Collection } from "../types";

export function CollectionDetailPage() {
  const { collectionId = "" } = useParams();
  const [collection, setCollection] = useState<Collection | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCollection = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setCollection(await getCollection(collectionId));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load this collection.");
    } finally {
      setLoading(false);
    }
  }, [collectionId]);

  useEffect(() => { void loadCollection(); }, [loadCollection]);

  return (
    <>
      <Link to="/collections" className="back-link"><ArrowLeft size={16} aria-hidden="true" /> All collections</Link>
      {error && (
        <div className="state-card">
          <Notice kind="error">{error}</Notice>
          <button className="button button-outline" type="button" onClick={() => void loadCollection()}>
            <RefreshCw size={15} aria-hidden="true" /> Try again
          </button>
        </div>
      )}
      {loading && <div className="loading-state"><LoaderCircle className="spin" size={22} aria-hidden="true" /> Loading collection…</div>}
      {!loading && !error && collection && (
        <>
          <section className="detail-heading">
            <div className="detail-icon"><Bookmark size={20} aria-hidden="true" /></div>
            <div>
              <p className="eyebrow">Collection</p>
              <h1>{collection.name}</h1>
              <p className="page-subtitle">{new Date(collection.created_at).toLocaleDateString(undefined, { dateStyle: "long" })}</p>
            </div>
          </section>
          <section className="collection-posts-section">
            <div className="section-heading">
              <h2>Saved posts</h2>
              {Array.isArray(collection.bookmarks) && <span>{collection.bookmarks.length}</span>}
            </div>
            {!Array.isArray(collection.bookmarks) && (
              <Notice kind="error">The backend did not return collection bookmarks in a readable list.</Notice>
            )}
            {Array.isArray(collection.bookmarks) && collection.bookmarks.length === 0 && (
              <div className="empty-state compact-empty">
                <h2>Nothing saved here yet</h2>
                <p>Explore posts and save one to this collection.</p>
                <Link className="button button-outline" to="/posts">Explore posts</Link>
              </div>
            )}
            {Array.isArray(collection.bookmarks) && collection.bookmarks.length > 0 && (
              <div className="posts-list">
                {collection.bookmarks.map((bookmark) => (
                  <article className="post-card saved-post-card" key={bookmark.id}>
                    <div className="post-meta">
                      <span className="avatar" aria-hidden="true">{bookmark.post.user.username.charAt(0).toUpperCase()}</span>
                      <span className="post-author">{bookmark.post.user.username}</span>
                      <span className="meta-separator" aria-hidden="true">·</span>
                      <time dateTime={bookmark.post.created_at}>
                        {new Date(bookmark.post.created_at).toLocaleDateString(undefined, { dateStyle: "medium" })}
                      </time>
                    </div>
                    <p className="post-content">{bookmark.post.content}</p>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </>
  );
}
