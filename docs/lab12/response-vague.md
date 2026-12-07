I couldn't see any existing code to build on, so this is a self-contained Python version using only the standard library:

```python
import hashlib, hmac, os

def hash_password(password: str, salt: bytes | None = None) -> tuple[bytes, bytes]:
    salt = salt or os.urandom(16)
    return salt, hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1)

# Unknown usernames are still checked against this, so they take as long to reject as real ones.
_DUMMY_SALT, _DUMMY_HASH = hash_password("dummy")

def validate_login(username, password, users: dict[str, tuple[bytes, bytes]]) -> bool:
    """users maps username -> (salt, hash) from hash_password()."""
    if not isinstance(username, str) or not isinstance(password, str):
        return False
    if not username.strip() or not password or len(password) > 1024:  # the cap stops huge inputs from slowing the server
        return False
    record = users.get(username)
    salt, expected = record or (_DUMMY_SALT, _DUMMY_HASH)
    match = hmac.compare_digest(hash_password(password, salt)[1], expected)
    return match and record is not None

if __name__ == "__main__":
    users = {"alice": hash_password("s3cret!")}
    assert validate_login("alice", "s3cret!", users)
    assert not validate_login("alice", "wrong", users)
    assert not validate_login("bob", "s3cret!", users)
    assert not validate_login("", "", users)
    assert not validate_login(None, "x", users)
    print("ok")
```

- **Password storage:** passwords are stored as salted scrypt hashes, never as plain text.
- **Comparison:** the stored and entered hashes are compared with `hmac.compare_digest`, which takes the same time whether or not they match. That stops attackers from learning the hash through response timing.
- **Unknown usernames:** they still go through a full hash check, so response time doesn't reveal which usernames exist.
- **Result:** it only returns `True` or `False`. It never says whether the username or the password was wrong.

I didn't run the self-check here, so run `python file.py` and it should print `ok`. I left out rate limiting, account lockout and password-strength rules. The rate limiting and lockout need to be added before this faces the internet, or attackers can keep guessing passwords.
