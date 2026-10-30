"""Keep DTOs passive and prevent persistence leaking into upper layers."""
import ast
from pathlib import Path

APP = Path(__file__).resolve().parents[1]


def test_schemas_are_data_contracts_only():
    for path in (APP / "schemas").glob("*.py"):
        tree = ast.parse(path.read_text(encoding="utf-8"))
        assert not any(isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)) for node in ast.walk(tree)), path
        for node in ast.walk(tree):
            if isinstance(node, ast.ImportFrom):
                assert not (node.module or "").startswith(("app.models", "app.repositories", "app.services", "app.mappers")), path


def test_routes_and_services_do_not_execute_database_operations():
    operations = {"query", "execute", "scalars", "scalar", "commit", "rollback", "refresh", "add", "add_all", "delete"}
    for folder in ("routes", "services"):
        for path in (APP / folder).glob("*.py"):
            for node in ast.walk(ast.parse(path.read_text(encoding="utf-8"))):
                if isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute):
                    owner = node.func.value
                    assert not (isinstance(owner, ast.Name) and owner.id == "db" and node.func.attr in operations), path


def test_repositories_do_not_depend_on_http_or_application_layers():
    for path in (APP / "repositories").glob("*.py"):
        for node in ast.walk(ast.parse(path.read_text(encoding="utf-8"))):
            if isinstance(node, ast.ImportFrom):
                assert not (node.module or "").startswith(("fastapi", "app.services", "app.schemas", "app.routes", "app.mappers")), path


def test_services_and_integrations_are_http_independent():
    for folder in ("services", "integrations"):
        for path in (APP / folder).glob("*.py"):
            for node in ast.walk(ast.parse(path.read_text(encoding="utf-8"))):
                if isinstance(node, ast.ImportFrom):
                    assert not (node.module or "").startswith(("fastapi", "starlette")), path
                if isinstance(node, ast.Import):
                    assert not any(a.name.startswith(("fastapi", "starlette")) for a in node.names), path


def test_auth_dependencies_do_not_query_database():
    tree = ast.parse((APP / "core/deps.py").read_text())
    for node in ast.walk(tree):
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute):
            assert node.func.attr not in {"query", "execute", "scalars", "scalar"}, node.lineno


def test_repositories_do_not_end_transactions():
    for path in (APP / "repositories").glob("*.py"):
        for node in ast.walk(ast.parse(path.read_text())):
            if isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute):
                assert node.func.attr not in {"commit", "rollback"}, path


def test_transport_and_mappers_cannot_bypass_services():
    rules = {
        "routes": ("app.repositories", "app.integrations", "app.mappers"),
        "mappers": ("app.repositories", "app.services", "app.routes", "app.db", "fastapi"),
    }
    for folder, forbidden in rules.items():
        for path in (APP / folder).glob("*.py"):
            for node in ast.walk(ast.parse(path.read_text(encoding="utf-8"))):
                names = []
                if isinstance(node, ast.Import):
                    names = [alias.name for alias in node.names]
                elif isinstance(node, ast.ImportFrom):
                    names = [node.module or ""]
                    names.extend(f"{node.module}.{alias.name}" for alias in node.names)
                assert not any(name.startswith(forbidden) for name in names), path
    source = (APP / "core/deps.py").read_text(encoding="utf-8")
    assert "app.repositories" not in source
