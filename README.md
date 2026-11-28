# PostBloging

A small, full-stack blog for sharing thoughtful stories. The interface uses a quiet editorial layout, while the API keeps writing actions tied to the account that created each story.

## Stack

- React 19 and React Router
- Express 5 and Node.js
- MongoDB with Mongoose
- JWT sessions and bcrypt password hashing
- Cloudinary for optional story cover images

## Run locally

You need Node.js 20.19 or newer and a MongoDB database.

1. In `backend`, copy `.env.example` to `.env`, set `DATABASE_URI`, and replace `JWT_SECRET` with a long random value. Cloudinary values are optional unless you want image uploads.
2. Install and start the API:

   ```sh
   cd backend
   npm install
   npm run dev
   ```

3. In a second terminal, copy `frontend/.env.example` to `frontend/.env` and install and start the site:

   ```sh
   cd frontend
   npm install
   npm start
   ```

The API uses `PORT` when supplied and defaults to `3001`. Set `FRONTEND_URL` to the frontend origin; multiple origins can be comma-separated. The frontend reads its API origin from `VITE_API_URL`.

## Checks

```sh
cd backend && npm test
cd frontend && npm test
cd frontend && npm run build
```

The API health endpoint is `GET /health`. It returns `200` when MongoDB is connected and `503` while the database is unavailable.

## API overview

- `POST /api/auth/register` and `POST /api/auth/login` return a short-lived bearer token.
- `GET /api/posts` is public.
- Creating, editing, deleting, and liking stories requires `Authorization: Bearer <token>`.
- Only the account that created a story can edit or delete it.
- Cover image uploads accept JPG, PNG, and WebP up to 5 MB.

## Deployment notes

Configure `DATABASE_URI`, `JWT_SECRET`, `FRONTEND_URL`, and `PORT` in the backend host. Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` to enable image uploads. Set `VITE_API_URL` to the deployed API origin before building the frontend.

Older stories created before account ownership was added remain visible, but are read-only until they are assigned an owner. After setting `LEGACY_POST_OWNER_ID` in `backend/.env` to the account that should own those posts, run `npm run migrate:legacy-posts` from `backend` to assign them. Review the selected account before running the migration.
