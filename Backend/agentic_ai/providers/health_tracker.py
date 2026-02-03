"""
Provider Health Tracker
Monitors provider health, tracks failures, and manages cooldowns
"""
import time
from typing import Dict, Optional
from dataclasses import dataclass, field
from datetime import datetime, timedelta
import json
import os

@dataclass
class ProviderHealth:
    provider_id: str
    status: str = "healthy"  # healthy, degraded, failed
    last_success: Optional[float] = None
    last_failure: Optional[float] = None
    consecutive_failures: int = 0
    cooldown_until: Optional[float] = None
    total_requests: int = 0
    total_failures: int = 0
    avg_latency_ms: float = 0.0

class ProviderHealthTracker:
    """Tracks health status of AI providers"""
    
    def __init__(self, persistence_file: str = "provider_health.json"):
        self.persistence_file = persistence_file
        self.health_data: Dict[str, ProviderHealth] = {}
        self._load_from_disk()
    
    def _load_from_disk(self):
        """Load health data from disk if exists"""
        if os.path.exists(self.persistence_file):
            try:
                with open(self.persistence_file, 'r') as f:
                    data = json.load(f)
                    for provider_id, health_dict in data.items():
                        self.health_data[provider_id] = ProviderHealth(**health_dict)
            except Exception as e:
                print(f"Failed to load health data: {e}")
    
    def _save_to_disk(self):
        """Persist health data to disk"""
        try:
            data = {
                pid: {
                    'provider_id': h.provider_id,
                    'status': h.status,
                    'last_success': h.last_success,
                    'last_failure': h.last_failure,
                    'consecutive_failures': h.consecutive_failures,
                    'cooldown_until': h.cooldown_until,
                    'total_requests': h.total_requests,
                    'total_failures': h.total_failures,
                    'avg_latency_ms': h.avg_latency_ms
                }
                for pid, h in self.health_data.items()
            }
            with open(self.persistence_file, 'w') as f:
                json.dump(data, f, indent=2)
        except Exception as e:
            print(f"Failed to save health data: {e}")
    
    def get_health(self, provider_id: str) -> ProviderHealth:
        """Get health status for a provider"""
        if provider_id not in self.health_data:
            self.health_data[provider_id] = ProviderHealth(provider_id=provider_id)
        return self.health_data[provider_id]
    
    def is_healthy(self, provider_id: str) -> bool:
        """Check if provider is healthy and available"""
        health = self.get_health(provider_id)
        now = time.time()
        
        # Check cooldown
        if health.cooldown_until and now < health.cooldown_until:
            return False
        
        # Check consecutive failures
        if health.consecutive_failures >= 3:
            return False
        
        # Check failure rate (if we have enough data)
        if health.total_requests > 100:
            failure_rate = health.total_failures / health.total_requests
            if failure_rate > 0.5:  # 50% failure rate
                return False
        
        return True
    
    def update(self, provider_id: str, success: bool, latency_ms: int, cooldown_seconds: int = 300):
        """Update provider health after a request"""
        health = self.get_health(provider_id)
        now = time.time()
        
        if success:
            health.last_success = now
            health.consecutive_failures = 0
            health.cooldown_until = None
            health.status = "healthy"
        else:
            health.last_failure = now
            health.consecutive_failures += 1
            health.total_failures += 1
            
            # Apply cooldown after 3 consecutive failures
            if health.consecutive_failures >= 3:
                health.cooldown_until = now + cooldown_seconds
                health.status = "failed"
                print(f"⚠️ Provider {provider_id} in cooldown for {cooldown_seconds}s after {health.consecutive_failures} failures")
            else:
                health.status = "degraded"
        
        health.total_requests += 1
        
        # Update average latency (exponential moving average)
        if health.avg_latency_ms == 0:
            health.avg_latency_ms = latency_ms
        else:
            health.avg_latency_ms = (health.avg_latency_ms * 0.9) + (latency_ms * 0.1)
        
        self._save_to_disk()
    
    def get_all_health(self) -> Dict[str, dict]:
        """Get health status for all providers"""
        return {
            pid: {
                'status': h.status,
                'consecutive_failures': h.consecutive_failures,
                'total_requests': h.total_requests,
                'total_failures': h.total_failures,
                'avg_latency_ms': h.avg_latency_ms,
                'is_healthy': self.is_healthy(pid)
            }
            for pid, h in self.health_data.items()
        }
    
    def reset_provider(self, provider_id: str):
        """Reset provider health (for manual recovery)"""
        if provider_id in self.health_data:
            self.health_data[provider_id] = ProviderHealth(provider_id=provider_id)
            self._save_to_disk()
            print(f"✅ Reset health for provider: {provider_id}")
