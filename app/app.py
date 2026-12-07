"""Flask API that exposes job search over HTTP."""

import time

from flask import Flask, Response, g, jsonify, request
from prometheus_client import CONTENT_TYPE_LATEST, Counter, Histogram, generate_latest

from job_search import search_jobs

JOBS = [
    {"id": 1, "title": "Python Developer", "status": "open"},
    {"id": 2, "title": "Frontend Developer", "status": "closed"},
    {"id": 3, "title": "Backend Developer", "status": "open"},
]

app = Flask(__name__)

REQUESTS = Counter("app_requests_total", "HTTP requests", ["method", "endpoint", "status"])
LATENCY = Histogram("app_request_duration_seconds", "HTTP request latency", ["endpoint"])


def _endpoint():
    # Route pattern, not raw path, so 404 scans cannot blow up label cardinality.
    return request.url_rule.rule if request.url_rule else "unmatched"


@app.before_request
def _start_timer():
    g.start = time.perf_counter()


@app.after_request
def _record_metrics(response):
    if request.path != "/metrics":
        LATENCY.labels(_endpoint()).observe(time.perf_counter() - g.start)
        REQUESTS.labels(request.method, _endpoint(), response.status_code).inc()
    return response


@app.get("/metrics")
def metrics():
    """Prometheus scrape endpoint."""
    return Response(generate_latest(), mimetype=CONTENT_TYPE_LATEST)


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
