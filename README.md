# Independent Smart Collections demo

An independent React and TypeScript demo, not affiliated with Zyaku. It connects to the provided Django API and uses a restrained dark-and-yellow visual direction informed by the public Zyaku website. No Zyaku logos or wordmarks are included. The app does not add post metadata or generate its own collection recommendations.

## Requirements

- Node.js 20 or newer
- The Django backend running locally
- A backend account; `/login/` accepts a username and password

## Run locally (Windows PowerShell)

From this `frontend` directory:

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

In another terminal, start Django from the `backend` directory using the project's configured environment:

```powershell
python manage.py runserver
```

The Vite development server proxies `/api/*` to `http://127.0.0.1:8000/*`. If Django is listening elsewhere, update `VITE_API_PROXY_TARGET` in `.env`. Set `VITE_API_BASE_URL` to `/api` for local development. For production, configure a same-origin reverse proxy or backend CORS policy; the Django settings currently do not configure CORS.

The Gemini key belongs only in the backend environment. Do not put backend secrets in a `VITE_*` variable.

## Implemented

- Token login using the API's `{ username, password }` request and `{ token, user_id }` response; the token is stored in browser local storage and sent as `Authorization: Token …`.
- Posts from `GET /posts/`, rendered only with the returned `id`, `content`, `created_at`, and `user.username` fields.
- Bookmark dialog that requests `/suggest/` with the selected post's actual content, distinguishes Zyaku's recommendation from existing collections, and permits choosing an existing or new collection.
- Collection list, create form, and collection-detail view using the existing collection routes.
- Loading, empty, retry, and API error states; prevents duplicate clicks while a bookmark request is in flight and clears expired tokens on 401.
- Responsive layouts and keyboard-visible focus states.

## Backend contract and limitations

The API source inspected for this demo is in `../backend/bookmarks/` and `../backend/config/`.

| Route | Request / response observed |
| --- | --- |
| `POST /login/` | `{ username, password }` → `{ token, user_id }` |
| `GET /posts/` | `{ posts: [{ id, content, created_at, user: { id, username } }] }` |
| `GET /collections/` | Intended response `{ collections: [...] }`; each collection has `id`, `name`, `bookmarks`, and `created_at` |
| `POST /collections/` | `{ collection_name }`; implementation currently serializes the `(collection, created)` tuple from `get_or_create()` instead of the collection |
| `GET /collections/<uuid>/` | `{ collection: ... }`; the nested `bookmarks` serializer is not declared with `many=True` |
| `POST /suggest/` | `{ post_content }` → `{ collection_name, collection_exists }`; runs Gemini in the backend |
| `POST /bookmark/` | The demo sends `{ post_id, category_name, collection_name }` to cover the serializer/view name mismatch. The serializer only places declared fields into validated data, so the view still receives no `collection_name`; bookmark creation currently fails. |

These are backend defects, not frontend fallbacks. The demo displays the backend's errors and does not pretend a failed save or collection operation succeeded. The suggestion view also calls `.strip()` before checking for missing `post_content`; a missing value can therefore produce a server error. The backend returns no title, image, category, tags, or collection description/count/date beyond `created_at`, so the demo does not invent them. Pagination is not implemented in the inspected views.

The backend uses token authentication for protected routes. The inspected Django settings do not enable CORS, which is why the local Vite proxy is configured. The backend README did not document additional API contracts.

## Verify the frontend build

```powershell
npm run build
```

The live API flow requires a reachable Django server, a valid backend account, and a working Gemini configuration for recommendations. The current bookmark and collection-creation backend defects prevent successful end-to-end saves until corrected in the backend.
