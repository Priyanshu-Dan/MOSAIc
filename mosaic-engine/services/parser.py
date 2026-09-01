import os
import nest_asyncio
from llama_parse import LlamaParse
import httpx
import tempfile
from services.security import is_safe_url

nest_asyncio.apply()

def get_parser(verbose: bool = False):
    return LlamaParse(
        api_key=os.getenv("LLAMA_CLOUD_API_KEY"),
        result_type="markdown",
        verbose=verbose
    )

async def parse_document(file_path: str) -> list:
    """
    Parses PDF, DOCX, TXT, MD, Images using LlamaParse.
    Returns a list of document chunks/pages from LlamaParse.
    """
    parser = get_parser()
    # aload_data handles multi-modal files
    parsed_docs = await parser.aload_data(file_path)
    return parsed_docs

async def parse_url(url: str) -> list:
    """
    Fetches a URL safely and extracts text content.
    Returns a list containing a single document object.
    """
    if not is_safe_url(url):
        raise ValueError("Invalid or unsafe URL.")
        
    async with httpx.AsyncClient(timeout=10.0, follow_redirects=True) as client:
        response = await client.get(url)
        response.raise_for_status()
        
        content = response.text
        # Optional: You could write this HTML to a tempfile and pass to LlamaParse, 
        # or just use a simple HTML to text converter. LlamaParse handles HTML too!
        
        with tempfile.NamedTemporaryFile(delete=False, suffix=".html") as tmp:
            tmp_path = tmp.name
            tmp.write(content.encode('utf-8'))
            
        try:
            parser = get_parser()
            parsed_docs = await parser.aload_data(tmp_path)
            return parsed_docs
        finally:
            if os.path.exists(tmp_path):
                os.remove(tmp_path)
