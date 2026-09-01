from flashrank import Ranker, RerankRequest

# This downloads a tiny ~15MB model to your local machine on the first run
ranker = Ranker(model_name="ms-marco-TinyBERT-L-2-v2", cache_dir="/tmp")

def rerank_chunks(query: str, chunks: list[dict], top_n: int = 5) -> list[dict]:
    if not chunks:
        return []
        
    # Format chunks for FlashRank
    passages = [
        {"id": str(c["id"]), "text": c["content"], "meta": {"filename": c["filename"]}} 
        for c in chunks
    ]
    
    rerankrequest = RerankRequest(query=query, passages=passages)
    results = ranker.rerank(rerankrequest)
    
    # Returns the absolute most relevant chunks at the top
    return results[:top_n]