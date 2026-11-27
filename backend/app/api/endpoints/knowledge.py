from typing import List, Optional
from fastapi import APIRouter, Query, UploadFile, File, Form, HTTPException
from backend.app.schemas.schemas import KnowledgeSearchRequest, KnowledgeSearchResult
from backend.app.services.rag.rag_engine import rag_engine
from backend.app.core.config import settings

router = APIRouter()

@router.get("/search", response_model=List[KnowledgeSearchResult])
def search_knowledge_base(
    query: str = Query(..., min_length=2),
    crop: Optional[str] = Query(None),
    top_k: int = Query(4, ge=1, le=10)
):
    """
    Retrieves grounded agricultural extension documents and university recommendations.
    """
    results = rag_engine.search(query=query, crop_filter=crop, top_k=top_k)
    return results

@router.get("/documents")
def list_knowledge_documents():
    """
    Lists all indexed agricultural advisory documents.
    """
    docs_info = []
    seen_titles = set()
    for chunk in rag_engine.chunks:
        if chunk.doc_title not in seen_titles:
            seen_titles.add(chunk.doc_title)
            docs_info.append({
                "title": chunk.doc_title,
                "organization": chunk.organization,
                "crop": chunk.crop,
                "reference_url": chunk.url
            })
    return {
        "total_chunks": len(rag_engine.chunks),
        "total_documents": len(docs_info),
        "documents": docs_info
    }

@router.post("/ingest")
async def ingest_document(
    file: UploadFile = File(...),
    organization: str = Form("Agricultural Extension"),
    crop: str = Form("General Crop")
):
    """
    Allows uploading and ingesting verified PDF / TXT extension manuals into the RAG vector store.
    """
    file_bytes = await file.read()
    content = file_bytes.decode("utf-8", errors="ignore")
    
    # Save to documents dir
    save_path = settings.KNOWLEDGE_BASE_DIR / file.filename
    with open(save_path, "w", encoding="utf-8") as f:
        f.write(content)
        
    # Re-index
    rag_engine._load_and_index()
    
    return {
        "status": "Document ingested successfully",
        "filename": file.filename,
        "total_chunks_now": len(rag_engine.chunks)
    }
