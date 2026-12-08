# MediSlot Clinic Appointment Booking System

ITUE301: Advanced Web Development Frameworks — Open-Book Practical Examination (Set B)
ID:24IT101

## Tech Stack
- **Frontend:** React (Vite), React Router (`react-router-dom`), Context API
- **Backend:** Node.js, Express.js, Mongoose, `jsonwebtoken`, `bcrypt`, `node-cache`, Node.js `events`
- **Database:** MongoDB

## MongoDB Setup
1. Create a MongoDB Atlas cluster or start a local MongoDB server (`mongodb://127.0.0.1:27017/medislot`).
2. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI`, `JWT_SECRET`, and `PORT`.
3. Seed sample doctors and the doctor login account (`doctor@medislot.com` / `doctor123`):
   ```bash
   cd backend
   npm install
   npm run seed
   ```

## Run Instructions

### Backend
```bash
cd backend
npm install
npm start
```
(Starts Express server via `node server.js` on `http://localhost:5000`.)



### Frontend
Copy `frontend/.env.example` to `frontend/.env` (`VITE_API_URL=http://localhost:5000/api/v1`), then run:
```bash
cd frontend
npm install
npm run dev
```

## Task 2: Lazy Loading Bundle Size Comparison
Measured using `npm run build` (`vite build`):

| Build Stage | Main JS Bundle (`index-*.js`) | Lazy Chunk (`DoctorPanel-*.js`) |
|---|---|---|
| Before Lazy Loading | 274.83 kB (gzip: 86.89 kB) | — |
| After Lazy Loading (`React.lazy`) | 275.77 kB (gzip: 87.33 kB) | 0.47 kB (gzip: 0.33 kB) |

*(Note: After enabling `React.lazy`, `DoctorPanel` is split into its own chunk downloaded only when `/doctor` is visited; Vite's dynamic-import preload helper adds ~0.94 kB to the entry chunk.)*

## Task 3: Richardson Maturity Model Level
This API reaches **Level 2** of the Richardson Maturity Model because it models distinct resources under `/api/v1/` (such as `/doctors` and `/appointments/:id/cancel`) with proper HTTP methods (`GET`, `POST`, `PATCH`) and semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because responses do not include HATEOAS hypermedia links.

## Task 5: Cache Response-Time Evidence (`GET /api/v1/doctors`)
Measured against the running Express server connected to MongoDB Atlas:

| Cache Status | Run 1 (ms) | Run 2 (ms) | Run 3 (ms) | Average (ms) |
|---|---|---|---|---|
| MISS (MongoDB) | 32.26 | 41.10 | 56.41 | 43.26 |
| HIT (`node-cache`) | 1.23 | 1.18 | 1.25 | 1.22 |

Cache hits from in-memory `node-cache` average `1.22 ms` (~35x faster than MongoDB misses at `43.26 ms`) because responses are served directly from process memory without database network round-trips or queries.

## Task 5: Scaling Analysis (3 Backend Instances Behind a Load Balancer)
With 3 backend instances, in-memory `node-cache` is isolated per instance, so `PATCH /api/v1/doctors/:id` only invalidates one instance while the other two serve stale availability; replace it with a shared **Redis** cache. An in-process `EventEmitter` runs only inside the instance that handled `POST /appointments` and loses queued reminders on crash or restart; replace it with a durable external queue/broker such as **BullMQ (Redis) or RabbitMQ**. Concurrent `findOne` + `create` slot-clash checks across separate instances create a race condition allowing double bookings; enforce uniqueness atomically in MongoDB using a **partial unique index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` (`status: { $ne: 'cancelled' }`). Moving cache, background jobs, and concurrency locks out of process keeps every API instance **stateless**, so any instance can serve any request safely.
