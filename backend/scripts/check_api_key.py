"""
Test if GROK_API_KEY is properly configured
"""
import os
from dotenv import load_dotenv

load_dotenv()
load_dotenv('.env.local')

api_key = os.getenv("GROK_API_KEY")

print("="*60)
print("  GROK API KEY CONFIGURATION CHECK")
print("="*60)

if not api_key:
    print("[ERROR] GROK_API_KEY is NOT set in environment")
    print("        Add it to your .env or .env.local file")
elif api_key == "your-grok-api-key-here":
    print("[ERROR] GROK_API_KEY is still set to placeholder value")
    print("        Please replace with your actual API key")
else:
    print(f"[OK] GROK_API_KEY is configured")
    print(f"     Key starts with: {api_key[:10]}...")
    print(f"     Key length: {len(api_key)} characters")

print("\n")
print("SOLUTION:")
print("  1. Get your API key from: https://console.x.ai")
print("  2. Add to backend/.env or backend/.env.local:")
print("     GROK_API_KEY=xai-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx")
print("="*60)
