# SwiftParcel: Courier Booking & Tracking System

ITUE301 Open-Book Practical Examination, Set A
Roll No: 24DCE124 | Batch: B

## Run Steps

### MongoDB setup
1. Create a MongoDB Atlas cluster (or use a local MongoDB).
2. Copy `backend/.env.example` to `backend/.env` and fill in `MONGO_URI`, `JWT_SECRET` and `PORT` (5001).
3. Seed at least 3 hubs (one with `isOperational: false`) using Compass or mongosh.
4. Register a user, then set `role: "agent"` directly in MongoDB to create the agent account.

### Backend
```
cd backend
npm install
npm start
```
The server runs on http://localhost:5001.

### Frontend
```
cd frontend
npm install
npm run dev
```
Create `frontend/.env` with `VITE_API_URL=http://localhost:5001`.

## Richardson Maturity Model
The API reaches **Level 2**. It uses separate resources (`/auth`, `/hubs`, `/parcels`) and correct HTTP verbs with proper status codes. It does not return hypermedia links (HATEOAS), so it does not reach Level 3.

## Bundle Size (Task 2)

| Build | Main JS bundle | Gzip |
|---|---|---|
| Before lazy loading | 264.85 kB | 84.09 kB |
| After lazy loading | 266.58 kB | 84.77 kB |

AgentPanel is now a separate 0.23 kB chunk that downloads only when /agent is opened. The main bundle did not shrink because AgentPanel is only a small placeholder, and React.lazy/Suspense add a little code.

## Cache Response Times: GET /api/v1/hubs (Task 5)

| Run | MISS (ms) | HIT (ms) |
|---|---|---|
| 1 | 104 | 15 |
| 2 | 45 | 11 |
| 3 | 47 | 6 |
| **Average** | **65.3** | **10.7** |

HIT responses are about 6 times faster than MISS responses because they are served from node-cache memory and skip the MongoDB query.

## Scaling Analysis (Task 5d)
With 3 instances behind a load balancer, each instance has its own node-cache, so one instance can serve stale hub data after an agent updates a hub on another instance. The in-process EventEmitter only fires on the instance that handled the request, and a pending notification is lost if that instance crashes. I would replace node-cache with a shared Redis cache, and the EventEmitter with a message queue such as RabbitMQ or BullMQ. This keeps the instances stateless, so any instance can handle any request and no important state lives inside one process.
