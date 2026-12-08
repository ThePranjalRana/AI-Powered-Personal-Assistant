
from io import BytesIO

from fastapi import APIRouter, UploadFile, File, HTTPException
from pypdf import PdfReader
from docx import Document

from backend.chat import client

router = APIRouter()


def extract_text(filename, file_bytes):
    extension = filename.lower().split(".")[-1]

    if extension == "pdf":
        reader = PdfReader(BytesIO(file_bytes))
        return "\n".join(
            page.extract_text() or "" for page in reader.pages
        )

    elif extension == "docx":
        document = Document(BytesIO(file_bytes))
        return "\n".join(
            paragraph.text for paragraph in document.paragraphs
        )

    elif extension == "txt":
        return file_bytes.decode("utf-8", errors="replace")

    else:
        raise HTTPException(
            status_code=400,
            detail="Only PDF, DOCX and TXT files are supported."
        )


@router.post("/analyze-document")
async def analyze_document(file: UploadFile = File(...)):
    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="Please select a document."
        )

    file_bytes = await file.read()

    if not file_bytes:
        raise HTTPException(
            status_code=400,
            detail="The uploaded document is empty."
        )

    if len(file_bytes) > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="File size must not exceed 10 MB."
        )

    if client is None:
        raise HTTPException(
            status_code=500,
            detail="Gemini API key is not configured."
        )

    try:
        text = extract_text(file.filename, file_bytes)

        if not text.strip():
            raise HTTPException(
                status_code=400,
                detail="No readable text found in the document."
            )

        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=(
                "Analyze the following document. Provide:\n"
                "1. A clear summary\n"
                "2. Important points\n"
                "3. Key information and conclusions\n"
                "4. Any important observations\n\n"
                f"Document content:\n{text}"
            )
        )

        return {
            "filename": file.filename,
            "analysis": response.text or "No analysis generated.",
            "status": "success"
        }

    except HTTPException:
        raise

    except Exception as error:
        print("Document analysis error:", error)
        raise HTTPException(
            status_code=502,
            detail="Unable to analyze the document."
        )
