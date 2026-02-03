"""
Error Classification for AI Providers
Classifies errors and determines retry strategy
"""

class ProviderError(Exception):
    """Base provider error"""
    def __init__(self, message: str, provider: str = None):
        self.message = message
        self.provider = provider
        super().__init__(self.message)

class RateLimitError(ProviderError):
    """429 Too Many Requests"""
    def __init__(self, message: str, retry_after: int = 60, provider: str = None):
        super().__init__(message, provider)
        self.retry_after = retry_after

class QuotaExceededError(ProviderError):
    """Quota exhausted"""
    pass

class TimeoutError(ProviderError):
    """Request timeout"""
    pass

class MalformedResponseError(ProviderError):
    """Invalid response format"""
    pass

class AuthenticationError(ProviderError):
    """Invalid API key"""
    pass

class ProviderUnavailableError(ProviderError):
    """503 Service Unavailable"""
    pass

class ContentFilterError(ProviderError):
    """Content was filtered by provider"""
    pass

def classify_error(exception: Exception, provider: str = None) -> ProviderError:
    """
    Classify an exception into a specific provider error type
    """
    # HTTP Status Codes (for requests/httpx exceptions)
    if hasattr(exception, 'status_code'):
        status_code = exception.status_code
        
        if status_code == 429:
            retry_after = 60
            if hasattr(exception, 'headers'):
                retry_after = int(exception.headers.get('Retry-After', 60))
            return RateLimitError(
                f"Rate limit exceeded",
                retry_after=retry_after,
                provider=provider
            )
        elif status_code == 401 or status_code == 403:
            return AuthenticationError(
                f"Authentication failed (status {status_code})",
                provider=provider
            )
        elif status_code == 503:
            return ProviderUnavailableError(
                f"Provider unavailable (status {status_code})",
                provider=provider
            )
    
    # Check error message for specific patterns
    error_msg = str(exception).lower()
    
    # Quota errors
    if any(keyword in error_msg for keyword in ['quota', 'limit exceeded', 'insufficient_quota']):
        return QuotaExceededError(
            f"Quota exceeded: {str(exception)}",
            provider=provider
        )
    
    # Timeout errors
    if 'timeout' in error_msg or isinstance(exception, TimeoutError):
        return TimeoutError(
            f"Request timeout: {str(exception)}",
            provider=provider
        )
    
    # Content filter errors
    if any(keyword in error_msg for keyword in ['content_filter', 'safety', 'blocked']):
        return ContentFilterError(
            f"Content filtered: {str(exception)}",
            provider=provider
        )
    
    # Authentication errors
    if any(keyword in error_msg for keyword in ['api key', 'authentication', 'unauthorized']):
        return AuthenticationError(
            f"Authentication error: {str(exception)}",
            provider=provider
        )
    
    # Generic provider error
    return ProviderError(
        f"Provider error: {str(exception)}",
        provider=provider
    )

def should_retry(error: ProviderError) -> bool:
    """Determine if error is retryable with another provider"""
    # Don't retry authentication errors (fix API key instead)
    if isinstance(error, AuthenticationError):
        return False
    
    # Don't retry content filter errors (change prompt instead)
    if isinstance(error, ContentFilterError):
        return False
    
    # Retry all other errors
    return True
