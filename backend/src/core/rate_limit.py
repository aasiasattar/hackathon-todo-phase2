from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)

# Rate limit for login: 5 attempts per 15 minutes
LOGIN_RATE_LIMIT = "5/15minutes"
