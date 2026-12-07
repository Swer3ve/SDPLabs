```python
import re

# ASCII-only on purpose: str.isalnum() and \w also accept Unicode look-alikes, which enables homoglyph usernames.
_USERNAME_RE = re.compile(r"[A-Za-z0-9_.]+")


def validate_login(username: str, password: str) -> list[str]:
    """Validate login input format only. Never echoes or logs the password."""
    errors: list[str] = []

    if not isinstance(username, str):
        errors.append("Username is required and must be text.")
    else:
        username = username.strip()
        if not 3 <= len(username) <= 30:
            errors.append("Username must be 3-30 characters long.")
        if username and not _USERNAME_RE.fullmatch(username):
            errors.append("Username may only contain letters, digits, underscores and dots.")

    if not isinstance(password, str):
        errors.append("Password is required and must be text.")
    else:
        # Password is deliberately not stripped: whitespace is significant.
        if not 8 <= len(password) <= 128:
            errors.append("Password must be 8-128 characters long.")
        if not any(c.isalpha() for c in password):
            errors.append("Password must contain at least one letter.")
        if not any(c.isdigit() for c in password):
            errors.append("Password must contain at least one digit.")

    return errors


if __name__ == "__main__":
    assert validate_login("  john.doe_1 ", "secret123") == []
    assert validate_login("ab", "secret123") == ["Username must be 3-30 characters long."]
    assert validate_login("bad name!", "secret123") != []
    assert validate_login("jöhn", "secret123") != []
    assert validate_login(None, None) == [
        "Username is required and must be text.",
        "Password is required and must be text.",
    ]
    assert validate_login("john", "short1") == ["Password must be 8-128 characters long."]
    assert validate_login("john", "nodigitshere") == ["Password must contain at least one digit."]
    assert validate_login("john", "12345678") == ["Password must contain at least one letter."]
    assert validate_login("john", "a1" * 65) == ["Password must be 8-128 characters long."]
    print("ok")

# Not run here: the self-checks under __main__ haven't been executed.
# Risk: password letter/digit checks use str.isalpha()/isdigit(), which also accept non-ASCII letters and digits.
```
