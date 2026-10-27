"""Translate application errors at the HTTP boundary."""
from fastapi import Request
from fastapi.responses import JSONResponse
from app.core.errors import (
    ApplicationError, InvalidInput, AuthenticationFailed, AccessDenied,
    NotFound, InternalFailure, UpstreamFailure, ServiceUnavailable,
)

ERROR_STATUS = {
    InvalidInput: 400, AuthenticationFailed: 401, AccessDenied: 403,
    NotFound: 404, InternalFailure: 500, UpstreamFailure: 502,
    ServiceUnavailable: 503,
}

async def application_error_handler(request: Request, exc: ApplicationError):
    return JSONResponse(status_code=ERROR_STATUS.get(type(exc), 500),
                        content={"detail": exc.detail})
