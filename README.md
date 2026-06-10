# InstaClone

A full-stack Instagram clone built with React, Node.js, Express, MongoDB, and Socket.io.

## Features

- User authentication (JWT) — register, login, logout
- Create, like, comment, save, share, and delete posts
- Follow / unfollow users
- Real-time messaging via Socket.io
- Profile pages with posts grid and saved posts tab
- Profile picture upload (ImageKit)
- Notifications (like, comment, follow)
- Dark/Light theme toggle
- Responsive design with mobile sidebar
- User search

## Tech Stack

**Frontend:** React 19, Vite, React Router, Axios, Socket.io Client, Lucide React Icons  
**Backend:** Node.js, Express 5, MongoDB (Mongoose), Socket.io, JWT, Multer, ImageKit  
**Storage:** ImageKit (images), MongoDB Atlas (database)

## Project Structure

```
Insta_Clone-PJ-1/
├── Backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── db/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── Services/
│   │   ├── app.js
│   │   └── socket.js
│   ├── server.js
│   ├── package.json
│   └── .env
├── Frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── app.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB Atlas (or local MongoDB)
- ImageKit account (for image uploads)

### Environment Variables (Backend)

Create `Backend/.env`:

```env
PORT=3000
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/insta_clone
JWT_SECRET=my_jwt_secret
IMAGEKIT_PUBLIC_KEY=my_public_key
IMAGEKIT_PRIVATE_KEY=my_private_key
IMAGEKIT_URL_ENDPOINT=https://ik.imagekit.io/my_folder
```

### Install & Run

```bash
# Backend
cd Backend
npm install
npm run dev

# Frontend (new terminal)
cd Frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`, backend at `http://localhost:3000`.

## Deployment

### Backend — Render

1. Push code to GitHub
2. Create Web Service on Render
3. Root directory: `Backend`
4. Build command: `npm install`
5. Start command: `npm start`
6. Add all env vars from `.env`

### Frontend — Vercel

1. Create `Frontend/.env` with `VITE_API_URL=https://your-backend.onrender.com`
2. Replace all `http://localhost:3000` with the env variable
3. Connect repo on Vercel
4. Root directory: `Frontend`, Framework: Vite
5. Add `VITE_API_URL` environment variable

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | No | Register user |
| POST | /api/auth/login | No | Login user |
| GET | /api/auth/me | Yes | Get current user |
| POST | /api/create-post | Yes | Create post |
| GET | /api/posts | No | Get all posts |
| PUT | /api/like-post/:id | Yes | Like a post |
| POST | /api/comment-post/:id | Yes | Comment on post |
| DELETE | /api/delete-post/:id | Yes | Delete post |
| GET | /api/user/profile/:username | No | Get user profile |
| PUT | /api/user/edit-profile | Yes | Edit bio |
| PUT | /api/user/update-profile-pic | Yes | Upload profile pic |
| PUT | /api/user/follow/:id | Yes | Follow/unfollow |
| PUT | /api/user/save-post/:postId | Yes | Save/unsave post |
| GET | /api/user/saved-posts | Yes | Get saved posts |
| GET | /api/user/search?q= | No | Search users |
| GET | /api/user/suggestions | Yes | Get follow suggestions |
| GET | /api/notifications | Yes | Get notifications |
| PUT | /api/notifications/read-all | Yes | Mark all read |


## Learning Backend 
### Stay connect . --Priyanka Bhandari.
