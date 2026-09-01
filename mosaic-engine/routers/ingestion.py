import os
import tempfile
import hashlib
from fastapi import APIRouter, UploadFile, File, Form, Header, HTTPException
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from services.database import (
    create_document, 
    update_document_success, 
    update_document_error, 
    insert_chunks, 
    get_all_documents,
    get_document_by_id
)
from services.embeddings import generate_embeddings
from services.parser import parse_document, parse_url
from services.chunker import chunk_document_content
from services.security import scan_for_secrets, is_safe_url
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

def hash_content(content: bytes) -> str:
    return hashlib.sha256(content).hexdigest()

@router.post("/upload")
async def upload_file(file: UploadFile = File(...), authorization: str = Header(None)):
    admin_key = os.getenv("ADMIN_SECRET_KEY")
    if authorization != f"Bearer {admin_key}":
        raise HTTPException(status_code=401, detail="Unauthorized")

    content = await file.read()
    file_size = len(content)
    c_hash = hash_content(content)
    
    ext = os.path.splitext(file.filename)[1].lower()
    doc_id = await create_document(
        original_filename=file.filename,
        source_type="file",
        file_size=file_size,
        content_hash=c_hash
    )

    with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as tmp:
        tmp_path = tmp.name
        tmp.write(content)

    try:
        parsed_docs = await parse_document(tmp_path)
        
        chunk_dicts = chunk_document_content(parsed_docs)
        if not chunk_dicts:
            return JSONResponse(status_code=400, content={"error": {"code": "INVALID_FILE", "message": "No readable text found in document."}})
            
        full_text = "\n".join([c["content"] for c in chunk_dicts])
        if scan_for_secrets(full_text):
            logger.warning(f"Document {doc_id} flagged for containing potentially sensitive secrets.")

        text_list = [c["content"] for c in chunk_dicts]
        embedded_data = await generate_embeddings(text_list)
        
        for i, emb_dict in enumerate(embedded_data):
            chunk_dicts[i]["embedding"] = emb_dict["embedding"]

        await insert_chunks(doc_id, chunk_dicts)

        page_count = len(parsed_docs)
        word_count = len(full_text.split())
        await update_document_success(doc_id, len(chunk_dicts), page_count, word_count)

        return {
            "status": "success",
            "document_id": doc_id,
            "filename": file.filename,
            "chunks_stored": len(chunk_dicts)
        }

    except Exception as e:
        logger.error(f"Ingestion failed for {doc_id}: {e}")
        await update_document_error(doc_id, "Processing failed")
        return JSONResponse(status_code=500, content={"error": {"code": "PROCESSING_FAILED", "message": "An error occurred while processing the document."}})
        
    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)

class UrlIngestRequest(BaseModel):
    url: str

@router.post("/from-url")
async def ingest_url(req: UrlIngestRequest, authorization: str = Header(None)):
    admin_key = os.getenv("ADMIN_SECRET_KEY")
    if authorization != f"Bearer {admin_key}":
        raise HTTPException(status_code=401, detail="Unauthorized")

    if not is_safe_url(req.url):
        return JSONResponse(status_code=400, content={"error": {"code": "INVALID_URL", "message": "Invalid or unsafe URL provided."}})

    doc_id = await create_document(
        original_filename=req.url,
        source_type="url",
        file_size=0,
        content_hash=""
    )

    try:
        parsed_docs = await parse_url(req.url)
        chunk_dicts = chunk_document_content(parsed_docs)
        if not chunk_dicts:
            return JSONResponse(status_code=400, content={"error": {"code": "INVALID_URL", "message": "No readable text found at URL."}})
            
        full_text = "\n".join([c["content"] for c in chunk_dicts])
        if scan_for_secrets(full_text):
            logger.warning(f"URL {doc_id} flagged for containing potentially sensitive secrets.")

        text_list = [c["content"] for c in chunk_dicts]
        embedded_data = await generate_embeddings(text_list)
        
        for i, emb_dict in enumerate(embedded_data):
            chunk_dicts[i]["embedding"] = emb_dict["embedding"]

        await insert_chunks(doc_id, chunk_dicts)
        
        page_count = 1
        word_count = len(full_text.split())
        await update_document_success(doc_id, len(chunk_dicts), page_count, word_count)

        return {
            "status": "success",
            "document_id": doc_id,
            "url": req.url,
            "chunks_stored": len(chunk_dicts)
        }

    except Exception as e:
        logger.error(f"URL Ingestion failed for {doc_id}: {e}")
        await update_document_error(doc_id, "URL processing failed")
        return JSONResponse(status_code=500, content={"error": {"code": "PROCESSING_FAILED", "message": "An error occurred while processing the URL."}})

@router.get("/documents")
async def list_documents(authorization: str = Header(None)):
    admin_key = os.getenv("ADMIN_SECRET_KEY")
    if authorization != f"Bearer {admin_key}":
        raise HTTPException(status_code=401, detail="Unauthorized")

    docs = await get_all_documents()
    return {"status": "success", "data": docs}
    
@router.get("/documents/{document_id}")
async def get_document(document_id: int, authorization: str = Header(None)):
    admin_key = os.getenv("ADMIN_SECRET_KEY")
    if authorization != f"Bearer {admin_key}":
        raise HTTPException(status_code=401, detail="Unauthorized")

    doc = await get_document_by_id(document_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    return {"status": "success", "data": doc}
