"""Adaptador entre las excepciones de dominio y las respuestas HTTP."""

from fastapi import HTTPException
from app.core.domain_errors import DomainError


def to_http_exception(error: DomainError) -> HTTPException:
    return HTTPException(status_code=error.status_code, detail=error.detail)