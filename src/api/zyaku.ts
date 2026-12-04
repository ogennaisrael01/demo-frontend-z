import { request } from "./client";
import type {
  Collection,
  LoginResponse,
  Post,
  Recommendation,
} from "../types";

export function login(username: string, password: string): Promise<LoginResponse> {
  return request<LoginResponse>("/login/", {
    method: "POST",
    body: { username, password },
    authenticated: false,
  });
}

export async function getPosts(): Promise<Post[]> {
  const response = await request<{ posts: Post[] }>("/posts/");
  return response.posts;
}

export async function getCollections(): Promise<Collection[]> {
  const response = await request<{ collections: Collection[] }>("/collections/");
  return response.collections;
}

export async function getCollection(id: string): Promise<Collection> {
  const response = await request<{ collection: Collection }>(
    `/collections/${encodeURIComponent(id)}/`,
  );
  return response.collection;
}

export function suggestCollection(postContent: string): Promise<Recommendation> {
  return request<Recommendation>("/suggest/", {
    method: "POST",
    body: { post_content: postContent },
  });
}

export function createCollection(collectionName: string): Promise<Collection> {
  return request<Collection>("/collections/", {
    method: "POST",
    body: { collection_name: collectionName },
  });
}

export function bookmarkPost(postId: string, collectionName: string): Promise<{ message: string }> {
  return request<{ message: string }>("/bookmark/", {
    method: "POST",
    body: {
      post_id: postId,
      category_name: collectionName,
      collection_name: collectionName,
    },
  });
}
