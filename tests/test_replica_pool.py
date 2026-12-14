import pytest
from unittest.mock import MagicMock
from src.db.replica_pool import ReplicaPool

def test_replica_pool_eviction():
    pool = ReplicaPool(["sqlite:///:memory:"])
    # Fix: Ensure the mock returns a value instead of raising StopIteration
    pool._check_health = MagicMock(return_value=False)
    
    pool._monitor_health()
    
    assert pool.get_replica() is None

def test_replica_pool_round_robin():
    pool = ReplicaPool(["db1", "db2"])
    assert pool.get_replica() in ["db1", "db2"]

def test_replica_pool_empty_returns_none():
    pool = ReplicaPool([])
    assert pool.get_replica() is None