# 🤝 Interactive Dialogue App: Girl & Boy

A beautiful, premium web application built with **React**, **TypeScript**, and **Vite** featuring two interactive characters: **Girl** and **Boy** chatting as polite and supportive friends. The app supports real-time text chatting, local high-quality Text-To-Speech (TTS) voiceovers, and dynamic character animation states.

---




https://github.com/user-attachments/assets/e4168171-3c31-4194-b894-04779d4db240








## ✨ Features

- **Dynamic Interactive Characters**:
  - **Girl**: Player-controlled character who sends messages.
  - **Boy**: AI-powered companion who responds with context-aware, respectful, and friendly messages.
  - **Character States**: Characters animate through `idle` and `talk` states based on the active dialogue.
- **AI Chat Integration**: Integrates with a local backend LLM (e.g., Llama.cpp, Ollama) configured with a custom supportive friend persona to generate polite, friendly, and helpful replies.
- **High-Quality Local TTS (Orpheus)**: Utilizes a local FastAPI Orpheus audio speech synthesis endpoint to voice characters' replies with natural, lifelike expression (supports `<laugh>`, `<sigh>`, `<chuckle>`, and `<gasp>` tags).
- **Audio Control Center**: An expandable audio panel to adjust background music volume, dialogue volume, and toggle mute. Includes a quick TTS voice testing feature.

---

## 🛠️ Technology Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Vanilla CSS for smooth transitions, professional layout, neutral shadows, and keyframe animations.
- **AI Backend**:
  - Chat completions API via a local server (e.g., Llama.cpp or Ollama).
  - Text-To-Speech API via a local `Orpheus-FastAPI` instance.

---

## 🚀 How to Run the Project

### 1. Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (v18+ recommended).

### 2. Installation
Clone the repository, navigate to the directory, and install dependencies:
```bash
npm install
```

### 3. Setup AI Services (Optional but Recommended)
The app connects to local endpoints for chat and voice. By default, it proxies:
- LLM Chat API (`/api/*`) to `http://localhost:11434` (Ollama) using the model `qwen3:4b`.
- TTS Voice API (`/v1/*`, `/audio/*`, `/speech/*`) to `http://localhost:5005` (Orpheus).

#### Customizing Ports & Model (e.g., Llama.cpp)
If you are using Llama.cpp, a custom port, or a different LLM model:
1. Copy the template configuration:
   ```bash
   cp .env.example .env.local
   ```
2. Open `.env.local` and adjust the variables. For example, to run **Gemma 4** on **Llama.cpp** (running on port `8082`):
   ```ini
   # Point to your local llama.cpp server
   VITE_LLM_API_URL=http://localhost:8082

   # Set the OpenAI-compatible chat completion endpoint path
   VITE_LLM_API_PATH=/api/v1/chat/completions

   # Set the model identifier loaded in llama.cpp
   VITE_LLM_MODEL_NAME=gemma-4-12b-q4-k-m
   ```
   * Adjust `VITE_TTS_API_URL` if your Text-to-Speech API destination is different.

### 4. Development Server
Run the local Vite development server:
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 5. Build for Production
To build a highly optimized distribution bundle:
```bash
npm run build
```

---

## 📂 Project Structure

- `src/`
  - `App.tsx` — Main layout, audio controls, chat state handlers, and sprite animation container.
  - `Components.tsx` — Modular components including the animating container (`Sprite`).
  - `App.css` — Custom professional styles, layout configurations, responsive controls, and animations.
- `public/`
  - `static/gif/` — Asset directory containing character animations for the active states (`girlidle.gif`, `boytalk.gif`, etc.).
  - `static/girl/` & `static/boy/` — Asset directories containing source/rendered PNG frames.
