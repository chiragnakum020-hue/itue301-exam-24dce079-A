<<<<<<< HEAD
# MediSlot - Clinic Appointment Booking System

ITUE301 Open-Book Practical Examination, Set B (CSPIT, CHARUSAT)
Stack: React (Vite) + Express.js + MongoDB (Mongoose). Student: **<name>**, Roll no: **<roll-number>**, Batch: **<batch>**

## Folder structure

```
backend/    Express API (server.js, app.js, routes/, models/, middleware/, cache/, events/, listeners/, seed.js)
frontend/   React app (src/pages, src/components, src/context)
postman/    MediSlot.postman_collection.json  (import into Postman)
```

## MongoDB setup

**Option A - local MongoDB:** install MongoDB Community Server (+ Compass), make sure the MongoDB service is running, and use
`MONGO_URI=mongodb://127.0.0.1:27017/medislot`.

**Option B - MongoDB Atlas:** create a free M0 cluster, add a database user, allow your IP under Network Access, copy the connection string and put the database name at the end:
`MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/medislot`.

The database and collections are created automatically on first write. Seed data (4 doctors, one with `isAvailable: false`, plus demo logins) comes from `npm run seed`.

## Run the backend

```bash
cd backend
cp .env.example .env        # then edit MONGO_URI and JWT_SECRET (Windows: copy .env.example .env)
npm install
npm run seed                # one-time: doctors + demo users
npm start                   # or: node server.js   (API on http://localhost:5000)
```

Seeded logins: `doctor@medislot.com / Doctor@123` (role doctor), `patient@medislot.com / Patient@123` (patient), `admin@medislot.com / Admin@123`.
The doctor account is created with `role: 'doctor'` directly by the seed script; `/auth/register` always creates patients and ignores any role sent by the client.

## Run the frontend

```bash
cd frontend
cp .env.example .env        # VITE_API_URL=http://localhost:5000
npm install
npm run dev                 # http://localhost:5173
```

## REST endpoints (`/api/v1`)

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | /auth/register | Public | Register a patient (bcrypt hash, role always patient) |
| POST | /auth/login | Public | Verify password, issue JWT `{id, role}` (1h) |
| GET | /doctors | Public | List doctors with fees (cached 60s, `X-Cache` header) |
| PATCH | /doctors/:id | Doctor | Toggle `isAvailable` and clear the cache |
| POST | /appointments | Patient | Book an appointment |
| GET | /appointments/my | Patient | Logged-in patient's appointments |
| PATCH | /appointments/:id/cancel | Owner only | Cancel own appointment (403 otherwise) |
| PATCH | /appointments/:id/status | Doctor | Move to the next status (forward only) |

Middleware (each in `backend/middleware/`): `requestLogger` (global), `authGuard`, `authorize(...roles)`, `validateAppointment`, plus `errorHandler.js` (404 handler + global error handler registered last).
Passwords use `bcryptjs` (a pure-JS implementation of bcrypt). Mongoose models are `User`, `Doctor`, `Appointment`.

## Task 2 - Lazy loading evidence

Main JS bundle size from `npm run build` (`dist/assets/index-*.js`):

| Build | Main JS bundle (kB) | Gzip (kB) |
|---|---|---|
| Before lazy loading (static import of DoctorPanel) | ___ | ___ |
| After lazy loading (React.lazy + Suspense) | ___ | ___ |

Screenshots to add: (a) build output showing a separate `DoctorPanel-*.js` chunk, (b) DevTools Network tab on Slow 3G showing that chunk loads only when `/doctor` is opened.

## Task 3 - Richardson Maturity Model

**Level 2.** Resources have their own URIs (`/doctors`, `/appointments/:id`) and the API uses HTTP verbs and status codes (GET, POST, PATCH; 200, 201, 400, 401, 403, 404, 409) correctly.
It is not Level 3 because responses carry no hypermedia links (HATEOAS) telling the client what it can do next.

## Task 4 - Database error mapping (evidence)

All mapped in `middleware/errorHandler.js`. Reproduce with the "4 Error cases" folder in Postman and screenshot:

- Duplicate email (code 11000) -> `409 { "success": false, "message": "email already exists" }`
- Bad phone (ValidationError) -> `400 { "success": false, "message": "Validation failed", "errors": ["Phone number must be exactly 10 digits"] }`
- Invalid id such as `PATCH /api/v1/doctors/123` (CastError) -> `400 { "success": false, "message": "Invalid _id: 123" }`

## Task 5 - Caching, events and scaling

### (b) GET /api/v1/doctors response times (Postman)

| Request | X-Cache | Time (ms) |
|---|---|---|
| 1 | MISS | ___ |
| 2 | MISS | ___ |
| 3 | MISS | ___ |
| **Average MISS** | | ___ |
| 1 | HIT | ___ |
| 2 | HIT | ___ |
| 3 | HIT | ___ |
| **Average HIT** | | ___ |

Interpretation: ___ (one sentence, e.g. HIT is served from memory and skips the MongoDB round trip, so it is faster by roughly ___%).

### (c) Event-driven reminder evidence

Paste your own server console output here, showing the `[POST] [/api/v1/appointments] [201] [... ms]` line **before** `[REMINDER] done`:

```
(paste console output)
```

### (d) Scaling analysis (3 instances behind a load balancer)

`node-cache` and the `EventEmitter` live in each process's memory, so a `PATCH /doctors/:id` only clears the cache on the instance that handled it while the other two keep serving stale availability for up to 60s, and a booking event fires only on its own instance, so if that instance dies mid-reminder the SMS is lost.
The slot-clash check is a read-then-write: two instances can both find the slot free and both insert, giving a double booking.
Fixes: a shared Redis cache (delete the key there, or use pub/sub invalidation); a durable queue such as BullMQ/RabbitMQ with a worker for reminders; and a MongoDB unique partial index on `{doctorId, date, timeSlot}` for active (non-cancelled) appointments, so the database decides the winner and the loser gets a duplicate-key error mapped to 409.
All three follow stateless service design: instances keep no request-critical state in memory, so any instance can serve any request and instances can be added or killed freely (JWT auth is already stateless).

## Notes

- Dates are stored at midnight UTC so two bookings for the same day compare equal.
- Fee is computed only on the server: video = `Math.round(consultationFee * 0.8)`; any `fee` sent by the client is ignored.
=======
# itue301-exam-24dce079-A
>>>>>>> b70413afdbc9c96d1c17bbfcdc851736621dc652
