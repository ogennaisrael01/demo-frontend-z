import { useCallback, useEffect, useState } from "react";
import { ArrowDown, LoaderCircle, RefreshCw, Sparkles } from "lucide-react";
import { getPosts } from "../api/zyaku";
import { BookmarkDialog } from "../components/BookmarkDialog";
import { Notice } from "../components/Notice";
import { PostCard } from "../components/PostCard";
import type { Post } from "../types";

export function PostsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activePost, setActivePost] = useState<Post | null>(null);
  const [success, setSuccess] = useState("");

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setPosts(await getPosts());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load posts.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadPosts(); }, [loadPosts]);

  function saved(collectionName: string) {
    setActivePost(null);
    setSuccess(`Saved to ${collectionName}.`);
    window.setTimeout(() => setSuccess(""), 4500);
  }

  return (
    <>
      <section className="page-heading">
        <div>
          <p className="eyebrow">Explore</p>
          <h1>Posts worth keeping.</h1>
          <p className="page-subtitle">Find a post, then let Zyaku suggest where it belongs.</p>
        </div>
        <a className="text-link" href="#posts">
          Browse posts <ArrowDown size={15} aria-hidden="true" />
        </a>
      </section>

      <section className="discovery-banner">
        <span className="banner-icon"><Sparkles size={18} aria-hidden="true" /></span>
        <div>
          <strong>A better place for every save</strong>
          <p>Collection recommendations come from the connected backend—not a guess in your browser.</p>
        </div>
      </section>

      {success && <Notice kind="success">{success}</Notice>}
      {error && (
        <div className="state-card">
          <Notice kind="error">{error}</Notice>
          <button className="button button-outline" type="button" onClick={() => void loadPosts()}>
            <RefreshCw size={15} aria-hidden="true" /> Try again
          </button>
        </div>
      )}
      {loading && (
        <div className="loading-state"><LoaderCircle className="spin" size={22} aria-hidden="true" /> Loading posts…</div>
      )}
      {!loading && !error && posts.length === 0 && (
        <div className="empty-state">
          <span className="empty-icon"><Sparkles size={22} aria-hidden="true" /></span>
          <h2>No posts to explore yet</h2>
          <p>Posts returned by Zyaku will show up here.</p>
        </div>
      )}
      {!loading && !error && posts.length > 0 && (
        <section id="posts" className="posts-section" aria-label="Posts">
          <div className="section-heading">
            <h2>Latest posts</h2>
            <span>{posts.length} {posts.length === 1 ? "post" : "posts"}</span>
          </div>
          <div className="posts-list">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} onBookmark={setActivePost} />
            ))}
          </div>
        </section>
      )}

      {activePost && (
        <BookmarkDialog post={activePost} onClose={() => setActivePost(null)} onSaved={saved} />
      )}
    </>
  );
}
