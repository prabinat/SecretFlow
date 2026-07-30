import time
from collections import defaultdict
from threading import Lock
from fastapi import HTTPException, status, Request

class RateLimiter:
    """
    In-memory thread-safe rate limiter with sliding window tracking.
    Prevents brute-force credential stuffing and denial of service attacks.
    """
    def __init__(self):
        # Format: { (ip_address, key): [timestamp1, timestamp2, ...] }
        self.requests = defaultdict(list)
        self.lock = Lock()

    def check_rate_limit(self, request: Request, key: str, max_requests: int, window_seconds: int = 60):
        client_ip = request.client.host if request.client else "127.0.0.1"
        now = time.time()
        bucket_key = (client_ip, key)

        with self.lock:
            # Filter out timestamps older than window_seconds
            valid_timestamps = [ts for ts in self.requests[bucket_key] if now - ts < window_seconds]
            self.requests[bucket_key] = valid_timestamps

            if len(valid_timestamps) >= max_requests:
                retry_after = int(window_seconds - (now - valid_timestamps[0]))
                raise HTTPException(
                    status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                    detail=f"Security Notice: Rate limit exceeded for action '{key}'. Please wait {retry_after} seconds before retrying.",
                    headers={"Retry-After": str(max(1, retry_after))}
                )

            # Record current request timestamp
            self.requests[bucket_key].append(now)

# Global rate limiter instance
limiter = RateLimiter()
