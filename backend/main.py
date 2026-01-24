import os
from typing import Optional
from dotenv import load_dotenv

# Load environment variables FIRST before any other imports
load_dotenv()

from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from services.hl7_parser import parse_hl7_message
from services.ocr_service import extract_text_from_pdf
from services.ai_mapper import ai_semantic_mapper
from services.fhir_mapper import create_fhir_bundle
from models.schemas import ProcessRequest, ProcessResponse
import json
import logging
import traceback

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Log API key status at startup (don't log the actual keys!)
openai_key = os.getenv('OPENAI_API_KEY', '')
nanonets_key = os.getenv('NANONETS_API_KEY', '')
logger.info("=" * 60)
logger.info("🚀 Axiom Sentinel API Starting...")
logger.info(f"   OpenAI API Key: {'✅ Configured' if openai_key and openai_key != 'YOUR_OPENAI_API_KEY' else '❌ Not set (using mock AI)'}")
logger.info(f"   Nanonets API Key: {'✅ Configured' if nanonets_key else '❌ Not set (using direct PDF extraction)'}")
logger.info("=" * 60)

app = FastAPI(title="Axiom Sentinel API")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Axiom Sentinel API - AI-Powered Clinical Intelligence"}

@app.get("/api/sample-hl7")
def get_sample_hl7():
    """Return sample HL7 message for demo"""
    with open("mock_data/sample_hl7.txt", "r") as f:
        return {"sample": f.read()}

@app.post("/api/process", response_model=ProcessResponse)
async def process_clinical_data(
    hl7_message: str = Form(...),
    pdf_file: Optional[UploadFile] = File(None)
):
    """
    Main processing endpoint:
    1. Parse HL7 message
    2. Extract text from PDF (if provided)
    3. Run AI semantic mapping
    4. Generate FHIR bundle
    5. Return enriched data with confidence score
    """
    try:
        logger.info("=" * 80)
        logger.info("Starting clinical data processing...")
        
        # Step 1: Parse HL7
        logger.info("Step 1: Parsing HL7 message...")
        logger.info(f"HL7 message length: {len(hl7_message)} characters")
        logger.info(f"First 150 chars of HL7: {hl7_message[:150]}")
        logger.info(f"Line breaks in message: \\n={hl7_message.count(chr(10))}, \\r={hl7_message.count(chr(13))}, \\r\\n={hl7_message.count(chr(13)+chr(10))}")
        hl7_parsed = parse_hl7_message(hl7_message)
        logger.info(f"✓ HL7 parsed successfully. Patient: {hl7_parsed.get('patient', {}).get('name', 'Unknown')}")
        
        # Step 2: Extract PDF text
        logger.info("Step 2: Extracting PDF text...")
        pdf_text = ""
        if pdf_file:
            logger.info(f"PDF file provided: {pdf_file.filename}")
            pdf_bytes = await pdf_file.read()
            pdf_extracted = extract_text_from_pdf(pdf_bytes)
            pdf_text = pdf_extracted['text']
        else:
            logger.info("No PDF file provided, using mock data...")
            # Use mock PDF data for demo
            pdf_extracted = extract_text_from_pdf(b'')
            pdf_text = pdf_extracted['text']
        logger.info(f"✓ PDF text extracted. Length: {len(pdf_text)} characters, Source: {pdf_extracted.get('source', 'unknown')}")
        
        # Step 3: AI semantic mapping
        logger.info("Step 3: Running AI semantic mapping...")
        ai_reasoning = ai_semantic_mapper(hl7_parsed, pdf_text)
        missing_codes_count = len(ai_reasoning.get('missing_codes', []))
        logger.info(f"✓ AI mapping complete. Missing codes identified: {missing_codes_count}")
        
        # Step 4: Create FHIR bundle
        logger.info("Step 4: Creating FHIR bundle...")
        fhir_bundle = create_fhir_bundle(hl7_parsed, ai_reasoning)
        bundle_entries = len(fhir_bundle.get('entry', []))
        logger.info(f"✓ FHIR bundle created. Total resources: {bundle_entries}")
        
        # Step 5: Calculate overall confidence
        confidence_score = ai_reasoning.get('overall_confidence', 0.94)
        logger.info(f"Step 5: Overall confidence score: {confidence_score:.2%}")
        
        logger.info("✓ Processing completed successfully!")
        logger.info("=" * 80)
        
        return ProcessResponse(
            hl7_parsed=hl7_parsed,
            pdf_extracted={'text': pdf_text, 'source': pdf_extracted.get('source', 'mock')},
            ai_reasoning=ai_reasoning,
            fhir_bundle=fhir_bundle,
            confidence_score=confidence_score,
            status="success"
        )
        
    except Exception as e:
        logger.error("=" * 80)
        logger.error(f"ERROR in process_clinical_data: {str(e)}")
        logger.error(f"Error type: {type(e).__name__}")
        logger.error("Full traceback:")
        logger.error(traceback.format_exc())
        logger.error("=" * 80)
        raise HTTPException(status_code=500, detail=f"{type(e).__name__}: {str(e)}")

@app.post("/api/approve-deploy")
def approve_and_deploy():
    """Mock endpoint for approval workflow"""
    return {
        "status": "deployed",
        "message": "Interface successfully deployed to Qvera Environment",
        "deployment_id": "AX-2024-001",
        "timestamp": "2024-01-15T12:00:00Z"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
