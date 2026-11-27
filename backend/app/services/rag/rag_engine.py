import os
import re
import math
from pathlib import Path
from typing import List, Dict, Any, Optional
import numpy as np
from backend.app.core.config import settings

class RAGChunk:
    def __init__(self, doc_title: str, organization: str, crop: str, section: str, content: str, url: str):
        self.doc_title = doc_title
        self.organization = organization
        self.crop = crop
        self.section = section
        self.content = content
        self.url = url
        self.tokens = self._tokenize(f"{doc_title} {crop} {section} {content}")

    @staticmethod
    def _tokenize(text: str) -> List[str]:
        # Lowercase, remove non-alphanumeric, tokenize
        return re.findall(r'\b[a-z0-9]{2,}\b', text.lower())

class AgriculturalRAGEngine:
    def __init__(self, docs_dir: Optional[Path] = None):
        self.docs_dir = docs_dir or settings.KNOWLEDGE_BASE_DIR
        self.chunks: List[RAGChunk] = []
        self.idf: Dict[str, float] = {}
        self.doc_vectors: List[np.ndarray] = []
        self.vocab: Dict[str, int] = {}
        self.is_indexed: bool = False
        self._load_and_index()

    def _load_and_index(self):
        self.chunks.clear()
        if not self.docs_dir.exists():
            return
            
        doc_files = list(self.docs_dir.glob("*.txt")) + list(self.docs_dir.glob("*.md"))
        for file_path in doc_files:
            try:
                with open(file_path, "r", encoding="utf-8") as f:
                    text = f.read()
                self._parse_and_chunk_document(text, file_path.name)
            except Exception as e:
                print(f"Error reading knowledge doc {file_path}: {e}")
                
        if self.chunks:
            self._build_vector_index()
            self.is_indexed = True

    def _parse_and_chunk_document(self, text: str, filename: str):
        # Extract metadata
        title = "Agricultural Technical Guide"
        organization = "Agricultural Extension Service"
        crop = "General Crop"
        url = "https://icar.org.in"
        
        lines = text.split("\n")
        body_lines = []
        for line in lines:
            line_str = line.strip()
            if line_str.startswith("Title:"):
                title = line_str.replace("Title:", "").strip()
            elif line_str.startswith("Organization:"):
                organization = line_str.replace("Organization:", "").strip()
            elif line_str.startswith("Crop:"):
                crop = line_str.replace("Crop:", "").strip()
            elif line_str.startswith("Reference URL:"):
                url = line_str.replace("Reference URL:", "").strip()
            elif not line_str.startswith("[DOCUMENT]"):
                body_lines.append(line)
                
        body = "\n".join(body_lines)
        
        # Split into sections based on SECTION or Markdown headers
        sections = re.split(r'\n(?=SECTION\s+\d+:|###?\s+)', body)
        for sec in sections:
            sec_clean = sec.strip()
            if not sec_clean or len(sec_clean) < 30:
                continue
            
            # Extract section heading
            first_line = sec_clean.split("\n")[0].strip()
            sec_name = first_line.replace("SECTION", "").replace("#", "").strip()
            
            chunk = RAGChunk(
                doc_title=title,
                organization=organization,
                crop=crop,
                section=sec_name,
                content=sec_clean,
                url=url
            )
            self.chunks.append(chunk)

    def _build_vector_index(self):
        # Build vocabulary & compute IDF across all chunks
        num_docs = len(self.chunks)
        df: Dict[str, int] = {}
        for chunk in self.chunks:
            unique_tokens = set(chunk.tokens)
            for token in unique_tokens:
                df[token] = df.get(token, 0) + 1
                
        # Vocabulary of terms appearing in at least 1 doc
        self.vocab = {term: idx for idx, (term, count) in enumerate(df.items())}
        dim = len(self.vocab)
        
        # Smooth IDF
        self.idf = {term: math.log((num_docs + 1) / (df[term] + 1)) + 1.0 for term in self.vocab}
        
        # Compute TF-IDF vectors with L2 normalization
        self.doc_vectors = []
        for chunk in self.chunks:
            vec = np.zeros(dim, dtype=np.float32)
            for token in chunk.tokens:
                if token in self.vocab:
                    idx = self.vocab[token]
                    vec[idx] += 1.0
            # Apply IDF
            for term, idx in self.vocab.items():
                if vec[idx] > 0:
                    vec[idx] = (1.0 + math.log(vec[idx])) * self.idf[term]
            # Normalize
            norm = np.linalg.norm(vec)
            if norm > 0:
                vec /= norm
            self.doc_vectors.append(vec)

    def search(self, query: str, crop_filter: Optional[str] = None, top_k: int = 4, score_threshold: float = 0.12) -> List[Dict[str, Any]]:
        """
        Retrieves grounded chunks with similarity scores and structured citation info.
        """
        if not self.chunks or not self.vocab:
            return []
            
        q_tokens = RAGChunk._tokenize(query)
        if not q_tokens:
            return []
            
        dim = len(self.vocab)
        q_vec = np.zeros(dim, dtype=np.float32)
        for token in q_tokens:
            if token in self.vocab:
                idx = self.vocab[token]
                q_vec[idx] += 1.0
                
        for term, idx in self.vocab.items():
            if q_vec[idx] > 0:
                q_vec[idx] = (1.0 + math.log(q_vec[idx])) * self.idf.get(term, 1.0)
                
        q_norm = np.linalg.norm(q_vec)
        if q_norm > 0:
            q_vec /= q_norm
        else:
            return []
            
        results = []
        for i, doc_vec in enumerate(self.doc_vectors):
            chunk = self.chunks[i]
            
            # Crop filtering boost or match
            crop_match_mult = 1.0
            if crop_filter and crop_filter.lower() in chunk.crop.lower():
                crop_match_mult = 1.25
            elif crop_filter and chunk.crop != "General Crop" and crop_filter.lower() not in chunk.crop.lower():
                crop_match_mult = 0.8
                
            sim = float(np.dot(q_vec, doc_vec)) * crop_match_mult
            if sim >= score_threshold:
                results.append((sim, chunk))
                
        # Sort descending by similarity
        results.sort(key=lambda x: x[0], reverse=True)
        
        output = []
        for sim, ch in results[:top_k]:
            output.append({
                "document_title": ch.doc_title,
                "organization": ch.organization,
                "crop": ch.crop,
                "section": ch.section,
                "content": ch.content,
                "similarity_score": round(sim, 3),
                "reference_url": ch.url
            })
            
        return output

# Singleton instance
rag_engine = AgriculturalRAGEngine()
