import redis.asyncio as aioredis
from app.core.config import settings

class DummyRedis:
    def __init__(self):
        self.store = {}
    async def get(self, key):
        return self.store.get(key)
    async def set(self, key, value, ex=None):
        self.store[key] = value
    async def delete(self, key):
        self.store.pop(key, None)
    async def close(self):
        pass

redis_client = DummyRedis()

async def get_redis():
    return redis_client

async def close_redis():
    pass
