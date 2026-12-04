import { useEffect, useState } from "react";
import { Bookmark, Check, LoaderCircle, Sparkles, X } from "lucide-react";
import { bookmarkPost, getCollections, suggestCollection } from "../api/zyaku";
import type { Collection, Post, Recommendation } from "../types";
import { Notice } from "./Notice";

export function BookmarkDialog({
  post,
  onClose,
  onSaved,
}: {
  post: Post;
  onClose: () => void;
  onSaved: (collectionName: string) => void;
}) {
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [suggestionError, setSuggestionError] = useState("");
  const [collectionsError, setCollectionsError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selected, setSelected] = useState("");
  const [newName, setNewName] = useState("");
  const [createMode, setCreateMode] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.allSettled([suggestCollection(post.content), getCollections()])
      .then(([suggestionResult, collectionResult]) => {
        if (!active) return;
        if (suggestionResult.status === "fulfilled") {
          setRecommendation(suggestionResult.value);
          setSelected(suggestionResult.value.collection_name);
        } else {
          setSuggestionError(
            suggestionResult.reason instanceof Error
              ? suggestionResult.reason.message
              : "Could not get a recommendation.",
          );
        }
        if (collectionResult.status === "fulfilled") {
          setCollections(collectionResult.value);
        } else {
          setCollectionsError(
            collectionResult.reason instanceof Error
              ? collectionResult.reason.message
              : "Could not load your collections.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [post.content]);

  const collectionName = createMode ? newName.trim() : selected.trim();
  const otherCollections = collections.filter(
    (collection) => collection.name !== recommendation?.collection_name,
  );

  async function save() {
    if (!collectionName || saving) return;
    setSaving(true);
    setSubmitError("");
    try {
      await bookmarkPost(post.id, collectionName);
      onSaved(collectionName);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Could not save this post.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="dialog-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !saving) onClose();
    }}>
      <section
        className="bookmark-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bookmark-title"
      >
        <header className="dialog-header">
          <div className="dialog-heading">
            <span className="dialog-icon"><Bookmark size={18} aria-hidden="true" /></span>
            <div>
              <p className="eyebrow">Save for later</p>
              <h2 id="bookmark-title">Choose a collection</h2>
            </div>
          </div>
          <button className="icon-button" type="button" onClick={onClose} disabled={saving} aria-label="Close dialog">
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        <div className="dialog-body">
          <p className="dialog-post-preview">{post.content}</p>
          {loading && (
            <p className="loading-inline"><LoaderCircle className="spin" size={17} aria-hidden="true" /> Finding a good fit…</p>
          )}

          {recommendation && (
            <section className="choice-section" aria-label="Recommended collection">
              <div className="section-label"><Sparkles size={14} aria-hidden="true" /> Backend recommendation</div>
              <label className={`choice-card recommendation-card ${!createMode && selected === recommendation.collection_name ? "selected" : ""}`}>
                <input
                  type="radio"
                  name="collection"
                  checked={!createMode && selected === recommendation.collection_name}
                  onChange={() => { setCreateMode(false); setSelected(recommendation.collection_name); }}
                />
                <span className="choice-copy">
                  <strong>{recommendation.collection_name}</strong>
                  <small>{recommendation.collection_exists ? "Already in your collections" : "A new collection will be created when saved"}</small>
                </span>
                <span className="recommendation-badge">Suggested</span>
              </label>
            </section>
          )}

          {otherCollections.length > 0 && (
            <section className="choice-section" aria-label="Existing collections">
              <div className="section-label">Choose an existing collection</div>
              <div className="collection-choices">
                {otherCollections.map((collection) => (
                  <label
                    className={`choice-card ${!createMode && selected === collection.name ? "selected" : ""}`}
                    key={collection.id}
                  >
                    <input
                      type="radio"
                      name="collection"
                      checked={!createMode && selected === collection.name}
                      onChange={() => { setCreateMode(false); setSelected(collection.name); }}
                    />
                    <span className="choice-copy"><strong>{collection.name}</strong></span>
                    {!createMode && selected === collection.name && <Check size={17} aria-hidden="true" />}
                  </label>
                ))}
              </div>
            </section>
          )}

          {(suggestionError || collectionsError) && (
            <div className="inline-errors">
              {suggestionError && <Notice kind="error">Recommendation unavailable: {suggestionError}</Notice>}
              {collectionsError && <Notice kind="error">Collections unavailable: {collectionsError}</Notice>}
            </div>
          )}

          <section className="choice-section">
            <div className="section-label">Or make a new collection</div>
            <label className={`choice-card ${createMode ? "selected" : ""}`}>
              <input
                type="radio"
                name="collection"
                checked={createMode}
                onChange={() => setCreateMode(true)}
              />
              <span className="choice-copy"><strong>Create a new collection</strong></span>
            </label>
            {createMode && (
              <input
                className="text-input new-collection-input"
                value={newName}
                onChange={(event) => setNewName(event.target.value)}
                maxLength={255}
                placeholder="Collection name"
                aria-label="New collection name"
                autoFocus
              />
            )}
          </section>

          {submitError && <Notice kind="error">{submitError}</Notice>}
        </div>

        <footer className="dialog-footer">
          <button className="button button-quiet" type="button" onClick={onClose} disabled={saving}>Cancel</button>
          <button
            className="button button-primary"
            type="button"
            onClick={save}
            disabled={!collectionName || saving}
          >
            {saving ? <LoaderCircle className="spin" size={16} aria-hidden="true" /> : <Bookmark size={16} aria-hidden="true" />}
            {saving ? "Saving…" : "Save post"}
          </button>
        </footer>
      </section>
    </div>
  );
}
