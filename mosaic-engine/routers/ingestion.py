from fastapi import APIRouter, UploadFile, File, Header, HTTPException
from typing import Optional
import os
import uuid
import tempfile
from services.storage import upload_to_supabase
from services.parser import parse_pdf_to_markdown
from services.chunker import chunk_markdown
from services.embeddings import generate_embeddings
from services.database import save_document_and_chunks, get_all_documents, delete_document

router = APIRouter()

ALLOWED_EXTENSIONS = {
    ".pdf", ".txt", ".md", ".csv", ".docx", 
    ".png", ".jpg", ".jpeg", ".pptx"
}

@router.post("/upload")
async def upload_document(
    file: UploadFile = File(...),
    authorization: Optional[str] = Header(None)
):
    admin_key = os.getenv("ADMIN_SECRET_KEY")
    if authorization != f"Bearer {admin_key}":
        raise HTTPException(status_code=401, detail="Unauthorized")

    # Extract the file extension (e.g., '.pdf', '.png', '.txt')
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400, 
            detail=f"Unsupported file type: {ext}. Allowed: {', '.join(ALLOWED_EXTENSIONS)}"
        )

    doc_id = str(uuid.uuid4())
    
    # Use the actual extension for the temp file so LlamaParse reads it correctly
    with tempfile.NamedTemporaryFile(delete=False, suffix=ext) as tmp:
        content = await file.read()
        tmp.write(content)
        tmp_path = tmp.name

    try:
        upload_to_supabase(tmp_path, f"{doc_id}_{file.filename}")
        
        # Note: Even though the function is named parse_pdf_to_markdown, 
        # LlamaParse handles all supported extensions automatically!
        markdown_text = await parse_pdf_to_markdown(tmp_path)
        chunks = chunk_markdown(markdown_text)
        
        if not chunks:
            raise HTTPException(status_code=400, detail="No readable text found in this file.")

        chunk_embeddings = await generate_embeddings(chunks)
        await save_document_and_chunks(doc_id, file.filename, chunk_embeddings)

        return {
            "status": "success",
            "document_id": doc_id,
            "chunks_processed": len(chunks)
        }

    finally:
        os.remove(tmp_path)
        
@router.get("/documents")
async def list_documents(authorization: Optional[str] = Header(None)):
    admin_key = os.getenv("ADMIN_SECRET_KEY")
    if authorization != f"Bearer {admin_key}":
        raise HTTPException(status_code=401, detail="Unauthorized")
        
    docs = await get_all_documents()
    return {"status": "success", "data": docs}


@router.delete("/documents/{doc_id}")
async def remove_document(
    doc_id: str, 
    authorization: Optional[str] = Header(None)
):
    admin_key = os.getenv("ADMIN_SECRET_KEY")
    if authorization != f"Bearer {admin_key}":
        raise HTTPException(status_code=401, detail="Unauthorized")
        
    await delete_document(doc_id)
    # Note: In a production app, you would also delete the file from Supabase here
    return {"status": "success", "message": f"Document {doc_id} deleted."}