import re

def chunk_markdown(markdown_text: str, max_chunk_size: int = 1500) -> list[str]:
    raw_chunks = re.split(r'(?=\n##\s)', markdown_text)
    
    final_chunks = []
    for chunk in raw_chunks:
        chunk = chunk.strip()
        if not chunk:
            continue
        
        if len(chunk) > max_chunk_size:
            paragraphs = chunk.split("\n\n")
            temp_chunk = ""
            for p in paragraphs:
                if len(temp_chunk) + len(p) < max_chunk_size:
                    temp_chunk += p + "\n\n"
                else:
                    if temp_chunk:
                        final_chunks.append(temp_chunk.strip())
                    temp_chunk = p + "\n\n"
            if temp_chunk:
                final_chunks.append(temp_chunk.strip())
        else:
            final_chunks.append(chunk)
            
    return final_chunks