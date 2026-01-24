from fhir.resources.patient import Patient
from fhir.resources.condition import Condition
from fhir.resources.observation import Observation
from fhir.resources.encounter import Encounter
from fhir.resources.bundle import Bundle, BundleEntry
from fhir.resources.codeableconcept import CodeableConcept
from fhir.resources.coding import Coding
from fhir.resources.humanname import HumanName
from fhir.resources.identifier import Identifier
from fhir.resources.reference import Reference
from typing import Dict, List, Optional
import uuid
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

def create_fhir_bundle(hl7_data: Dict, ai_enrichment: Dict) -> Dict:
    """Convert HL7 + AI-enriched data to FHIR Bundle"""
    
    logger.info("Creating FHIR bundle...")
    entries = []
    
    try:
        patient_id = str(uuid.uuid4())
        encounter_id = str(uuid.uuid4())
        patient_reference = f"urn:uuid:{patient_id}"
        encounter_reference = f"urn:uuid:{encounter_id}"

        # 1. Create Patient resource
        logger.info("Creating Patient resource...")
        patient = create_patient_resource(hl7_data['patient'], patient_id)
        entries.append(BundleEntry(
            fullUrl=patient_reference,
            resource=patient
        ))
        
        # 2. Create Encounter resource
        logger.info("Creating Encounter resource...")
        encounter = create_encounter_resource(
            hl7_data['encounter'],
            patient_reference=patient_reference,
            encounter_id=encounter_id
        )
        entries.append(BundleEntry(
            fullUrl=encounter_reference,
            resource=encounter
        ))
        
        # 3. Create Condition resources (from HL7 + missing codes)
        logger.info(f"Creating {len(hl7_data['diagnoses'])} Condition resources from HL7...")
        for diagnosis in hl7_data['diagnoses']:
            condition = create_condition_resource(
                diagnosis,
                patient_reference=patient_reference,
                source="hl7"
            )
            entries.append(BundleEntry(
                fullUrl=f"urn:uuid:{str(uuid.uuid4())}",
                resource=condition
            ))
        
        # Add missing diagnoses from AI
        missing_codes_count = len(ai_enrichment.get('missing_codes', []))
        logger.info(f"Creating {missing_codes_count} AI-enriched Condition resources...")
        for missing_code in ai_enrichment.get('missing_codes', []):
            condition = create_condition_resource({
                'code': missing_code['code'],
                'description': missing_code['description']
            },
                patient_reference=patient_reference,
                source="ai_enriched",
                confidence=missing_code.get('confidence', 0.0)
            )
            entries.append(BundleEntry(
                fullUrl=f"urn:uuid:{str(uuid.uuid4())}",
                resource=condition
            ))
        
        # 4. Create Observation resources (vital signs, labs)
        vital_signs_count = len(ai_enrichment.get('enriched_data', {}).get('vital_signs', []))
        logger.info(f"Creating {vital_signs_count} Vital Signs Observation resources...")
        for vital in ai_enrichment.get('enriched_data', {}).get('vital_signs', []):
            obs = create_observation_resource(
                vital,
                category="vital-signs",
                patient_reference=patient_reference
            )
            entries.append(BundleEntry(
                fullUrl=f"urn:uuid:{str(uuid.uuid4())}",
                resource=obs
            ))
        
        lab_results_count = len(ai_enrichment.get('enriched_data', {}).get('lab_results', []))
        logger.info(f"Creating {lab_results_count} Lab Results Observation resources...")
        for lab in ai_enrichment.get('enriched_data', {}).get('lab_results', []):
            obs = create_observation_resource(
                lab,
                category="laboratory",
                patient_reference=patient_reference
            )
            entries.append(BundleEntry(
                fullUrl=f"urn:uuid:{str(uuid.uuid4())}",
                resource=obs
            ))
    except Exception as e:
        logger.error(f"Error creating FHIR resources: {e}")
        raise
    
    # Create FHIR Bundle
    logger.info(f"Creating FHIR Bundle with {len(entries)} entries...")
    try:
        bundle = Bundle(
            type="collection",
            entry=entries
        )
        bundle_dict = bundle.dict()
        logger.info(f"FHIR Bundle created successfully with {len(bundle_dict.get('entry', []))} resources")
        return bundle_dict
    except Exception as e:
        logger.error(f"Error creating FHIR bundle: {str(e)}")
        raise


def create_patient_resource(patient_data: Dict, patient_id: str) -> Patient:
    """Create FHIR Patient resource from HL7 PID segment"""
    logger.info("Creating Patient resource...")
    name_value = patient_data.get('name') or "Unknown Unknown"
    name_parts = name_value.split()
    
    # Map HL7 gender to FHIR gender (male, female, other, unknown)
    gender_map = {'M': 'male', 'F': 'female', 'O': 'other', 'U': 'unknown'}
    raw_gender = patient_data.get('gender', 'U')
    fhir_gender = gender_map.get(raw_gender, 'unknown')
    
    try:
        patient = Patient(
            id=patient_id,
            identifier=[
                Identifier(
                    system="http://hospital.example.org/mrn",
                    value=patient_data.get('mrn', 'UNKNOWN')
                )
            ],
            name=[
                HumanName(
                    family=name_parts[-1] if len(name_parts) > 1 else "Unknown",
                    given=name_parts[:-1] if len(name_parts) > 1 else ["Unknown"]
                )
            ],
            gender=fhir_gender,
            birthDate=format_hl7_date(patient_data.get('dob'))
        )
        logger.info(f"✓ Patient resource created: {patient_data.get('name', 'Unknown')}")
        return patient
    except Exception as e:
        logger.error(f"Error creating Patient resource: {e}")
        raise


def create_condition_resource(
    diagnosis: Dict,
    patient_reference: str,
    source: str = "hl7",
    confidence: float = 1.0
) -> Condition:
    """Create FHIR Condition resource"""
    try:
        condition = Condition(
            clinicalStatus=CodeableConcept(
                coding=[Coding(
                    system="http://terminology.hl7.org/CodeSystem/condition-clinical",
                    code="active"
                )]
            ),
            code=CodeableConcept(
                coding=[Coding(
                    system="http://hl7.org/fhir/sid/icd-10",
                    code=diagnosis.get('code', 'Unknown'),
                    display=diagnosis.get('description', 'Unknown condition')
                )]
            ),
            subject=Reference(reference=patient_reference),
            meta={
                "tag": [
                    {
                        "system": "http://axiom-sentinel.com/data-source",
                        "code": source,
                        "display": f"Data source: {source}"
                    },
                    {
                        "system": "http://axiom-sentinel.com/confidence",
                        "code": str(confidence),
                        "display": f"AI Confidence: {confidence:.0%}"
                    }
                ]
            }
        )
        logger.debug(f"✓ Condition created: {diagnosis.get('code', 'Unknown')} ({source})")
        return condition
    except Exception as e:
        logger.error(f"Error creating Condition resource: {e}")
        raise


def create_observation_resource(obs_data: Dict, category: str, patient_reference: str) -> Observation:
    """Create FHIR Observation resource"""
    try:
        observation = Observation(
            status="final",
            category=[CodeableConcept(
                coding=[Coding(
                    system="http://terminology.hl7.org/CodeSystem/observation-category",
                    code=category
                )]
            )],
            code=CodeableConcept(
                text=obs_data.get('name', 'Unknown')
            ),
            valueString=obs_data.get('value', 'Unknown'),
            subject=Reference(reference=patient_reference),
            meta={
                "tag": [{
                    "system": "http://axiom-sentinel.com/data-source",
                    "code": obs_data.get('source', 'unknown'),
                    "display": f"Source: {obs_data.get('source', 'unknown')}"
                }]
            }
        )
        logger.debug(f"✓ Observation created: {obs_data.get('name', 'Unknown')}")
        return observation
    except Exception as e:
        logger.error(f"Error creating Observation resource: {e}")
        raise


def create_encounter_resource(
    encounter_data: Dict,
    patient_reference: str,
    encounter_id: str
) -> Encounter:
    """Create FHIR Encounter resource"""
    logger.info("Creating Encounter resource...")
    try:
        encounter_fields = {
            "id": encounter_id,
            "status": "in-progress",
            "class_fhir": [CodeableConcept(
                coding=[Coding(
                    system="http://terminology.hl7.org/CodeSystem/v3-ActCode",
                    code="IMP",
                    display="inpatient encounter"
                )]
            )],
            "subject": Reference(reference=patient_reference)
        }

        admit_start = format_hl7_datetime(encounter_data.get("admit_datetime"))
        if admit_start:
            encounter_fields["actualPeriod"] = {"start": admit_start}

        location_display = encounter_data.get("location")
        if location_display:
            encounter_fields["location"] = [{
                "location": {
                    "display": location_display
                }
            }]

        attending_physician = encounter_data.get("attending_physician")
        if attending_physician:
            encounter_fields["participant"] = [{
                "individual": {
                    "display": attending_physician
                }
            }]

        encounter = Encounter(**encounter_fields)
        logger.info("✓ Encounter resource created")
        return encounter
    except Exception as e:
        logger.error(f"Error creating Encounter resource: {e}")
        logger.error(f"Encounter data: {encounter_data}")
        raise


def format_hl7_date(hl7_date: Optional[str]) -> Optional[str]:
    """Convert HL7 date format (YYYYMMDD) to FHIR date (YYYY-MM-DD)"""
    if not hl7_date or len(hl7_date) < 8:
        return None
    try:
        return f"{hl7_date[:4]}-{hl7_date[4:6]}-{hl7_date[6:8]}"
    except:
        return None


def format_hl7_datetime(hl7_datetime: Optional[str]) -> Optional[str]:
    """Convert HL7 datetime (YYYYMMDDHHMMSS[.S[S[S[S]]]]) to ISO 8601."""
    if not hl7_datetime or len(hl7_datetime) < 8:
        return None
    try:
        date_part = f"{hl7_datetime[:4]}-{hl7_datetime[4:6]}-{hl7_datetime[6:8]}"
        if len(hl7_datetime) >= 14:
            time_part = f"{hl7_datetime[8:10]}:{hl7_datetime[10:12]}:{hl7_datetime[12:14]}"
            return f"{date_part}T{time_part}"
        if len(hl7_datetime) >= 12:
            time_part = f"{hl7_datetime[8:10]}:{hl7_datetime[10:12]}:00"
            return f"{date_part}T{time_part}"
        return date_part
    except:
        return None
