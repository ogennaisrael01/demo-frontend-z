import { Bookmark } from "lucide-react";
import type { Post } from "../types";

export function PostCard({
  post,
  onBookmark,
}: {
  post: Post;
  onBookmark: (post: Post) => void;
}) {
  const published = new Date(post.created_at);
  const dateLabel = Number.isNaN(published.getTime())
    ? post.created_at
    : new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(published);

  return (
    <article className="post-card">
      <div className="post-meta">
        <span className="avatar" aria-hidden="true">{post.user.username.charAt(0).toUpperCase()}</span>
        <span className="post-author">{post.user.username}</span>
        <span className="meta-separator" aria-hidden="true">·</span>
        <time dateTime={post.created_at}>{dateLabel}</time>
      </div>
      <p className="post-content">{post.content}</p>
      <div className="post-card-footer">
        <span className="post-id">Post · {post.id.slice(0, 8)}</span>
        <button
          className="button button-outline bookmark-button"
          type="button"
          onClick={() => onBookmark(post)}
          aria-label={`Save post by ${post.user.username} to a collection`}
        >
          <Bookmark size={16} aria-hidden="true" />
          Save to collection
        </button>
      </div>
    </article>
  );
}
