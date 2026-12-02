import time
from collections import defaultdict, deque

from fastapi import HTTPException


class RateLimiter:
    """Small in-memory sliding window limiter. Good enough for one instance."""

    def __init__(self, limit: int, window_seconds: int):
        self.limit = limit
        self.window = window_seconds
        self.hits: dict[str, deque] = defaultdict(deque)

    def check(self, key: str):
        now = time.monotonic()
        hits = self.hits[key]
        while hits and now - hits[0] > self.window:
            hits.popleft()
        if len(hits) >= self.limit:
            raise HTTPException(429, "Too many attempts, please wait a bit and try again")
        hits.append(now)


login_limiter = RateLimiter(limit=10, window_seconds=300)
generate_limiter = RateLimiter(limit=8, window_seconds=3600)
