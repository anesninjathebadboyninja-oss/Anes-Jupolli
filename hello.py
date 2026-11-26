import getpass
import hashlib
import hmac
import os


PASSWORD_ITERATIONS = 200_000
USERS: dict[str, tuple[bytes, bytes]] = {}
SESSION: dict[str, str | None] = {"username": None}


def _hash_password(password: str, salt: bytes) -> bytes:
    return hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt,
        PASSWORD_ITERATIONS,
    )


def register_user(username: str, password: str) -> bool:
    """Register a unique username with a salted password hash."""
    username = username.strip()
    if not username or len(password) < 8 or username in USERS:
        return False

    salt = os.urandom(16)
    USERS[username] = (salt, _hash_password(password, salt))
    return True


def login(username: str, password: str) -> bool:
    """Authenticate a user and record the active session."""
    credentials = USERS.get(username.strip())
    if credentials is None:
        return False

    salt, expected_hash = credentials
    if not hmac.compare_digest(_hash_password(password, salt), expected_hash):
        return False

    SESSION["username"] = username.strip()
    return True


def main() -> None:
    while True:
        print("\n1) Register  2) Login  3) Quit")
        action = input("Choose an option: ").strip()

        if action == "1":
            username = input("Username: ").strip()
            password = getpass.getpass("Password (at least 8 characters): ")
            if register_user(username, password):
                print("Account created.")
            else:
                print("Registration failed. Check the username and password.")
        elif action == "2":
            username = input("Username: ").strip()
            password = getpass.getpass("Password: ")
            if login(username, password):
                print(f"Welcome, {SESSION['username']}!")
            else:
                print("Invalid username or password.")
        elif action == "3":
            break
        else:
            print("Choose 1, 2, or 3.")


if __name__ == "__main__":
    main()
