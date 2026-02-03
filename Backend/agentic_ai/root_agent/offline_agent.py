import sqlite3
import os
import json
import asyncio
from datetime import datetime

# Local SQLite DB for offline caching
DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "offline_cache.db")

class OfflineManager:
    def __init__(self):
        self.db_path = DB_PATH
        self._init_db()
        self.is_online = True  # Assuming online by default

    def _init_db(self):
        """Initialize SQLite table for caching answers"""
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS response_cache (
                    query_hash TEXT PRIMARY KEY,
                    query_text TEXT,
                    response_text TEXT,
                    timestamp TEXT,
                    metadata TEXT
                )
            ''')
            conn.commit()
            conn.close()
        except Exception as e:
            print(f"⚠️ [Offline Agent] DB Init Failed: {e}")

    async def check_connectivity(self):
        """
        Simple connectivity check (can be expanded to ping a reliable host).
        For now, we rely on the main agent catching connection errors.
        """
        # In a real scenario, we might ping 8.8.8.8 here.
        # For this prototype, we'll let the exception handler set the flag.
        return self.is_online

    async def cache_response(self, query: str, response: str, metadata: dict = None):
        """
        Asynchronously cache a successful response.
        """
        await asyncio.to_thread(self._write_cache, query, response, metadata)

    def _write_cache(self, query: str, response: str, metadata: dict):
        try:
            # Simple normalization for cache key
            query_hash = query.lower().strip() 
            meta_json = json.dumps(metadata or {})
            timestamp = datetime.now().isoformat()

            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            # Upsert (Insert or Replace)
            cursor.execute('''
                INSERT OR REPLACE INTO response_cache (query_hash, query_text, response_text, timestamp, metadata)
                VALUES (?, ?, ?, ?, ?)
            ''', (query_hash, query, response, timestamp, meta_json))
            
            conn.commit()
            conn.close()
            # print(f"💾 [Offline Agent] Cached: {query[:30]}...")
        except Exception as e:
            print(f"⚠️ [Offline Agent] Cache Write Failed: {e}")

    async def get_cached_response(self, query: str) -> str:
        """
        Retrieve a cached response if available.
        """
        return await asyncio.to_thread(self._read_cache, query)

    def _read_cache(self, query: str):
        try:
            query_hash = query.lower().strip()
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            
            cursor.execute('SELECT response_text FROM response_cache WHERE query_hash = ?', (query_hash,))
            result = cursor.fetchone()
            conn.close()
            
            if result:
                print(f"📴 [Offline Agent] Serving Cached Response for: {query[:30]}...")
                return result[0]
            return None
        except Exception as e:
            print(f"⚠️ [Offline Agent] Cache Read Failed: {e}")
            return None

# Global instance
offline_manager = OfflineManager()
