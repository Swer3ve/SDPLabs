"""Flask API that exposes job search over HTTP."""

from flask import Flask, jsonify, request

from job_search import search_jobs

JOBS = [
    {"id": 1, "title": "Python Developer", "status": "open"},
    {"id": 2, "title": "Frontend Developer", "status": "closed"},
    {"id": 3, "title": "Backend Developer", "status": "open"},
]

app = Flask(__name__)


@app.get("/")
def index():
    """Health/landing text."""
    return "Job search API ажиллаж байна. Жишээ: /jobs?q=developer"


@app.get("/jobs")
def jobs():
    """Search open jobs by the q query parameter."""
    return jsonify(search_jobs(JOBS, request.args.get("q", "")))


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=3000)
