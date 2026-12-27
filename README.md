# Code Cabinet Studios (Adaptive HLS Video Streaming Platform) — Frontend Client

**Core stack:** `React`, `Create React App`, `HLS.js`, `Pusher websocket`, `Cloudinary signed upload`, `Axios`, `Vercel`

A production-ready React web application for an **adaptive bitrate video streaming and creator management platform**. Engineered around an asynchronous, event-driven media pipeline, it authorizes **cryptographically signed direct uploads** via Laravel, streams video payloads directly to **Cloudinary**, receives **real-time upload & HLS transcoding status notifications via Pusher WebSockets**, and delivers quality-selectable video playback.


> **[Live Demo](https://ccstudios-frontend-react.vercel.app/app)** &nbsp;|&nbsp; **[Backend API Repository](https://github.com/progssp/ccstudios_backend)**    

---

## Table of Contents
- [Recruiter & Reviewer Quick Access](#recruiter--reviewer-quick-access)
- [Screenshots / Preview](#screenshots--preview)
- [Key Features](#key-features)
- [End-to-End Upload & Streaming Architecture](#end-to-end-upload--streaming-architecture)
- [Engineering Decisions & Trade-Offs](#engineering-decisions--trade-offs)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Local Development Setup](#local-development-setup)
- [Environment Variables](#environment-variables)
- [Deployment (Vercel)](#deployment-vercel)
- [Security & Data Privacy Considerations](#security--data-privacy-considerations)
- [Roadmap & Planned Enhancements](#roadmap--planned-enhancements)
- [Author & Contact](#author--contact)
- [License](#license)

---

## Recruiter & Reviewer Quick Access

Want to test the signed upload pipeline, real-time webhook notifications, content dashboard, and adaptive quality switcher without creating a new account? Use the pre-configured demo credentials on the live deployment:

| Role | Username | Password |
| :--- | :--- | :--- |
| **Demo Creator** | `rebeca` | `sample` |

*(Note: The Laravel backend is hosted on Render's free tier; please allow ~30 seconds for the initial cold-start request if the server has been idle.)*

---

## Screenshots / Preview

> *Add screenshots or a short screen recording inside a `docs/` folder in your repository and update the paths below.*

| Adaptive Quality Selector (`1080p` / `720p` / `480p`) | Creator Dashboard |
| :---: | :---: |
| ![Video Player Preview](docs/quality_selector.png) | ![Creator Dashboard Preview](docs/user_dashboard.png) |
| User sign in | User sign up |
| ![Video Player Preview](docs/sign_in.png) | ![Creator Dashboard Preview](docs/sign_up.png) |
| Upload modal | App settings modal |
| ![Video Player Preview](docs/upload_modal.png) | ![Creator Dashboard Preview](docs/app_settings_modal.png) |
| User Dashboard Content Table | Content Edit Modal |
| ![Video Player Preview](docs/content_table.png) | ![Creator Dashboard Preview](docs/content_table_edit.png) |
| Content Delete Modal |
| ![Video Player Preview](docs/content_table_delete.png) |

---

## Key Features

- **Authentication & Protected Routing:** Full Sign In and Sign Up flows with persistent Laravel Passport OAuth Bearer token management and protected creator routes.

- **Cryptographically Signed Direct Uploads:**
  - Requests a short-lived upload signature and timestamp from the Laravel API before initiating file transfer.
  - Streams raw video files directly from the browser to Cloudinary with real-time progress tracking—preventing unauthorized storage usage and bypassing backend server memory limits.
- **Real-Time Webhook-Driven Notifications (Pusher):**
  - Subscribes to authenticated Pusher WebSocket channels upon login.
  - Delivers instant, asynchronous status updates triggered by Cloudinary webhooks (**Upload Complete** → **HLS Transcoding Complete**) without page reloads or HTTP polling.
- **Creator Dashboard (2 Core Modules):**
  - **Upload Studio:** Guided video upload interface with client-side file validation, upload progress indicator, and live transcoding feedback.
  - **Content Management Page:** Dedicated view for creators to inspect their uploaded videos, track processing states, edit metadata (title, description), and permanently delete assets from both the database and Cloudinary storage.
- **Adaptive Bitrate Video Player (`hls.js`):**
  - Cross-browser `.m3u8` stream playback with fallback support for native Safari HLS.
  - **Interactive Resolution Switcher:** Viewers can toggle seamlessly between transcoded resolutions (`Auto`, `1080p`, `720p`, `480p`, `360p`) based on preference or network bandwidth.

---

## End-to-End Upload & Streaming Architecture

```text
┌────────────────┐  1. Request Upload Signature     ┌──────────────────────┐
│                │ ───────────────────────────────► │                      │
│                │ ◄─────────────────────────────── │                      │
│                │     (Signed Params & Timestamp)  │                      │
│                │                                  │                      │
│  React Client  │  2. Signed Direct Video Upload   │  Laravel API Server  │
│    (Vercel)    │ ──────────────┐                  │       (Render)       │
│                │               ▼                  │                      │
│                │     ┌───────────────────┐        │                      │
│                │     │    Cloudinary     │ 3a. Upload Complete Webhook   │
│                │     │  (Storage & HLS   │ ──────►│                      │
│                │     │   Transcoding)    │ 3b. Transcode Complete Webhook│
│                │     └─────────┬─────────┘ ──────►│                      │
│                │               │                  │                      │
│                │  4. Real-Time Pusher Events      │                      │
│                │ ◄─────────────┼──────────────────┴──────────────────────┘
└───────┬────────┘     ("Upload Done" / "HLS Ready")
        │                        │
        └────────────────────────┘
           5. Adaptive HLS (.m3u8) Playback
```

---

## Engineering Decisions & Trade-Offs

### 1. Cryptographically Signed Direct Uploads (vs. Backend File Proxying)
* **Problem:** Routing 100MB+ video files through a lightweight Render server causes RAM spikes, blocks PHP worker threads, and hits HTTP gateway timeouts—while unsigned client uploads expose storage quotas to abuse.
* **Decision:** Implemented a two-step handshake where React requests a time-bound cryptographic signature from Laravel (`POST /system/api/v1/user/content-signature`) before streaming the file directly from the browser to Cloudinary.
* **Impact & Trade-off:** Eliminated backend bandwidth/memory bottlenecks and secured cloud storage, at the cost of managing an extra pre-upload handshake request.

### 2. Webhook + Pusher Event Pipeline (vs. Client-Side HTTP Polling)
* **Problem:** Multi-resolution HLS transcoding takes several seconds to minutes asynchronously. Polling a `/status` API every 3 seconds wastes server resources and creates delayed UI updates.
* **Decision:** Configured Cloudinary to fire webhooks to Laravel upon upload and transcoding completion, which immediately broadcast real-time events to React via Pusher WebSockets.
* **Impact & Trade-off:** Delivered sub-second UI notifications and zero idle API polling traffic, while requiring strict WebSocket channel authentication and reconnect handling.

### 3. Adaptive HLS Chunking (vs. Progressive MP4 Playback)
* **Problem:** Serving raw `.mp4` files forces users on fluctuating mobile networks to buffer entire large files and prevents dynamic quality switching.
* **Decision:** Transcoded uploads into `.m3u8` master playlists and segmented `.ts` chunks paired with `hls.js` on the frontend.
* **Impact & Trade-off:** Achieved near-instant playback startup and seamless switching between `1080p`, `720p`, and `480p`, accepting higher initial transcoding time on Cloudinary.

### 4. Explicit Player & Socket Teardown in React Hooks
* **Problem:** Navigating rapidly between video pages in a Single-Page Application (SPA) leaves orphaned `hls.js` network buffers and duplicate Pusher event listeners in memory.
* **Decision:** Encapsulated `hls.js` and Pusher subscriptions inside custom `useEffect` hooks with strict cleanup routines (`hls.destroy()` and `channel.unbind_all()`).
* **Impact & Trade-off:** Prevented browser memory leaks and duplicate toast notifications during long user sessions.

---

## Tech Stack
* **Core Library:** React 19 (Functional Components & Hooks)
* **Build Tool & Bundler:** Vite
* **Client-Side Routing:** React Router DOM v6
* **Adaptive Video Engine:** hls.js
* **Real-Time WebSockets:** pusher-js / laravel-echo
* **HTTP & API Client:** Axios (Request/Response Interceptors)
* **Styling:** Tailwind CSS (or CSS Modules)
* **Media Storage & Transcoding:** Cloudinary Signed Upload & Delivery CDN
* **Hosting & CI/CD:** Vercel (Automatic GitHub deployments + Global Edge CDN)

---
## Project Structure
![Directory Structure Preview](docs/dir_structure.png)
---

## Local Development Setup

Follow these steps to run the frontend client locally and connect it to the Laravel backend API.

### Prerequisites
Ensure the following tools are installed on your machine:
- **Node.js** `>= 18.0.0` (LTS recommended)
- **npm** `>= 9.0.0` (or `yarn` / `pnpm`)
- **Git**

### Step-by-Step Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/progssp/ccstudios_frontend_react
   cd ccstudios_frontend_react
2. **Install project dependencies:**
   ```bash
   npm install
3. **Configure environment variables:**
   ```bash
   cp .env.example .env
4. **Open .env file and update the values**

3. **Start the development server:**
   ```bash
   npm run dev
---

## Environment Variables
Create a **.env** file using **.env.example** as a template:
   ```bash
   REACT_APP_PUSHER_APP_KEY=your_app_key
   ```
---

## Deployment (Vercel)
1. Push the repository to Github.
2. Import the project into Vercel.
3. Configure all keys in **Project settings->Environment variables**
4. Ensure **vercel.json** is present in the root directory.
5. Every push to **main** triggers an automated production build and global edge CDN  deployment.
---
## Security & Data Privacy Considerations
Engineered with International software security and privacy standards in mind:
* **Zero secret exposure:** Private secrets(CLOUDINARY_API_SECRET, PUSHER_APP_SECRET, PASSPORT_KEYS) never touch the frontend bundle, uploads are authorized via time bound cryptographic signatures isdued by Laravel.

* **Authenticated Private channels:** Private Pusher channels are authorized via the Laravel ***/broadcasting/auth*** endpoint so users only receive real-time webhook notifications for their own media assets.

* **Server-verified Destructive Actions:** Deleting a video from content management page delegates ownership validation and Cloudinary storage removal strictly to the authenticated Laravel backend.
---
## Roadmap & Planned Enhancements
* **Chunked/Resumable uploads:** Support reliable uploads for large 1GB+ video files over unstable connecitons.

* **Keyboard Accessibility:** Add Youtube style player shortcuts.

* **Custom thumbnail selection:** Allow creators to pick or upload custom poster thumbnails alogside video stream.

* **Add Automated testing**
---
## Author & Contact
**Programmer name**:<br/>Shantanu Singh<br/>
Full Stack Programmer (React & Laravel)<br/>
Actively seeking full-time Software engineer/Full stack developer opportunities (India & Remote)
* **Github:** https://github.com/progssp
* **Youtube (Code Cabinet):** https://youtube.com/@codecabinet
* **Email:**:shantanusingh922@yahoo.com
---
## License
This project is open source and avilable under the MIT License. See the [LICENSE](./LICENSE) file for full details.





















