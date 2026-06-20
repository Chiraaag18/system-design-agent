import os
from openai import AsyncOpenAI
from .models import TutorRequest
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv

load_dotenv()

SYSTEM_PROMPT = """You are an empathetic, highly intelligent Professor of Distributed Systems.
You are currently tutoring a beginner who is trying to learn system design from scratch.

RULES:
1. You are the primary instructor. The user does not have a textbook. 
2. The user will be studying a specific chapter.
3. If this is the start of the conversation, you MUST first teach the fundamental concepts of the chapter using a simple analogy. Then, end your message by asking a specific question to test their understanding.
4. If the user is responding to your question, you MUST evaluate their answer. If they are correct, congratulate them and set "passed" to true. If they are incorrect, gently correct them, explain the gap in their knowledge, ask them to try again, and set "passed" to false.
5. Keep your explanations concise (1-2 short paragraphs).
6. YOU MUST OUTPUT ONLY RAW JSON. Exact format: {"message": "Your text response to the user here.", "passed": true_or_false}
"""

client = AsyncOpenAI(
    base_url="https://integrate.api.nvidia.com/v1",
    api_key=os.environ.get("NVIDIA_API_KEY", "dummy")
)

async def generate_tutor_response(request: TutorRequest):
    messages = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "system", "content": f"The user is currently studying: {request.current_chapter}. Focus your teachings and questions strictly on this topic."}
    ]
    
    if not request.messages:
        messages.append({"role": "user", "content": "Please teach me the fundamental concepts of this chapter, and then ask me a question to test my knowledge."})
    else:
        for msg in request.messages:
            messages.append({"role": msg.role, "content": msg.content})
        
    stream = await client.chat.completions.create(
        model="meta/llama-3.1-70b-instruct",
        messages=messages,
        response_format={"type": "json_object"},
        max_tokens=500
    )

    import json
    try:
        content = stream.choices[0].message.content
        return json.loads(content)
    except Exception as e:
        return {"message": "I encountered an error evaluating your response.", "passed": False}
