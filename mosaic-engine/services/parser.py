import os
import nest_asyncio
from llama_parse import LlamaParse

nest_asyncio.apply()

async def parse_pdf_to_markdown(file_path: str) -> str:
    parser = LlamaParse(
        api_key=os.getenv("LLAMA_CLOUD_API_KEY"),
        result_type="markdown",
        verbose=True
    )
    parsed_docs = await parser.aload_data(file_path)
    return "\n\n".join([doc.text for doc in parsed_docs])