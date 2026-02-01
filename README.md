# Smart Reconciliation & Audit System

A full-stack **Smart Reconciliation & Audit System** built using the **MERN stack (MongoDB, Express.js, React, Node.js)**.  
The application allows users to upload transaction files (CSV/Excel), reconcile them against system records, detect mismatches and duplicates, and maintain a complete, immutable audit trail.

---

##  Project Structure

Smart-Reconciliation-audit-system/
│
├── frontend/ # React (Vite) frontend
└── server/ # Node.js + Express backend


---

##  Requirements

Make sure you have the following installed:

- Node.js (v18+ recommended)
- npm
- MongoDB (local or MongoDB Atlas)
- Git

---

##  Getting Started

You must run the **backend and frontend in two separate terminals**.

---

##  1. Start the Backend (Server)

### Open Terminal 1

```bash
cd server
```
### install dependencies
```bash
npm install
```
### Create .env file inside server
```bash
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```
### to seed the database
```bash
npm run seed
```
### Start backend server
```bash
npm run dev
```
### backend runs on
```bash
http://localhost:5000
```


## 2. Open another terminal
```bash
cd frontend
```
### install dependencies
```bash
npm install
```
### Start frontend server
```bash
npm run dev
```
### frontend runs on
```bash
http://localhost:5173
```
### after running the application after uploading the sample document the output looks like
<img width="1856" height="950" alt="image" src="https://github.com/user-attachments/assets/28754d2a-ea33-424f-8f3a-83b08cf712ae" />
<img width="1920" height="904" alt="image" src="https://github.com/user-attachments/assets/6c6e7081-01b2-469f-b193-d46c8f0e79ed" />
