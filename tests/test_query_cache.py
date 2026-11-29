import pytest
import time
from src.cache.query_cache import QueryCache

def test_cache_hit_miss():
    cache = QueryCache(ttl_seconds=1)
    query = "SELECT * FROM users"
    
    # First call: Miss
    assert cache.get(query) is None
    assert cache.get_telemetry()["misses"] == 1
    
    # Set data
    cache.set(query, [{"id": 1}])
    
    # Second call: Hit
    start = time.perf_counter()
    result = cache.get(query)
    end = time.perf_counter()
    
    assert result == [{"id": 1}]
    assert cache.get_telemetry()["hits"] == 1
    assert (end - start) < 0.001  # Sub-millisecond latency

def test_normalization():
    cache = QueryCache()
    q1 = "SELECT * FROM users"
    q2 = "select  *  from  USERS "
    
    cache.set(q1, "data")
    assert cache.get(q2) == "data"

def test_ttl_invalidation():
    cache = QueryCache(ttl_seconds=0.1)
    cache.set("query", "data")
    time.sleep(0.2)
    assert cache.get("query") is None

def test_bypass():
    cache = QueryCache()
    cache.set("query", "data")
    assert cache.get("query", bypass=True) is None

def test_schema_invalidation():
    cache = QueryCache()
    cache.set("query", "data")
    cache.invalidate_schema()
    assert cache.get("query") is None