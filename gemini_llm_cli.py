import os
import requests
import argparse
from dotenv import load_dotenv
import sys

# Load environment variables from .env file
load_dotenv()

# Fetch the Gemini API key
API_KEY = os.getenv("GEMINI_API_KEY")

def list_gemini_models():
    """Fetches and prints all models currently available to your API key."""
    if not API_KEY:
        print("❌ GEMINI_API_KEY not found. Please set it in your .env file.")
        return

    print("\n🔍 Fetching available models from Google...\n")
    api_url = f"https://generativelanguage.googleapis.com/v1beta/models?key={API_KEY}"
    
    try:
        response = requests.get(api_url, timeout=15)
        if response.status_code == 200:
            models = response.json().get("models", [])
            print("✅ Models supporting text generation:")
            for m in models:
                # We only want to list models that can actually chat/generate text
                if "generateContent" in m.get("supportedGenerationMethods", []):
                    name = m.get("name").replace("models/", "")
                    print(f"  * {name}")
            print("\nUse any of these names with the --model flag!")
        else:
            print(f"❌ Failed to fetch models. Status: {response.status_code}")
            print(response.text)
    except Exception as e:
        print(f"❌ Network error: {e}")

def call_gemini(prompt, model="gemini-3.5-flash-lite", temperature=0.7):
    if not API_KEY:
        return {
            "success": False, 
            "status": "config_error", 
            "error": "GEMINI_API_KEY not found. Please set it in your .env file.", 
            "code": "no_key"
        }

    api_url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={API_KEY}"

    headers = {
        "Content-Type": "application/json"
    }

    data = {
        "contents": [{
            "parts": [{"text": prompt}]
        }]
    }

    try:
        response = requests.post(api_url, headers=headers, json=data, timeout=(10, 120))

        try:
            resp_json = response.json()
        except ValueError:
            return {
                "success": False,
                "status": response.status_code,
                "error": response.text,
                "code": "invalid_json"
            }

        if response.status_code != 200:
            error_msg = resp_json.get("error", {}).get("message", "Unknown error")
            error_status = resp_json.get("error", {}).get("status", "no_status")
            return {
                "success": False,
                "status": response.status_code,
                "error": error_msg,
                "code": error_status
            }

        try:
            content = resp_json["candidates"][0]["content"]["parts"][0]["text"]
        except (KeyError, IndexError):
            return {
                "success": False,
                "status": "parse_error",
                "error": f"Unexpected response format: {resp_json}",
                "code": "parse_error"
            }

        return {
            "success": True,
            "data": content
        }

    except requests.exceptions.Timeout:
        return {
            "success": False,
            "status": "timeout",
            "error": "Gemini API request timed out. Please try again.",
            "code": "request_timeout"
        }

    except requests.exceptions.ConnectionError as e:
        return {
            "success": False,
            "status": "connection_error",
            "error": str(e),
            "code": "connection_error"
        }

    except requests.exceptions.RequestException as e:
        return {
            "success": False,
            "status": "network_error",
            "error": str(e),
            "code": "network_error"
        }

def main():
    parser = argparse.ArgumentParser(description="Simple Gemini LLM CLI tool")
    
    # We use nargs="?" so the script doesn't crash if you only use the --list flag without a prompt
    parser.add_argument("prompt", type=str, nargs="?", help="Prompt to send to LLM (optional if using --list)")
    
    # Default updated to 3.5-flash
    parser.add_argument("--model", default="gemini-3.5-flash-lite") 
    parser.add_argument("--temperature", type=float, default=0.7)
    
    # New flag to check available models
    parser.add_argument("--list", action="store_true", help="List all available models for your API key")

    args = parser.parse_args()

    # Intercept to just list models if the flag is passed
    if args.list:
        list_gemini_models()
        sys.exit(0)

    # Require a prompt if we aren't just listing models
    if not args.prompt:
        print("\n❌ Error: You must provide a prompt (e.g., python gemini_llm_cli.py \"Hello!\")")
        sys.exit(1)

    result = call_gemini(args.prompt, args.model, args.temperature)

    if result["success"]:
        print("\n🤖 Response:\n")
        print(result["data"])
    else:
        print("\n❌ Error:")
        print(f"Status: {result['status']}")
        print(f"Code: {result['code']}")
        print(f"Message: {result['error']}")
        sys.exit(1)

if __name__ == "__main__":
    main()