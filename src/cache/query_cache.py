import hashlib
import time
import re
from typing import Any, Optional, Dict
from collections import OrderedDict

class QueryCache:
    def __init__(self, ttl_seconds: int = 300, max_size: int = 1000):
        self.ttl = ttl_seconds
        self.max_size = max_size
        self.cache: OrderedDict = OrderedDict()
        self.hits = 0
        self.misses = 0

    def _normalize_query(self, query: str) -> str:
        # Remove extra whitespace and normalize casing
        normalized = re.sub(r'\s+', ' ', query.strip().lower())
        return hashlib.sha256(normalized.encode('utf-8')).hexdigest()

    def get(self, query: str, bypass: bool = False) -> Optional[Any]:
        if bypass:
            return None
        
        key = self._normalize_query(query)
        if key in self.cache:
            entry = self.cache[key]
            if time.time() - entry['timestamp'] < self.ttl:
                self.hits += 1
                self.cache.move_to_end(key)
                return entry['data']
            else:
                del self.cache[key]
        
        self.misses += 1
        return None

    def set(self, query: str, data: Any):
        key = self._normalize_query(query)
        if len(self.cache) >= self.max_size:
            self.cache.popitem(last=False)
        
        self.cache[key] = {
            'data': data,
            'timestamp': time.time()
        }

    def invalidate_schema(self):
        self.cache.clear()

    def get_telemetry(self) -> Dict[str, int]:
        return {"hits": self.hits, "misses": self.misses}