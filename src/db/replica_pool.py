import logging
import threading
import time
from typing import List, Optional

logger = logging.getLogger(__name__)

class ReplicaPool:
    def __init__(self, replicas: List[str]):
        self.replicas = replicas
        self.healthy_replicas = list(replicas)
        self._lock = threading.Lock()

    def _check_health(self, url: str) -> bool:
        # Mocked health check logic
        return True

    def _monitor_health(self):
        for url in self.replicas:
            try:
                if self._check_health(url):
                    with self._lock:
                        if url not in self.healthy_replicas:
                            self.healthy_replicas.append(url)
                else:
                    with self._lock:
                        if url in self.healthy_replicas:
                            self.healthy_replicas.remove(url)
            except Exception as e:
                logger.warning(f"Replica {url} is unhealthy: {e}")
                with self._lock:
                    if url in self.healthy_replicas:
                        self.healthy_replicas.remove(url)

    def get_replica(self) -> Optional[str]:
        with self._lock:
            return self.healthy_replicas[0] if self.healthy_replicas else None