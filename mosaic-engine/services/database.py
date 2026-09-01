import os
import asyncpg
import logging
import asyncio

logger = logging.getLogger(__name__)

# Lightweight in-process state for database availability
DATABASE_AVAILABLE = False

class DatabaseUnavailableError(Exception):
    pass

class DatabaseConfigurationError(Exception):
    pass

async def get_db_connection(timeout: float = 5.0):
    db_url = os.getenv("DATABASE_URL")
    if not db_url:
        raise DatabaseConfigurationError("Database configuration is missing. Set DATABASE_URL in the environment.")
    
    try:
        return await asyncpg.connect(db_url, timeout=timeout)
    except Exception as e:
        raise DatabaseUnavailableError("Unable to connect to PostgreSQL.") from e

async def init_db():
    """Lightweight migration to ensure Phase 2 schema requirements are met.
    Handles startup gracefully without crashing the app if DB is down."""
    global DATABASE_AVAILABLE
    
    db_url = os.getenv("DATABASE_URL")
    if not db_url:
        logger.error("Database configuration is missing. Set DATABASE_URL in the environment before starting mosAIc.")
        DATABASE_AVAILABLE = False
        return

    try:
        conn = await get_db_connection(timeout=3.0)
    except DatabaseUnavailableError:
        logger.error("Database initialization failed. Reason: PostgreSQL unavailable or connection refused.")
        DATABASE_AVAILABLE = False
        return
    except Exception as e:
        logger.error(f"Database initialization failed due to an unexpected error.")
        DATABASE_AVAILABLE = False
        return

    DATABASE_AVAILABLE = True
    try:
        logger.info("Initializing database schema for Phase 2...")
        
        await conn.execute("CREATE EXTENSION IF NOT EXISTS vector;")
        
        await conn.execute("""
            CREATE TABLE IF NOT EXISTS documents (
                id SERIAL PRIMARY KEY,
                filename VARCHAR(255),
                chunk_count INTEGER DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        await conn.execute("""
            CREATE TABLE IF NOT EXISTS chunks (
                id SERIAL PRIMARY KEY,
                document_id INTEGER REFERENCES documents(id) ON DELETE CASCADE,
                content TEXT,
                embedding vector(768)
            )
        """)
        
        alter_doc_queries = [
            "ALTER TABLE documents ADD COLUMN IF NOT EXISTS chunk_count INTEGER DEFAULT 0;",
            "ALTER TABLE documents ADD COLUMN IF NOT EXISTS title VARCHAR(255);",
            "ALTER TABLE documents ADD COLUMN IF NOT EXISTS original_filename VARCHAR(255);",
            "ALTER TABLE documents ADD COLUMN IF NOT EXISTS source_type VARCHAR(50);",
            "ALTER TABLE documents ADD COLUMN IF NOT EXISTS file_size INTEGER;",
            "ALTER TABLE documents ADD COLUMN IF NOT EXISTS uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;",
            "ALTER TABLE documents ADD COLUMN IF NOT EXISTS processed_at TIMESTAMP;",
            "ALTER TABLE documents ADD COLUMN IF NOT EXISTS processing_status VARCHAR(50) DEFAULT 'UPLOADING';",
            "ALTER TABLE documents ADD COLUMN IF NOT EXISTS page_count INTEGER;",
            "ALTER TABLE documents ADD COLUMN IF NOT EXISTS word_count INTEGER;",
            "ALTER TABLE documents ADD COLUMN IF NOT EXISTS summary TEXT;",
            "ALTER TABLE documents ADD COLUMN IF NOT EXISTS content_hash VARCHAR(64);",
            "ALTER TABLE documents ADD COLUMN IF NOT EXISTS error_message TEXT;",
            "ALTER TABLE documents ADD COLUMN IF NOT EXISTS user_id TEXT;"
        ]
        for q in alter_doc_queries:
            await conn.execute(q)
            
        alter_chunk_queries = [
            "ALTER TABLE chunks ADD COLUMN IF NOT EXISTS chunk_index INTEGER;",
            "ALTER TABLE chunks ADD COLUMN IF NOT EXISTS page_number INTEGER;",
            "ALTER TABLE chunks ADD COLUMN IF NOT EXISTS section_title VARCHAR(255);"
        ]
        for q in alter_chunk_queries:
            await conn.execute(q)

        await conn.execute("CREATE INDEX IF NOT EXISTS idx_documents_user_id ON documents(user_id);")
            
        logger.info("Database schema initialized successfully.")
    except Exception as e:
        logger.error("Failed to initialize DB schema during execution.")
        DATABASE_AVAILABLE = False
    finally:
        await conn.close()

def is_database_available():
    return DATABASE_AVAILABLE

def require_db():
    if not DATABASE_AVAILABLE:
        raise DatabaseUnavailableError("mosAIc cannot access its database right now.")

async def create_document(original_filename: str, source_type: str, file_size: int, content_hash: str, user_id: str) -> int:
    require_db()
    conn = await get_db_connection()
    try:
        row = await conn.fetchrow(
            """
            INSERT INTO documents 
            (original_filename, filename, source_type, file_size, content_hash, processing_status, user_id) 
            VALUES ($1, $2, $3, $4, $5, 'UPLOADING', $6) 
            RETURNING id
            """,
            original_filename, original_filename, source_type, file_size, content_hash, user_id
        )
        return row["id"]
    finally:
        await conn.close()

async def update_document_success(document_id: int, chunk_count: int, user_id: str, page_count: int = None, word_count: int = None):
    require_db()
    conn = await get_db_connection()
    try:
        await conn.execute(
            """
            UPDATE documents 
            SET processing_status = 'COMPLETED', processed_at = CURRENT_TIMESTAMP,
                chunk_count = $2, page_count = $3, word_count = $4
            WHERE id = $1 AND user_id = $5
            """,
            document_id, chunk_count, page_count, word_count, user_id
        )
    finally:
        await conn.close()

async def update_document_error(document_id: int, error_message: str, user_id: str):
    # Do not crash if DB is down during error handling, but we can't update either.
    if not DATABASE_AVAILABLE:
        return
    try:
        conn = await get_db_connection()
        try:
            await conn.execute(
                """
                UPDATE documents 
                SET processing_status = 'FAILED', processed_at = CURRENT_TIMESTAMP, error_message = $2
                WHERE id = $1 AND user_id = $3
                """,
                document_id, error_message, user_id
            )
        finally:
            await conn.close()
    except Exception:
        pass

async def insert_chunks(document_id: int, chunk_data: list[dict]):
    require_db()
    if not chunk_data:
        return
        
    conn = await get_db_connection()
    try:
        records = [
            (
                document_id,
                chunk["content"],
                chunk.get("chunk_index"),
                chunk.get("page_number"),
                chunk.get("section_title")
            )
            for chunk in chunk_data
        ]
        
        if "embedding" in chunk_data[0]:
            records_with_emb = [
                (
                    document_id,
                    chunk["content"],
                    f"[{','.join(map(str, chunk['embedding']))}]",
                    chunk.get("chunk_index"),
                    chunk.get("page_number"),
                    chunk.get("section_title")
                )
                for chunk in chunk_data
            ]
            await conn.executemany(
                """
                INSERT INTO chunks 
                (document_id, content, embedding, chunk_index, page_number, section_title) 
                VALUES ($1, $2, $3::vector, $4, $5, $6)
                """,
                records_with_emb
            )
        else:
            await conn.executemany(
                """
                INSERT INTO chunks 
                (document_id, content, chunk_index, page_number, section_title) 
                VALUES ($1, $2, $3, $4, $5)
                """,
                records
            )
    finally:
        await conn.close()

async def get_all_documents(user_id: str):
    require_db()
    conn = await get_db_connection()
    try:
        rows = await conn.fetch(
            """
            SELECT id, original_filename as filename, chunk_count, created_at, processing_status, error_message 
            FROM documents 
            WHERE user_id = $1
            ORDER BY created_at DESC
            """,
            user_id
        )
        return [dict(row) for row in rows]
    finally:
        await conn.close()

async def get_document_by_id(document_id: int, user_id: str):
    require_db()
    conn = await get_db_connection()
    try:
        row = await conn.fetchrow("SELECT * FROM documents WHERE id = $1 AND user_id = $2", document_id, user_id)
        return dict(row) if row else None
    finally:
        await conn.close()

async def search_chunks(embedding_str: str, user_id: str, limit: int = 15):
    require_db()
    conn = await get_db_connection()
    try:
        query = """
            SELECT c.id, c.document_id, c.content, d.filename, c.page_number, c.section_title,
                   1 - (c.embedding <=> $1::vector) AS similarity
            FROM chunks c
            JOIN documents d ON c.document_id = d.id
            WHERE d.user_id = $3
            ORDER BY c.embedding <=> $1::vector
            LIMIT $2
        """
        rows = await conn.fetch(query, embedding_str, limit, user_id)
        return [dict(row) for row in rows]
    finally:
        await conn.close()



async def delete_document(document_id: int, user_id: str) -> bool:
    """Delete a document only if owned by user_id. Returns True if a row was deleted."""
    require_db()
    conn = await get_db_connection()
    try:
        result = await conn.execute(
            "DELETE FROM documents WHERE id = $1 AND user_id = $2",
            document_id, user_id
        )
        # result is e.g. "DELETE 1" or "DELETE 0"
        return result.endswith("1")
    finally:
        await conn.close()
