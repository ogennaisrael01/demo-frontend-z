export interface ApiUser {
  id: number;
  username: string;
}

export interface Post {
  id: string;
  content: string;
  created_at: string;
  user: ApiUser;
}

export interface Bookmark {
  id: string;
  post: Post;
}

export interface Collection {
  id: string;
  name: string;
  bookmarks: Bookmark | Bookmark[] | null;
  created_at: string;
}

export interface LoginResponse {
  token: string;
  user_id: string;
}

export interface Recommendation {
  collection_name: string;
  collection_exists: boolean;
}
