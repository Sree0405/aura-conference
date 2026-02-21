📹 Realtime Video Meeting Platform (WebRTC + Realtime DB)

A modern, secure, and scalable video meeting platform built using WebRTC, Realtime Database, and Row-Level Security (RLS).
Designed for small teams, interviews, and private meetings (2–6 users) with real-time chat, signaling, and participant tracking.

✨ Features
🗄️ Backend

📁 Database Tables

rooms — Meeting rooms

participants — Active users in rooms

messages — In-room chat messages

signaling — WebRTC offers/answers/ICE candidates

🔒 Row Level Security (RLS)

Full access control on all tables

Users can only access their own rooms and messages

🛡️ Security-Definer Functions

Helper functions for validating room membership

Prevents unauthorized data access

⚡ Realtime Enabled

Live updates for:

Chat messages

Participants

Signaling data

🎨 Frontend

🌙 Dark SaaS UI with:

Glassmorphism effects

Gradient accents

Inter font

Responsive layout

🔐 Authentication

Email & password sign up/sign in

Secure session handling

📋 Dashboard

Create meetings

Copy invite links

Join via ID or URL

Manage active rooms

📹 Meeting Room

Dynamic video grid

Local camera preview

Adaptive layout

🎙️ Call Controls

Mute / Unmute

Camera On / Off

Screen Sharing

Leave Call

💬 Chat Panel

Real-time messaging

Realtime subscriptions

Message history

👥 Participants Panel

Live user list

Join/leave tracking

Presence indicators

🔗 WebRTC Integration

Peer-to-peer mesh networking

STUN servers for NAT traversal

Signaling via database

Offer / Answer / ICE exchange

⚠️ Best for small groups (2–6 users) using mesh architecture.

🏗️ Tech Stack
Frontend

React / Next.js (or similar)

WebRTC APIs

Realtime subscriptions

Tailwind / Custom CSS

Inter Font

Backend

PostgreSQL

Realtime Database

RLS Policies

Security-definer functions

Auth Provider

Networking

WebRTC (P2P Mesh)

STUN Servers

Database-based signaling

📁 Project Structure
/
├── frontend/
│   ├── components/
│   ├── pages/
│   ├── styles/
│   └── utils/
│
├── backend/
│   ├── migrations/
│   ├── functions/
│   └── policies/
│
└── README.md
🛠️ Database Schema
Rooms
id
name
owner_id
created_at
Participants
id
room_id
user_id
joined_at
status
Messages
id
room_id
user_id
content
created_at
Signaling
id
room_id
sender_id
type
payload
created_at
🔐 Security
Row Level Security

All tables use RLS to ensure:

Only room members can read/write

Only owners can delete rooms

Messages are private per room

Signaling data is isolated

Helper Functions

Example:

is_user_in_room(user_id, room_id)

Used inside RLS policies for validation.

🚀 Getting Started
1️⃣ Clone Repository
git clone https://github.com/Sree0405/aura-conference.git
cd video-meeting-app
2️⃣ Install Dependencies
npm install

or

yarn install
3️⃣ Environment Setup

Create .env:

NEXT_PUBLIC_API_URL=
NEXT_PUBLIC_AUTH_URL=
NEXT_PUBLIC_STUN_SERVER=
DATABASE_URL=
4️⃣ Setup Database

Run migrations:

npm run db:migrate

Enable RLS and functions:

npm run db:setup
5️⃣ Start Development Server
npm run dev

Open:

http://localhost:3000
📞 WebRTC Flow

User joins room

Creates offer

Saves offer to signaling table

Peer receives offer (Realtime)

Sends answer

ICE candidates exchanged

P2P connection established

Client A ↔ Database ↔ Client B

After handshake → Direct P2P media flow.

⚙️ Architecture
┌─────────────┐
│  Frontend   │
│ (WebRTC UI) │
└──────┬──────┘
       │
       │ Realtime + Auth
       ▼
┌─────────────┐
│   Database  │
│  (RLS + RT) │
└──────┬──────┘
       │
       │ Signaling
       ▼
┌─────────────┐
│   WebRTC    │
│   Peers     │
└─────────────┘
📈 Limitations

Mesh architecture does not scale well beyond 6 users

No SFU/MCU support (yet)

Dependent on peer network quality

🔮 Future Improvements

✅ SFU support (Janus / Mediasoup)

✅ Recording

✅ Screen annotations

✅ Mobile app

✅ Meeting scheduling

✅ Admin dashboard

🤝 Contributing

Contributions are welcome!

Fork repo

Create feature branch

Commit changes

Open PR

📄 License

MIT License

💡 Acknowledgements

WebRTC Community

Open Source Contributors

Realtime Database Providers