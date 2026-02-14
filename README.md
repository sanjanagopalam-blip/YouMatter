# YouMatter

A simple full-stack MVP for mood check-in, tone analysis, and support circle notifications.

## Tech stack

- **Frontend:** React (Vite), React Router, glassmorphism UI
- **Backend:** Node.js, Express
- **Storage:** JSON files in `/data`

## Setup and run

```bash
npm run install:all
npm run dev
```

- App: http://localhost:5173  
- API: http://localhost:3001  

## Features

- **Login:** Name + email, redirect to Dashboard
- **Dashboard:** Daily mood check-in (rule-based sentiment), mood history (last 7), low-mood alert with “Notify support circle” when last 3 entries are negative, tone analyzer (abusive words, always/never, excessive !!!)
- **Support Circle:** Add up to 3 contacts (name, relationship, 10-digit Indian phone starting with 6/7/8/9), list and remove
- **Notify:** Simulated SMS; modal shows success and list of contacts notified

## Scripts

| Script          | Description                          |
|-----------------|--------------------------------------|
| `npm run install:all` | Install root, client, and server deps |
| `npm run dev`   | Run server + client concurrently      |
| `npm run client`| Run Vite dev server only             |
| `npm run server`| Run Express server only               |
