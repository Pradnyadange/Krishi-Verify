from nacl.signing import SigningKey, VerifyKey
from nacl.exceptions import BadSignatureError
from app.config import settings


def get_signing_key() -> SigningKey:
    seed = bytes.fromhex(settings.ed25519_seed_hex)
    return SigningKey(seed)


def get_public_key_hex() -> str:
    return get_signing_key().verify_key.encode().hex()


def sign_batch_payload(batch_id: str, crop: str, expiry_iso: str) -> str:
    payload = f"{batch_id}|{crop}|{expiry_iso}".encode("utf-8")
    signed = get_signing_key().sign(payload)
    return signed.signature.hex()


def verify_batch_signature(
    batch_id: str, crop: str, expiry_iso: str, signature_hex: str, public_key_hex: str
) -> bool:
    try:
        verify_key = VerifyKey(bytes.fromhex(public_key_hex))
        payload = f"{batch_id}|{crop}|{expiry_iso}".encode("utf-8")
        verify_key.verify(payload, bytes.fromhex(signature_hex))
        return True
    except (BadSignatureError, ValueError):
        return False
