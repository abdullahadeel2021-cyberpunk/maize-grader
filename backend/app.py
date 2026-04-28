"""
MaizeGrader Flask Backend
-------------------------
Exposes REST API for the React Native frontend.
Replace DUMMY classification logic with your trained model in classify_image().
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import uuid
import random
import base64
import datetime

app = Flask(__name__)
CORS(app)

# ─── Config ──────────────────────────────────────────────────────────────────

app.config["UPLOAD_FOLDER"] = "uploads"
os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)

# ─── Dummy Data Helpers ───────────────────────────────────────────────────────

GRADES = ["Grade A", "Grade B", "Grade C", "Reject"]
QUALITY_MAP = {
    "Grade A": "Premium",
    "Grade B": "Standard",
    "Grade C": "Substandard",
    "Reject": "Rejected",
}
RECOMMENDATION_MAP = {
    "Grade A": "Excellent quality. Suitable for export and premium markets.",
    "Grade B": "Good quality. Suitable for domestic market sale.",
    "Grade C": "Below standard. Consider further drying or cleaning before sale.",
    "Reject": "Does not meet minimum standards. Not recommended for human consumption.",
}

def dummy_classify():
    """
    DUMMY classifier — replace this with your real model inference.
    Expected return shape must stay the same.
    """
    grade = random.choice(GRADES)
    return {
        "grade": grade,
        "quality": QUALITY_MAP[grade],
        "confidence": round(random.uniform(75, 99), 1),
        "moisture": round(random.uniform(12, 20), 1),
        "purity": round(random.uniform(80, 100), 1),
        "broken_kernels": round(random.uniform(0, 15), 1),
        "foreign_matter": round(random.uniform(0, 3), 1),
        "recommendation": RECOMMENDATION_MAP[grade],
    }

# ─── In-memory stores (replace with Supabase queries) ─────────────────────────

USERS_DB = {}
SCANS_DB = {}

# ─── Auth Routes ─────────────────────────────────────────────────────────────

@app.route("/api/auth/signup", methods=["POST"])
def signup():
    data = request.get_json()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")
    full_name = data.get("full_name", "Farmer")

    if not email or not password:
        return jsonify({"success": False, "error": "Email and password required"}), 400

    if email in USERS_DB:
        return jsonify({"success": False, "error": "User already exists"}), 409

    user_id = str(uuid.uuid4())
    user = {
        "id": user_id,
        "email": email,
        "full_name": full_name,
        "joined_date": datetime.datetime.utcnow().isoformat(),
        "total_scans": 0,
        "grade_breakdown": {"A": 0, "B": 0, "C": 0, "Reject": 0},
    }
    USERS_DB[email] = {"user": user, "password": password}
    token = f"token-{user_id}"

    return jsonify({"success": True, "user": user, "token": token}), 201


@app.route("/api/auth/login", methods=["POST"])
def login():
    data = request.get_json()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    # DUMMY: accept any credentials; create user on the fly if not found
    if email not in USERS_DB:
        user_id = str(uuid.uuid4())
        user = {
            "id": user_id,
            "email": email,
            "full_name": "John Kamau",
            "joined_date": "2024-01-15T00:00:00",
            "total_scans": 47,
            "grade_breakdown": {"A": 22, "B": 15, "C": 7, "Reject": 3},
        }
        USERS_DB[email] = {"user": user, "password": password}
    
    user = USERS_DB[email]["user"]
    token = f"token-{user['id']}"
    return jsonify({"success": True, "user": user, "token": token})


@app.route("/api/auth/logout", methods=["POST"])
def logout():
    return jsonify({"success": True})

# ─── Classify Route ───────────────────────────────────────────────────────────

@app.route("/api/classify", methods=["POST"])
def classify():
    """
    Accepts either:
      - multipart/form-data with 'image' file field, OR
      - application/json with 'image_base64' field
    """
    scan_id = str(uuid.uuid4())
    image_path = None

    # Handle file upload
    if "image" in request.files:
        file = request.files["image"]
        if file.filename == "":
            return jsonify({"success": False, "error": "Empty file"}), 400
        ext = os.path.splitext(file.filename)[1] or ".jpg"
        filename = f"{scan_id}{ext}"
        image_path = os.path.join(app.config["UPLOAD_FOLDER"], filename)
        file.save(image_path)

    elif request.is_json:
        body = request.get_json()
        b64 = body.get("image_base64", "")
        if b64:
            img_bytes = base64.b64decode(b64)
            filename = f"{scan_id}.jpg"
            image_path = os.path.join(app.config["UPLOAD_FOLDER"], filename)
            with open(image_path, "wb") as f:
                f.write(img_bytes)
    else:
        return jsonify({"success": False, "error": "No image provided"}), 400

    # ── Run classification ────────────────────────────────────────────────────
    # TODO: Replace dummy_classify() with your real model call:
    # e.g.  result = your_model.predict(image_path)
    classification = dummy_classify()
    # ─────────────────────────────────────────────────────────────────────────

    response = {
        "success": True,
        "scan_id": scan_id,
        "timestamp": datetime.datetime.utcnow().isoformat(),
        "image_path": image_path,
        **classification,
    }

    # Store in memory
    SCANS_DB[scan_id] = response
    return jsonify(response)

# ─── History Routes ───────────────────────────────────────────────────────────

@app.route("/api/history/<user_id>", methods=["GET"])
def get_history(user_id):
    """Return dummy 6-month scan history for the user."""
    now = datetime.datetime.utcnow()
    history = []

    for i in range(24):
        days_ago = random.randint(0, 180)
        scan_date = now - datetime.timedelta(days=days_ago)
        grade = random.choice(GRADES)
        history.append({
            "id": str(uuid.uuid4()),
            "grade": grade,
            "quality": QUALITY_MAP[grade],
            "confidence": round(random.uniform(75, 99), 1),
            "moisture": round(random.uniform(12, 20), 1),
            "purity": round(random.uniform(80, 100), 1),
            "broken_kernels": round(random.uniform(0, 15), 1),
            "foreign_matter": round(random.uniform(0, 3), 1),
            "timestamp": scan_date.isoformat(),
        })

    history.sort(key=lambda x: x["timestamp"], reverse=True)

    # Monthly summary
    monthly = []
    for i in range(5, -1, -1):
        target = datetime.date(now.year, now.month, 1) - datetime.timedelta(days=i * 30)
        label = target.strftime("%b")
        month_scans = [
            s for s in history
            if datetime.datetime.fromisoformat(s["timestamp"]).month == target.month
        ]
        monthly.append({
            "month": label,
            "total": len(month_scans),
            "grade_a": sum(1 for s in month_scans if s["grade"] == "Grade A"),
            "grade_b": sum(1 for s in month_scans if s["grade"] == "Grade B"),
            "grade_c": sum(1 for s in month_scans if s["grade"] == "Grade C"),
            "reject": sum(1 for s in month_scans if s["grade"] == "Reject"),
        })

    return jsonify({"success": True, "history": history, "monthly_summary": monthly})


@app.route("/api/recent/<user_id>", methods=["GET"])
def get_recent(user_id):
    limit = int(request.args.get("limit", 3))
    # Return most recent from in-memory store or dummy data
    recent_scans = list(SCANS_DB.values())[-limit:] if SCANS_DB else []
    if len(recent_scans) < limit:
        # Pad with dummy
        for _ in range(limit - len(recent_scans)):
            grade = random.choice(GRADES)
            recent_scans.append({
                "id": str(uuid.uuid4()),
                "grade": grade,
                "confidence": round(random.uniform(75, 99), 1),
                "moisture": round(random.uniform(12, 20), 1),
                "timestamp": (datetime.datetime.utcnow() - datetime.timedelta(days=random.randint(0, 7))).isoformat(),
            })
    return jsonify({"success": True, "scans": recent_scans[:limit]})

# ─── Health Check ─────────────────────────────────────────────────────────────

@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "service": "MaizeGrader API", "version": "1.0.0"})

# ─── Run ──────────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
