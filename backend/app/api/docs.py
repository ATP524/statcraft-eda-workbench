"""API endpoints for serving documentation."""

from fastapi import APIRouter, HTTPException
from pathlib import Path
from typing import List

router = APIRouter(prefix="/api/docs", tags=["docs"])

DOCS_DIR = Path(__file__).parent.parent.parent / "docs"


@router.get("")
async def list_docs() -> List[dict]:
    """List all available documentation files."""
    if not DOCS_DIR.exists():
        return []
    
    docs = []
    for f in sorted(DOCS_DIR.glob("*.md")):
        docs.append({
            "slug": f.stem,
            "filename": f.name,
        })
    return docs


@router.get("/{slug}")
async def get_doc(slug: str) -> dict:
    """Get a specific documentation file by slug."""
    doc_path = DOCS_DIR / f"{slug}.md"
    
    if not doc_path.exists():
        raise HTTPException(status_code=404, detail=f"Doc '{slug}' not found")
    
    content = doc_path.read_text()
    
    title = slug
    lines = content.strip().split('\n')
    if lines and lines[0].startswith('# '):
        title = lines[0][2:].strip()
    
    return {
        "slug": slug,
        "title": title,
        "content": content,
    }
