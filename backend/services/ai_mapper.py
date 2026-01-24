import os
import json
import logging
from typing import Dict, List
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()
logger = logging.getLogger(__name__)

# Initialize OpenAI client
api_key = os.getenv('OPENAI_API_KEY', '')
client = None
if api_key and api_key != 'YOUR_OPENAI_API_KEY':
    client = OpenAI(api_key=api_key)


def ai_semantic_mapper(hl7_data: Dict, pdf_text: str) -> Dict:
    """
    Use GPT-4 to intelligently map clinical data to FHIR and identify gaps
    """
    
    # For MVP demo without API key
    if not client:
        logger.info("⚠️  OpenAI API key not configured - using mock AI reasoning")
        return mock_ai_reasoning(hl7_data, pdf_text)
    
    logger.info("🤖 Using OpenAI GPT-4o-mini for semantic mapping...")
    
    system_prompt = """You are a clinical data integration AI specializing in HL7 to FHIR mapping.
    
Your tasks:
1. Analyze HL7 message and clinical PDF notes
2. Identify missing ICD-10 codes in HL7 that appear in PDF
3. Extract structured clinical data (diagnoses, procedures, medications, vital signs)
4. Map all data to FHIR R4 resources
5. Provide reasoning for each mapping decision
6. Assign confidence scores (0-1) for each extracted element

Return JSON with this structure:
{
  "missing_codes": [{"code": "I21.09", "description": "STEMI", "source": "pdf", "confidence": 0.95}],
  "enriched_data": {
    "diagnoses": [...],
    "vital_signs": [...],
    "medications": [...]
  },
  "fhir_mapping_reasoning": {
    "field_name": "why this maps to FHIR resource X"
  },
  "overall_confidence": 0.94
}
"""
    
    user_prompt = f"""
HL7 Data:
{json.dumps(hl7_data, indent=2)}

Clinical PDF Text:
{pdf_text}

Please analyze and map to FHIR format.
"""
    
    try:
        logger.info("   Sending request to GPT-4o-mini...")
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ],
            temperature=0.3,
            response_format={"type": "json_object"}
        )
        
        result = json.loads(response.choices[0].message.content)
        
        # Log what GPT-4 found
        missing_codes = result.get('missing_codes', [])
        logger.info(f"   ✅ GPT-4 analysis complete!")
        logger.info(f"   Found {len(missing_codes)} missing codes")
        for code in missing_codes[:3]:  # Show first 3
            logger.info(f"      - {code.get('code')}: {code.get('description')} (confidence: {code.get('confidence', 'N/A')})")
        
        return result
        
    except Exception as e:
        logger.error(f"❌ OpenAI API error: {e}")
        logger.info("   Falling back to mock AI reasoning")
        return mock_ai_reasoning(hl7_data, pdf_text)


def mock_ai_reasoning(hl7_data: Dict, pdf_text: str) -> Dict:
    """Mock AI reasoning for demo purposes"""
    return {
        "missing_codes": [
            {
                "code": "I21.09",
                "description": "ST elevation myocardial infarction (STEMI)",
                "source": "pdf_clinical_note",
                "confidence": 0.96,
                "reasoning": "Found in PDF assessment: 'Acute ST-Elevation Myocardial Infarction (STEMI) - ICD-10: I21.09' but missing from HL7 DG1 segments"
            },
            {
                "code": "I24.9",
                "description": "Acute ischemic heart disease",
                "source": "pdf_clinical_note",
                "confidence": 0.92,
                "reasoning": "Documented in PDF plan as 'Acute coronary syndrome - ICD-10: I24.9', not present in HL7"
            }
        ],
        "enriched_data": {
            "vital_signs": [
                {"name": "Blood Pressure", "value": "160/95 mmHg", "source": "pdf"},
                {"name": "Heart Rate", "value": "110 bpm", "source": "pdf"},
                {"name": "Respiratory Rate", "value": "22/min", "source": "pdf"},
                {"name": "Oxygen Saturation", "value": "94%", "source": "pdf"}
            ],
            "lab_results": [
                {"name": "Troponin I", "value": "2.5 ng/mL", "flag": "HIGH", "source": "pdf"},
                {"name": "CK-MB", "value": "45 U/L", "flag": "HIGH", "source": "pdf"}
            ],
            "procedures_planned": [
                {"name": "Emergent cardiac catheterization", "urgency": "STAT", "source": "pdf"}
            ],
            "medications": [
                {"name": "Aspirin", "dose": "325 mg", "route": "PO", "source": "pdf"},
                {"name": "Heparin", "dose": "continuous infusion", "route": "IV", "source": "pdf"}
            ]
        },
        "fhir_mapping_reasoning": {
            "Patient_Resource": "Mapped PID segment to FHIR Patient resource using standard HL7 to FHIR conversion. Name from PID.5, MRN from PID.3, DOB from PID.7",
            "Condition_Resources": "Created Condition resources for each DG1 segment + missing codes from PDF. Used ICD-10 coding system. Added clinicalStatus = 'active'",
            "Observation_Resources": "Converted vital signs and lab results from PDF to FHIR Observation resources. Used LOINC codes where applicable",
            "Encounter_Resource": "Mapped PV1 segment to FHIR Encounter. Class = 'IMP' (inpatient), status = 'in-progress'",
            "MedicationRequest_Resources": "Extracted medication orders from PDF clinical plan, created FHIR MedicationRequest resources with appropriate dosage and route"
        },
        "data_quality_issues": [
            {
                "severity": "warning",
                "field": "PID.11 (address)",
                "issue": "Address present but zip code format should be validated"
            },
            {
                "severity": "critical",
                "field": "DG1 segments",
                "issue": "Only 1 diagnosis code in HL7, but PDF indicates 3 active diagnoses. Potential revenue loss and incomplete clinical picture."
            }
        ],
        "overall_confidence": 0.94,
        "processing_timestamp": "2024-01-15T12:00:00Z"
    }
