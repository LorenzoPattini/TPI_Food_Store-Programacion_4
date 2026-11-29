"""Excepciones de dominio usadas por los Services y traducidas en los Routers."""


class DomainError(Exception):
    status_code = 400

    def __init__(self, detail: str) -> None:
        super().__init__(detail)
        self.detail = detail


class EntityNotFound(DomainError):
    status_code = 404


class DuplicateEntity(DomainError):
    status_code = 409


class BusinessRuleViolation(DomainError):
    status_code = 400


class ResourceForbidden(DomainError):
    status_code = 403