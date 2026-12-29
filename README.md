# MoodJournal

**A mood-aware digital journal for writing down your day and how you feel.**

Pick a mood and write your entry. MoodJournal suggests songs and a quote to match, and shows your entries and top mood.

## Features

| Feature | What it does |
|---|---|
| Mood picker | Happy, Sad, Angry, Anxious, Calm and Tired, each with its own colour theme |
| Journal | Write titled entries and browse your history |
| Music and quotes | Song suggestions and a quote for each mood (no audio playback yet) |
| Analytics | Total entries and top mood (the weekly chart shows sample data) |
| Accounts API | Sign up and log in with hashed passwords and JWT tokens |
| Journal API | Save entries, list them and count moods in MongoDB |

## Current status

The frontend is a demo and is **not connected to the backend yet**. Any email signs you in, and new entries are lost on refresh.

## Tech stack

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js, Express, MongoDB (Mongoose), bcryptjs, JSON Web Tokens

## Architecture

```
frontend/
  moodjournal_app.html   interface
backend/
  server.js              API, database models, authentication
  package.json           dependencies and start script
```

## Run it

**Frontend:** open `frontend/moodjournal_app.html` in a browser.

**Backend:** needs Node.js 20.19+ and MongoDB.

```
cd backend
npm install
```

Create `backend/.env`:

```
MONGO_URI=mongodb://localhost:27017/moodjournal
JWT_SECRET=replace-with-a-long-random-value
PORT=5000
```

Start the server:

```
npm start
```

## API

| Method | Path | Body | Returns |
|---|---|---|---|
| POST | `/api/auth/register` | `{username, email, password}` | success message |
| POST | `/api/auth/login` | `{email, password}` | token and user |
| POST | `/api/entries` | `{title, content, mood}` | saved entry |
| GET | `/api/entries` | none | your entries, newest first |
| GET | `/api/analytics` | none | count of each mood |

Entry and analytics routes need `Authorization: Bearer <token>`.

## Security notes

- Passwords are hashed with bcrypt.
- Tokens expire after 7 days.
- Always set `JWT_SECRET`; the code has an insecure fallback.
- Never commit `.env`.

## Roadmap

- Connect the frontend to the backend.
- Show real data in the weekly chart.
- Add music playback.
