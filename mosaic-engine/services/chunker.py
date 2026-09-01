import re

def chunk_document_content(parsed_docs: list) -> list[dict]:
    """
    Structure-aware chunking that preserves provenance (page, section).
    Takes a list of document objects (from LlamaParse or similar) 
    and returns a list of chunks with metadata.
    """
    final_chunks = []
    chunk_index = 0
    max_chunk_size = 1500
    
    for doc in parsed_docs:
        # Extract page number if available
        page_number = None
        if hasattr(doc, "metadata") and doc.metadata:
            # LlamaParse often puts page info here
            page_label = doc.metadata.get("page_label", None)
            if page_label and str(page_label).isdigit():
                page_number = int(page_label)
                
        text = doc.text if hasattr(doc, "text") else str(doc)
        
        # Split by Markdown headers (h1, h2, h3)
        # This keeps the header with the content that follows it.
        raw_sections = re.split(r'(?=\n#{1,3}\s)', text)
        
        for section in raw_sections:
            section = section.strip()
            if not section:
                continue
                
            # Try to extract the section title
            section_title = None
            title_match = re.match(r'^#{1,3}\s+(.+)$', section, re.MULTILINE)
            if title_match:
                section_title = title_match.group(1).strip()
                
            # If section is too big, split by paragraphs
            if len(section) > max_chunk_size:
                paragraphs = section.split("\n\n")
                temp_chunk = ""
                for p in paragraphs:
                    if len(temp_chunk) + len(p) < max_chunk_size:
                        temp_chunk += p + "\n\n"
                    else:
                        if temp_chunk.strip():
                            final_chunks.append({
                                "content": temp_chunk.strip(),
                                "chunk_index": chunk_index,
                                "page_number": page_number,
                                "section_title": section_title
                            })
                            chunk_index += 1
                        temp_chunk = p + "\n\n"
                
                if temp_chunk.strip():
                    final_chunks.append({
                        "content": temp_chunk.strip(),
                        "chunk_index": chunk_index,
                        "page_number": page_number,
                        "section_title": section_title
                    })
                    chunk_index += 1
            else:
                final_chunks.append({
                    "content": section,
                    "chunk_index": chunk_index,
                    "page_number": page_number,
                    "section_title": section_title
                })
                chunk_index += 1
                
    return final_chunks
