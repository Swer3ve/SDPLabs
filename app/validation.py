"""Login input validation (Lab 12: AI-generated, then reviewed and fixed)."""

import re
import string

# ASCII-only on purpose: \w and str.isalnum() also accept Unicode look-alikes (homoglyph usernames).
_USERNAME_RE = re.compile(r"[A-Za-z0-9_.]+")


def validate_login(username: str | None, password: str | None) -> list[str]:
    """Validate login input format only; return error messages (empty = valid).

    Never echoes or logs the password. Does not check credentials.
    """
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
        # Review fix: str.isdigit() also accepts "²" or "٣"; require a real 0-9 digit.
        if not any(c in string.digits for c in password):
            errors.append("Password must contain at least one digit.")

    return errors
