import os
from google import genai

async def generate_embeddings(chunks: list[str]) -> list[dict]:
    client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
    chunk_data = []
    
    for chunk in chunks:
        if not chunk.strip():
            continue
            
        result = client.models.embed_content(
            model="text-embedding-004",
            contents=chunk
        )
        
        chunk_data.append({
            "content": chunk,
            "embedding": result.embeddings[0].values
        })
        
    return chunk_data

async def get_query_embedding(query: str) -> list[float]:
    client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
    result = client.models.embed_content(
        model="text-embedding-004",
        contents=query
    )
    return result.embeddings[0].values