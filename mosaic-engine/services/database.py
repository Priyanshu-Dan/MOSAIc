import os
import asyncpg

async def get_db_connection():
    return await asyncpg.connect(os.getenv("DATABASE_URL"))

async def save_document_and_chunks(doc_id: str, filename: str, chunks_data: list[dict]):
    conn = await get_db_connection()
    try:
        # Transaction ensures no orphaned chunks if something fails halfway
        async with conn.transaction():
            await conn.execute(
                "INSERT INTO documents (id, filename) VALUES ($1, $2)",
                doc_id, filename
            )
            
            for item in chunks_data:
                # pgvector requires the array formatted as a string brackets '[...]'
                embedding_str = f"[{','.join(map(str, item['embedding']))}]"
                
                await conn.execute(
                    "INSERT INTO chunks (document_id, content, embedding) VALUES ($1, $2, $3)",
                    doc_id, item['content'], embedding_str
                )
    finally:
        await conn.close()