"""
Phase 3A — Cross-User Isolation Tests

Tests the database layer directly to verify that user_id scoping
prevents one user from accessing another user's resources.

Usage:
    python tests/test_isolation.py
"""
import asyncio
import os
import sys

# Add parent to path so we can import services
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from dotenv import load_dotenv
load_dotenv()

from services.database import (
    get_db_connection,
    create_document,
    get_all_documents,
    get_document_by_id,
    delete_document,
    insert_chunks,
    search_chunks,
    require_db,
)
# Force DATABASE_AVAILABLE so require_db doesn't raise
import services.database as db_mod
db_mod.DATABASE_AVAILABLE = True


USER_A = "test_user_a_isolation"
USER_B = "test_user_b_isolation"


async def cleanup():
    """Remove any test documents from previous runs."""
    conn = await get_db_connection()
    try:
        await conn.execute("DELETE FROM documents WHERE user_id = $1", USER_A)
        await conn.execute("DELETE FROM documents WHERE user_id = $1", USER_B)
    finally:
        await conn.close()


async def test_create_document_stores_user_id():
    doc_id = await create_document(
        original_filename="test_a.pdf",
        source_type="file",
        file_size=100,
        content_hash="aaa",
        user_id=USER_A,
    )
    assert doc_id is not None, "create_document should return an id"

    # Verify user_id was stored
    conn = await get_db_connection()
    try:
        row = await conn.fetchrow("SELECT user_id FROM documents WHERE id = $1", doc_id)
        assert row["user_id"] == USER_A, f"Expected {USER_A}, got {row['user_id']}"
    finally:
        await conn.close()

    print("  PASS: create_document stores user_id correctly")
    return doc_id


async def test_list_documents_isolation(doc_a_id: int):
    # User A should see their doc
    docs_a = await get_all_documents(USER_A)
    ids_a = [d["id"] for d in docs_a]
    assert doc_a_id in ids_a, "User A should see their own document"

    # User B should NOT see User A's doc
    docs_b = await get_all_documents(USER_B)
    ids_b = [d["id"] for d in docs_b]
    assert doc_a_id not in ids_b, "User B must NOT see User A's document"

    print("  PASS: list_documents isolates by user_id")


async def test_get_document_by_id_idor(doc_a_id: int):
    # User A can retrieve their own doc
    doc = await get_document_by_id(doc_a_id, USER_A)
    assert doc is not None, "User A should be able to retrieve their own document"

    # User B cannot retrieve User A's doc (IDOR)
    doc_b = await get_document_by_id(doc_a_id, USER_B)
    assert doc_b is None, "User B must NOT retrieve User A's document (IDOR)"

    print("  PASS: get_document_by_id prevents IDOR")


async def test_delete_document_authorization(doc_a_id: int):
    # Create a second document for User A to test deletion
    doc_id_2 = await create_document(
        original_filename="to_delete.pdf",
        source_type="file",
        file_size=50,
        content_hash="bbb",
        user_id=USER_A,
    )

    # User B tries to delete User A's document
    deleted = await delete_document(doc_id_2, USER_B)
    assert deleted is False, "User B must NOT be able to delete User A's document"

    # Verify document still exists
    doc = await get_document_by_id(doc_id_2, USER_A)
    assert doc is not None, "Document should still exist after failed delete by User B"

    # User A deletes their own document
    deleted = await delete_document(doc_id_2, USER_A)
    assert deleted is True, "User A should be able to delete their own document"

    # Verify it's gone
    doc = await get_document_by_id(doc_id_2, USER_A)
    assert doc is None, "Document should be gone after successful delete"

    print("  PASS: delete_document enforces ownership")


async def test_search_chunks_isolation():
    # Create docs for User A and User B
    doc_a = await create_document("search_a.pdf", "file", 10, "sa", USER_A)
    doc_b = await create_document("search_b.pdf", "file", 10, "sb", USER_B)

    # Insert a chunk for each with a dummy 768-dim vector
    conn = await get_db_connection()
    try:
        vec_a = "[" + ",".join(["0.1"] * 768) + "]"
        await conn.execute(
            "INSERT INTO chunks (document_id, content, embedding, chunk_index) VALUES ($1, $2, $3::vector, 0)",
            doc_a, "User A secret knowledge", vec_a,
        )
        vec_b = "[" + ",".join(["0.1"] * 768) + "]"
        await conn.execute(
            "INSERT INTO chunks (document_id, content, embedding, chunk_index) VALUES ($1, $2, $3::vector, 0)",
            doc_b, "User B private data", vec_b,
        )
    finally:
        await conn.close()

    # Search as User A — should only get User A's chunk
    query_vec = "[" + ",".join(["0.1"] * 768) + "]"
    results_a = await search_chunks(query_vec, USER_A, limit=50)
    contents_a = [r["content"] for r in results_a]
    assert "User A secret knowledge" in contents_a, "User A should find their own chunk"
    assert "User B private data" not in contents_a, "User A must NOT see User B's chunk"

    # Search as User B — should only get User B's chunk
    results_b = await search_chunks(query_vec, USER_B, limit=50)
    contents_b = [r["content"] for r in results_b]
    assert "User B private data" in contents_b, "User B should find their own chunk"
    assert "User A secret knowledge" not in contents_b, "User B must NOT see User A's chunk"

    print("  PASS: search_chunks isolates by user_id (vector search scoped at SQL level)")


async def run_all():
    print("\n=== Phase 3A: Cross-User Isolation Tests ===\n")

    await cleanup()

    try:
        doc_a_id = await test_create_document_stores_user_id()
        await test_list_documents_isolation(doc_a_id)
        await test_get_document_by_id_idor(doc_a_id)
        await test_delete_document_authorization(doc_a_id)
        await test_search_chunks_isolation()

        print("\n=== ALL ISOLATION TESTS PASSED ===\n")
    except AssertionError as e:
        print(f"\nTEST FAILED: {e}\n")
        sys.exit(1)
    except Exception as e:
        print(f"\nERROR: {type(e).__name__}: {e}\n")
        sys.exit(1)
    finally:
        await cleanup()


if __name__ == "__main__":
    asyncio.run(run_all())
