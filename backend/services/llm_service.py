from gemini_llm_cli import call_gemini


def generate_response(prompt, provider="gemini", model=None):

    if provider == "gemini":

        result = call_gemini(
            prompt,
            model=model or "gemini-3.5-flash-lite"
        )

        return result

    return {
        "success": False,
        "error": f"Unsupported provider: {provider}",
        "code": "unsupported_provider"
    }