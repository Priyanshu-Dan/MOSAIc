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
        
        
async def get_all_documents():
    conn = await get_db_connection()
    try:
        # Fetch documents and count how many chunks each one has
        query = """
            SELECT 
                d.id, 
                d.filename, 
                d.created_at,
                COUNT(c.id) as chunk_count
            FROM documents d
            LEFT JOIN chunks c ON d.id = c.document_id
            GROUP BY d.id
            ORDER BY d.created_at DESC
        """
        rows = await conn.fetch(query)
        return [dict(row) for row in rows]
    finally:
        await conn.close()

async def delete_document(doc_id: str):
    conn = await get_db_connection()
    try:
        # Our ON DELETE CASCADE in the SQL schema means deleting the document 
        # will automatically delete all of its chunks!
        await conn.execute("DELETE FROM documents WHERE id = $1", doc_id)
    finally:
        await conn.close()
        
async def search_chunks(embedding_str: str, limit: int = 15):
    conn = await get_db_connection()
    try:
        # <=> is the pgvector operator for Cosine Distance
        query = """
            SELECT c.id, c.document_id, c.content, d.filename,
                   1 - (c.embedding <=> $1::vector) AS similarity
            FROM chunks c
            JOIN documents d ON c.document_id = d.id
            ORDER BY c.embedding <=> $1::vector
            LIMIT $2
        """
        rows = await conn.fetch(query, embedding_str, limit)
        return [dict(row) for row in rows]
    finally:
        await conn.close()