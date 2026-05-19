# ⚡ EV Fleet Control Dashboard (React + Vite)

A modern and scalable **EV Fleet Management Dashboard** built using **React + Vite**, designed for real-time monitoring, analytics, and control of electric vehicle fleets.

---

## 🚀 Tech Stack

* ⚛️ React (Frontend UI)
* ⚡ Vite (Fast build tool)
* 🎨 Tailwind CSS (Styling)
* 📊 Recharts (Data visualization)
* 🌍 React Leaflet (Maps integration)
* 🔌 Socket.io Client (Real-time updates)

---

## 📁 Project Structure

```
EV-FLEET-CONTROL/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── public/
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── models/
│   │   ├── services/
│   │   ├── config/
│   │   └── server.js
│   ├── tests/
│   │   ├── unit/
│   │   ├── integration/
│   │   │   └── api/
│   ├── package.json
│   └── .env
```

---

## ⚙️ Getting Started

### 📌 1. Clone the Repository

```bash
git clone https://github.com/Chavan777/Ev-Fleet-Control-Dashboard.git
cd frontend
```

---

### 📌 2. Install Dependencies

```bash
npm install
```

---

### 📌 3. Run Development Server

```bash
npm run dev
```

👉 Open: `http://localhost:5173`

---

### 📌 4. Build for Production

```bash
npm run build
```

👉 Output will be generated in:

```
dist/
```

---

### 📌 5. Preview Production Build

```bash
npm run preview
```

---

## 🌐 Deployment

### 🚀 Deploy on Vercel

* Set **Root Directory** → `frontend`
* Build Command → `npm run build`
* Output Directory → `dist`

---

## 🔐 Environment Variables

If required, create a `.env` file in the root:

```
VITE_API_URL=your_backend_url
```

Access in code:

```js
import.meta.env.VITE_API_URL
```

---

## 🧠 Features

* 📊 Real-time fleet analytics
* 🚗 Vehicle tracking dashboard
* 🔋 Battery & charging monitoring
* 📍 Interactive maps integration
* ⚡ Fast performance with Vite
* 🔄 Live updates with WebSockets

---

## 📦 Vite + React Setup

This project uses **Vite** for lightning-fast development and build performance.

### Plugins Used:

* `@vitejs/plugin-react` (with Oxc compiler)

---

## 🧪 ESLint Configuration

For production-grade apps:

* Use **TypeScript**
* Enable **type-aware linting**

Recommended:

* `typescript-eslint`
* React strict rules

---

## 📚 Useful Links

* 🔗 Vite Docs: https://vitejs.dev
* 🔗 React Docs: https://react.dev


---

## 👨‍💻 Author

**Nitin Chavan --
 PradeepBharade **
GitHub: https://github.com/Chavan777 &&
https://github.com/PradeepBharade

---

## ⭐ Contributing

Contributions are welcome!
Feel free to fork, open issues, or submit pull requests.

---
