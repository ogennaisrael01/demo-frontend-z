import { FormEvent, useCallback, useEffect, useState } from "react";
import { FolderPlus, LoaderCircle, Plus, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import { createCollection, getCollections } from "../api/zyaku";
import { Notice } from "../components/Notice";
import type { Collection } from "../types";

function bookmarkCount(collection: Collection): number | null {
  return Array.isArray(collection.bookmarks) ? collection.bookmarks.length : null;
}

export function CollectionsPage() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [createError, setCreateError] = useState("");
  const [createSuccess, setCreateSuccess] = useState("");

  const loadCollections = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setCollections(await getCollections());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load collections.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadCollections(); }, [loadCollections]);

  async function submitCollection(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || creating) return;
    setCreating(true);
    setCreateError("");
    setCreateSuccess("");
    try {
      await createCollection(name.trim());
      setName("");
      setCreateSuccess("Collection created.");
      await loadCollections();
    } catch (reason) {
      setCreateError(reason instanceof Error ? reason.message : "Could not create collection.");
    } finally {
      setCreating(false);
    }
  }

  return (
    <>
      <section className="page-heading collections-heading">
        <div>
          <p className="eyebrow">Your library</p>
          <h1>My collections.</h1>
          <p className="page-subtitle">A home for the ideas you want to find again.</p>
        </div>
      </section>

      <section className="create-collection-panel">
        <div className="create-copy">
          <span className="banner-icon"><FolderPlus size={18} aria-hidden="true" /></span>
          <div><strong>Start a collection</strong><p>Give a topic a name. Add posts as you explore.</p></div>
        </div>
        <form className="create-collection-form" onSubmit={submitCollection}>
          <label className="sr-only" htmlFor="collection-name">Collection name</label>
          <input
            id="collection-name"
            className="text-input"
            placeholder="e.g. Ideas to revisit"
            maxLength={255}
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <button className="button button-primary" type="submit" disabled={creating || !name.trim()}>
            {creating ? <LoaderCircle className="spin" size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
            Create
          </button>
        </form>
        {createError && <Notice kind="error">{createError}</Notice>}
        {createSuccess && <Notice kind="success">{createSuccess}</Notice>}
      </section>

      <section className="collections-section">
        <div className="section-heading">
          <h2>All collections</h2>
          {!loading && !error && <span>{collections.length}</span>}
        </div>
        {error && (
          <div className="state-card">
            <Notice kind="error">{error}</Notice>
            <button className="button button-outline" type="button" onClick={() => void loadCollections()}>
              <RefreshCw size={15} aria-hidden="true" /> Try again
            </button>
          </div>
        )}
        {loading && <div className="loading-state"><LoaderCircle className="spin" size={22} aria-hidden="true" /> Loading collections…</div>}
        {!loading && !error && collections.length === 0 && (
          <div className="empty-state">
            <span className="empty-icon"><FolderPlus size={22} aria-hidden="true" /></span>
            <h2>Your library starts here</h2>
            <p>Create a collection above, or save a post and follow Zyaku’s recommendation.</p>
          </div>
        )}
        {!loading && !error && collections.length > 0 && (
          <div className="collection-grid">
            {collections.map((collection, index) => {
              const count = bookmarkCount(collection);
              return (
                <Link className="collection-card" to={`/collections/${encodeURIComponent(collection.id)}`} key={collection.id}>
                  <div className={`collection-art collection-art-${index % 4}`}>
                    <span className="folder-glyph"><FolderPlus size={24} aria-hidden="true" /></span>
                  </div>
                  <div className="collection-card-copy">
                    <h3>{collection.name}</h3>
                    <p>{count === null ? "Saved posts unavailable" : `${count} ${count === 1 ? "saved post" : "saved posts"}`}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
