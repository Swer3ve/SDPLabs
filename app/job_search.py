"""Job search over an in-memory list of job postings."""


def search_jobs(jobs: list[dict], keyword: str) -> list[dict]:
    """Return open jobs whose title contains keyword (case-insensitive)."""
    keyword = keyword.strip().lower()

    if not keyword:
        return []

    return [
        job
        for job in jobs
        if job["status"] == "open"
        and keyword in job["title"].lower()
    ]
