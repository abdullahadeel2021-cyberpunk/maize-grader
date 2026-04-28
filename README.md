# 🌽 MaizeGrader

AI-powered maize grain grading and classification system built with **React Native Expo** (frontend) and **Python Flask** (backend).

---

## 📁 Project Structure

```
maize-grader/
├── App.js                          # Root entry point
├── app.json                        # Expo config
├── package.json
├── babel.config.js
├── src/
│   ├── components/
│   │   └── SocialButton.js         # Google / Facebook / Twitter buttons
│   ├── screens/
│   │   ├── LoginScreen.js          # Login UI
│   │   ├── SignUpScreen.js         # Register UI
│   │   ├── ScanScreen.js           # Camera + Gallery scan + recent 3
│   │   ├── HistoryScreen.js        # 6-month history + chart
│   │   └── ProfileScreen.js        # User profile + stats
│   ├── navigation/
│   │   └── AppNavigator.js         # Stack + Bottom Tab navigator
│   ├── services/
│   │   ├── api.js                  # All API calls (dummy data ready)
│   │   └── supabaseClient.js       # Supabase client init
│   └── utils/
│       ├── theme.js                # Colors, fonts, spacing, shadows
│       └── storage.js              # AsyncStorage session helpers
├── assets/                         # Icons, splash (add your own)
└── backend/
    ├── app.py                      # Flask REST API
    ├── requirements.txt
    └── .env.example
```

---

## 🚀 Quick Start — Frontend

### Prerequisites
- Node.js ≥ 18
- Expo CLI: `npm install -g expo-cli`
- Expo Go app on your phone (iOS / Android)

### Steps

```bash
# 1. Install dependencies
npm install

# 2. Start Expo dev server
npx expo start

# 3. Scan the QR code with Expo Go
```

> **That's it.** The app uses dummy data out of the box — no backend required to test.

---

## 🐍 Backend Setup (Optional for now)

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy env file and fill in your Supabase credentials
cp .env.example .env

# Run Flask
python app.py
```

Server starts at `http://localhost:5000`

### Available endpoints

| Method | URL | Description |
|--------|-----|-------------|
| POST | `/api/auth/signup` | Register a new user |
| POST | `/api/auth/login` | Login |
| POST | `/api/classify` | Classify a grain image |
| GET | `/api/history/<user_id>` | Get 6-month scan history |
| GET | `/api/recent/<user_id>` | Get 3 most recent scans |
| GET | `/api/health` | Health check |

---

## 🔗 Connecting to Your Backend

1. Open `src/services/supabaseClient.js` and replace the placeholder URL/key.
2. Open `src/services/api.js` and update `FLASK_BASE_URL` to your Flask server IP.
3. In `api.js`, replace the `// DUMMY` sections with real `fetch()` calls to Flask.

---

## 🤖 Integrating Your ML Model

In `backend/app.py`, find this comment:

```python
# TODO: Replace dummy_classify() with your real model call:
# e.g.  result = your_model.predict(image_path)
classification = dummy_classify()
```

Replace `dummy_classify()` with your actual model inference. The returned dict must contain:
- `grade` — `"Grade A"`, `"Grade B"`, `"Grade C"`, or `"Reject"`
- `quality`, `confidence`, `moisture`, `purity`, `broken_kernels`, `foreign_matter`, `recommendation`

---

## 🎨 Design

- Green botanical theme matching the UI reference
- Bottom tab navigation with floating Scan button
- Result modal with grade badge, confidence bar, and metrics grid

---

## 📦 Key Dependencies

| Package | Purpose |
|---------|---------|
| `expo` ~51 | Framework |
| `@react-navigation/*` | Navigation |
| `expo-camera` | Camera access |
| `expo-image-picker` | Gallery import |
| `expo-linear-gradient` | UI gradients |
| `@supabase/supabase-js` | Database & auth |
| `@expo/vector-icons` | Ionicons |
