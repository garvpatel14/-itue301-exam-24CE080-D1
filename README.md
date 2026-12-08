# MediSlot Clinic Appointment Booking System

React (Vite) frontend and Express/MongoDB backend for Set B of ITUE301.

## Run locally

1. Copy `.env.example` to `backend/.env` and set `MONGO_URI`, `JWT_SECRET`, and `PORT`.
2. Copy `frontend/.env.example` to `frontend/.env` (the default API URL is correct for local use).
3. Run `npm install` in the root, `backend`, and `frontend` directories, or run `npm run install:all` from root.
4. Seed doctors with `cd backend; npm run seed`.
5. Start the backend: `cd backend; npm start`. Start the frontend separately: `cd frontend; npm run dev`.

The register endpoint always creates a patient. Create a doctor user in MongoDB with `role: 'doctor'` for Doctor Panel testing.

## API maturity

The API reaches Richardson Maturity Model Level 2: it exposes resource-oriented URLs and uses HTTP verbs/status codes correctly. It does not use HATEOAS links, so it does not reach Level 3.

## Lazy-loading evidence

| Build | Main JS bundle |
| --- | --- |
| Before lazy loading | Record after baseline build |
| With lazy-loaded DoctorPanel | `194.32 kB` (gzip `63.71 kB`); separate `DoctorPanel` chunk `0.50 kB` (gzip `0.31 kB`) |

## Cache timing evidence

| Request | MISS/HIT | Time (ms) |
| --- | --- | --- |
| 1 | MISS | Record in Postman |
| 2 | MISS | Record in Postman |
| 3 | MISS | Record in Postman |
| 4 | HIT | Record in Postman |
| 5 | HIT | Record in Postman |
| 6 | HIT | Record in Postman |

Average each group after collecting values. HIT responses avoid a MongoDB query and should normally be faster than MISS responses.

## Scaling analysis

With three backend instances, each `node-cache` is isolated, so invalidation is not shared; use Redis. Each in-process EventEmitter only emits on the instance serving the request; use a durable queue such as RabbitMQ or BullMQ. Two instances can pass the slot check simultaneously, so add a database-level unique constraint/transaction strategy for active slots. These changes preserve stateless backend instances behind the load balancer.
