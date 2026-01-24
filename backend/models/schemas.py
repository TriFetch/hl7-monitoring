from pydantic import BaseModel
from typing import Optional, List, Dict

class ProcessRequest(BaseModel):
    hl7_message: str
    pdf_text: Optional[str] = None

class ProcessResponse(BaseModel):
    hl7_parsed: Dict
    pdf_extracted: Dict
    ai_reasoning: Dict
    fhir_bundle: Dict
    confidence_score: float
    status: str
