import json
import os
from fastapi import APIRouter, Header, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from google import genai
from google.genai import types

from services.embeddings import get_query_embedding
from services.database import search_chunks
from services.reranker import rerank_chunks

router = APIRouter()

class ChatRequest(BaseModel):
    message: str

@router.post("/chat")
async def chat_stream(req: ChatRequest, authorization: str = Header(None)):
    admin_key = os.getenv("ADMIN_SECRET_KEY")
    if authorization != f"Bearer {admin_key}":
        raise HTTPException(status_code=401, detail="Unauthorized")

    # 1. Convert user question to a vector
    query_embedding = await get_query_embedding(req.message)
    embedding_str = f"[{','.join(map(str, query_embedding))}]"

    # 2. Search Database for Top 15 matches
    raw_chunks = await search_chunks(embedding_str, limit=15)

    # 3. Rerank down to the Top 5 most relevant
    best_chunks = rerank_chunks(req.message, raw_chunks, top_n=5)

    # 4. Build the Evidence Context
    context_text = "\n\n".join([
        f"Source: {c['meta']['filename']} (ID: {c['id']})\nContent: {c['text']}" 
        for c in best_chunks
    ])

    system_instruction = (
        "You are mosAIc, a highly intelligent Second Brain assistant. "
        "Answer the user's question using ONLY the provided context below.\n"
        "When you use information from a source, cite it inline using the format [Filename].\n"
        "If the answer cannot be found in the context, explicitly state that you don't have that information in the vault.\n\n"
        f"VAULT CONTEXT:\n{context_text}"
    )

    client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

    async def generate():
        # Step A: Send the retrieved sources to the frontend first so it can build the citation UI
        sources_list = [
            {"id": c["id"], "filename": c["meta"]["filename"], "text": c["text"], "score": c["score"]} 
            for c in best_chunks
        ]
        yield f"data: {json.dumps({'type': 'sources', 'data': sources_list})}\n\n"

        # Step B: Stream the Gemini text response word-by-word
        response = client.models.generate_content_stream(
            model="gemini-2.5-flash",
            contents=req.message,
            config=types.GenerateContentConfig(system_instruction=system_instruction)
        )
        
        for chunk in response:
            if chunk.text:
                yield f"data: {json.dumps({'type': 'text', 'text': chunk.text})}\n\n"
        
        # Step C: Signal completion
        yield "data: [DONE]\n\n"

    return StreamingResponse(generate(), media_type="text/event-stream")