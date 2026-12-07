"""Unit tests for the job search app (Lab 10)."""

from unittest.mock import patch

from app import app
from job_search import search_jobs

JOBS = [
    {"id": 1, "title": "Python Developer", "status": "open"},
    {"id": 2, "title": "Frontend Developer", "status": "closed"},
    {"id": 3, "title": "Backend Developer", "status": "open"},
]


# Normal cases
def test_finds_open_job_by_title():
    # Arrange
    keyword = "python"
    # Act
    result = search_jobs(JOBS, keyword)
    # Assert
    assert [job["id"] for job in result] == [1]


def test_returns_only_open_jobs():
    result = search_jobs(JOBS, "Developer")
    assert [job["id"] for job in result] == [1, 3]


# Edge cases
def test_blank_keyword_returns_nothing():
    assert search_jobs(JOBS, "   ") == []


def test_empty_job_list_returns_nothing():
    assert search_jobs([], "python") == []


# Mock: isolate the HTTP endpoint from the search logic
def test_jobs_endpoint_passes_query_to_search():
    fake = [{"id": 99, "title": "Mocked", "status": "open"}]
    with patch("app.search_jobs", return_value=fake) as mock_search:
        response = app.test_client().get("/jobs?q=dev")

    assert response.status_code == 200
    assert response.get_json() == fake
    mock_search.assert_called_once()
    assert mock_search.call_args.args[1] == "dev"


def test_metrics_endpoint_counts_requests():
    client = app.test_client()
    client.get("/jobs?q=python")
    body = client.get("/metrics").get_data(as_text=True)
    assert 'app_requests_total{endpoint="/jobs",method="GET",status="200"}' in body
    assert "app_request_duration_seconds_bucket" in body
