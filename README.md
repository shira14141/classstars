# ⭐ ClassStars: a gamified reward app for school classrooms

ClassStars turns classroom motivation into a game. Teachers award stars to students for learning and good behaviour. Students who collect enough stars unlock a weekly prize game: a scratch card, a spinning wheel or a cup game. The prize itself comes from a prize list the teacher manages.

The interface is in Hebrew and built for elementary school classes.

## How it works

**Teachers**
- Create a class and get a join code for students
- Award 1–5 stars to a student, with a reason
- Manage the class prize list, with an emoji and a weight per prize (higher weight = more likely)
- Turn the prize game on or off and reset the weekly cycle
- See every student's star count and history

**Students**
- Join a class with the teacher's code
- Track their stars and the reasons they received them
- Once they have 10 stars, play one prize game per week (stars are spent when they play)
- See the history of prizes they won

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, React Router, Axios |
| Backend | Node.js, Express, TypeScript |
| Database | MongoDB with Mongoose |
| Auth & security | JWT, bcrypt password hashing, role-based access (teacher / student), Zod request validation, Helmet, CORS, rate limiting on auth routes |
| Deployment | Render (full app) or Vercel (client) |

## Architecture

```
client/  (React + Vite)
  pages/        Landing, Login, Register, TeacherDashboard, StudentDashboard, PrizeGamePage
  components/   auth forms, protected and role-based routes, layout, games (ScratchCard, SpinWheel, CupFlip, PrizeReveal)
  context/      AuthContext (JWT session), SoundContext (game sounds)
  api/axios.ts  API client that attaches the JWT to every request

server/  (Express REST API)
  models/       User, Class, Star, Prize, GamePlay
  routes/       /auth, /classes, /stars, /prizes, /games
  middleware/   JWT auth, role checks, Zod validation, central error handling
  utils/        weighted random prize selection, JWT helpers
```

### Main API endpoints

| Method | Endpoint | Who | Purpose |
|---|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | All | Sign up and log in |
| GET | `/api/classes/mine` | Teacher | The teacher's classes |
| GET | `/api/classes/:classId/students` | Teacher | Students and star counts |
| PATCH | `/api/classes/:classId/settings`, `/reset-week` | Teacher | Enable the game, start a new week |
| POST | `/api/stars` | Teacher | Award stars |
| GET | `/api/stars/student/:studentId` | Student / Teacher | Star history |
| GET / POST / PUT / DELETE | `/api/prizes` | Teacher | Manage prizes |
| GET | `/api/games/eligibility` | Student | Can the student play this week? |
| POST | `/api/games/play` | Student | Play and win a weighted-random prize |

### Game rules on the server

- A student needs 10 stars to play, and the stars are deducted atomically when they play, so a double click cannot spend them twice.
- One game per student per week, tracked per class week.
- Prizes are drawn with weighted random selection based on the weights the teacher sets.

## Running locally

Requirements: Node.js 20 and MongoDB (local or Atlas).

```bash
# install client and server dependencies
npm run install:all

# server (http://localhost:5000)
cd server
cp .env.example .env   # or create .env with the variables below
npm run dev

# client (http://localhost:5173), in a second terminal
cd client
npm run dev
```

Server environment variables:

| Variable | Description |
|---|---|
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret for signing tokens |
| `JWT_EXPIRES_IN` | Token lifetime (default `7d`) |
| `CLIENT_URL` | Allowed client origin for CORS |
| `PORT` | Server port (default `5000`) |

The client reads `VITE_API_URL` and defaults to `/api`.

## Deployment

`render.yaml` deploys the whole app as one Render web service: the client is built and served as static files by the Express server.
