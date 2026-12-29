# MoodJournal

**A mood-aware digital journal with music and quote suggestions.**

Pick how you feel, write your entry, and MoodJournal suggests songs and a quote to match.

## Features

| Feature | What it does |
|---|---|
| Mood picker | Six moods: Happy, Sad, Angry, Anxious, Calm and Tired. The colour theme changes with the mood. |
| Journal entries | Write an entry with a title and see it in your history. |
| Music suggestions | Three songs listed for each mood (no audio playback yet). |
| Quotes | A quote to match the selected mood. |
| Analytics | Total entries and top mood. The weekly chart currently shows sample data. |
| Backend API | Sign up, log in, save entries and count moods, using MongoDB. |

## Current status

The frontend and backend are **not connected yet**. The frontend is a demo: any email signs you in, and new entries are lost when the page is refreshed.

## Architecture

```
frontend/
  moodjournal_app.html   the whole interface (HTML, CSS, JavaScript)
backend/
  server.js              Express API, MongoDB models, JWT authentication
  package.json           dependencies and start script
```

## Run it

**Frontend:** open `frontend/moodjournal_app.html` in a browser.

**Backend:** requires Node.js 20.19+ and MongoDB.

```
cd backend
npm install
```

Create a `.env` file inside `backend`:

```
MONGO_URI=mongodb://localhost:27017/moodjournal
JWT_SECRET=replace-with-a-long-random-value
PORT=5000
```

Then start the server:

```
npm start
```

The API runs at `http://localhost:5000`.

## API

| Method | Path | Body | Returns |
|---|---|---|---|
| POST | `/api/auth/register` | `{username, email, password}` | success message |
| POST | `/api/auth/login` | `{email, password}` | token and user |
| POST | `/api/entries` | `{title, content, mood, musicRecommended, dailyQuote}` | saved entry |
| GET | `/api/entries` | none | your entries, newest first |
| GET | `/api/analytics` | none | count of each mood |

The entry and analytics routes need the header `Authorization: Bearer <token>`.

## Security notes

- Passwords are hashed with bcrypt.
- Login tokens expire after 7 days.
- Set `JWT_SECRET` before sharing or deploying; the code has an insecure fallback value.
- Never commit your `.env` file.

## Roadmap

- Connect the frontend to the backend.
- Build the weekly chart from real entries.
- Add music playback.
