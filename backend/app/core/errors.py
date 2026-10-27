"""Application failures independent of HTTP and FastAPI."""
class ApplicationError(Exception):
    def __init__(self, detail: str):
        super().__init__(detail)
        self.detail = detail

class InvalidInput(ApplicationError): pass
class AuthenticationFailed(ApplicationError): pass
class AccessDenied(ApplicationError): pass
class NotFound(ApplicationError): pass
class InternalFailure(ApplicationError): pass
class UpstreamFailure(ApplicationError): pass
class ServiceUnavailable(ApplicationError): pass
