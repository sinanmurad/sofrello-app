import os
from cryptography.hazmat.primitives import serialization as s
print('ACIK',s.load_pem_private_key(os.environ['KEY'].encode(),None).public_key().public_bytes(s.Encoding.X962,s.PublicFormat.CompressedPoint).hex())
