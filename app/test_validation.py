"""Unit tests for validate_login (Lab 12)."""

import pytest

from validation import validate_login


def test_valid_login_has_no_errors():
    assert not validate_login("  john.doe_1 ", "secret123")


@pytest.mark.parametrize("username", ["ab", "a" * 31, "   "])
def test_username_length(username):
    assert "Username must be 3-30 characters long." in validate_login(username, "secret123")


@pytest.mark.parametrize("username", ["bad name", "john!", "jöhn"])
def test_username_rejects_other_characters(username):
    assert validate_login(username, "secret123") == [
        "Username may only contain letters, digits, underscores and dots."
    ]


def test_none_inputs_return_errors_instead_of_raising():
    assert validate_login(None, None) == [
        "Username is required and must be text.",
        "Password is required and must be text.",
    ]


@pytest.mark.parametrize(
    ("password", "error"),
    [
        ("short1", "Password must be 8-128 characters long."),
        ("a1" * 65, "Password must be 8-128 characters long."),
        ("nodigitshere", "Password must contain at least one digit."),
        ("12345678", "Password must contain at least one letter."),
    ],
)
def test_password_rules(password, error):
    assert validate_login("john", password) == [error]


def test_unicode_superscript_is_not_a_digit():
    # Regression for the review finding: the AI version accepted this password.
    assert validate_login("john", "password²") == ["Password must contain at least one digit."]


def test_password_is_not_stripped():
    assert not validate_login("john", " pass word 1 ")
