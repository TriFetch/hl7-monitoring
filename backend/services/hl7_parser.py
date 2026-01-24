import hl7
from typing import Dict, List
import logging

logger = logging.getLogger(__name__)

def parse_hl7_message(hl7_text: str) -> Dict:
    """Parse HL7 v2.5 message and extract key clinical data"""
    try:
        logger.info("Parsing HL7 message...")
        
        # Normalize line separators - HL7 uses \r but text may have \n or \r\n
        # Replace any newline variants with \r (HL7 standard)
        hl7_text = hl7_text.replace('\r\n', '\r').replace('\n', '\r')
        
        logger.debug(f"HL7 message preview (first 200 chars): {hl7_text[:200]}")
        logger.debug(f"Line separator check - Contains \\r: {repr(hl7_text[:100])}")
        
        message = hl7.parse(hl7_text)
        logger.debug(f"HL7 message parsed, segments: {len(message)}")
        
        # Extract PID segment
        try:
            pid = message.segment('PID')
            logger.debug(f"PID segment found with {len(pid)} fields")
        except KeyError:
            logger.error("No PID segment found in HL7 message")
            logger.error(f"Available segments: {[str(seg[0]) for seg in message if len(seg) > 0]}")
            raise KeyError("No PID segment found. HL7 message may be malformed or have incorrect line separators.")
        
        # Extract patient name safely
        patient_name = None
        if len(pid) > 5 and pid[5]:
            try:
                logger.debug(f"PID[5] raw value: {repr(pid[5])}")
                # HL7 format: Family^Given^Middle
                name_parts = str(pid[5]).split('^')
                logger.debug(f"Name parts: {name_parts}")
                if len(name_parts) >= 2:
                    patient_name = f"{name_parts[1]} {name_parts[0]}"  # Given Family
                elif len(name_parts) == 1:
                    patient_name = name_parts[0]
                else:
                    patient_name = str(pid[5])
            except Exception as e:
                logger.warning(f"Error parsing patient name: {e}, using raw value")
                patient_name = str(pid[5])
        
        patient = {
            'mrn': str(pid[3][0]) if len(pid) > 3 and pid[3] else None,
            'name': patient_name,
            'dob': str(pid[7]) if len(pid) > 7 and pid[7] else None,
            'gender': str(pid[8]) if len(pid) > 8 and pid[8] else None,
            'address': str(pid[11]) if len(pid) > 11 and pid[11] else None,
        }
        logger.info(f"Patient extracted: {patient.get('name', 'Unknown')}")
        
        # Extract DG1 segments (diagnoses)
        diagnoses = []
        try:
            for segment in message.segments('DG1'):
                if len(segment) > 3 and segment[3]:
                    # Parse diagnosis code - format: Code^Description^System
                    diag_field = str(segment[3]).split('^')
                    diagnoses.append({
                        'code': diag_field[0] if len(diag_field) > 0 else None,
                        'description': diag_field[1] if len(diag_field) > 1 else None,
                        'system': 'ICD-10' if 'ICD10' in str(segment[3]) else 'Unknown'
                    })
        except KeyError:
            logger.warning("No DG1 segments found")
        
        logger.info(f"Extracted {len(diagnoses)} diagnoses")
        
        # Extract OBX segments (observations/notes)
        observations = []
        try:
            for segment in message.segments('OBX'):
                if len(segment) > 5:
                    observations.append({
                        'type': str(segment[2]) if len(segment) > 2 and segment[2] else None,
                        'name': str(segment[3]) if len(segment) > 3 and segment[3] else None,
                        'value': str(segment[5]) if len(segment) > 5 and segment[5] else None,
                        'source': 'hl7'
                    })
        except KeyError:
            logger.warning("No OBX segments found")
        
        logger.info(f"Extracted {len(observations)} observations")
        
        # Extract PV1 segment (encounter)
        try:
            pv1 = message.segment('PV1')
            encounter = {
                'location': str(pv1[3]) if len(pv1) > 3 and pv1[3] else None,
                'attending_physician': str(pv1[7]) if len(pv1) > 7 and pv1[7] else None,
                'admit_datetime': str(pv1[44]) if len(pv1) > 44 and pv1[44] else None,
            }
            logger.info("PV1 encounter data extracted")
        except KeyError:
            logger.warning("No PV1 segment found, using empty encounter data")
            encounter = {
                'location': None,
                'attending_physician': None,
                'admit_datetime': None,
            }
        
        # Build raw segments safely
        raw_segments = {}
        try:
            raw_segments['MSH'] = str(message.segment('MSH'))
        except:
            raw_segments['MSH'] = 'Not found'
        
        raw_segments['PID'] = str(pid)
        
        try:
            raw_segments['DG1'] = [str(d) for d in message.segments('DG1')]
        except:
            raw_segments['DG1'] = []
        
        try:
            raw_segments['OBX'] = [str(o) for o in message.segments('OBX')]
        except:
            raw_segments['OBX'] = []
        
        result = {
            'patient': patient,
            'diagnoses': diagnoses,
            'observations': observations,
            'encounter': encounter,
            'raw_segments': raw_segments
        }
        logger.info(f"HL7 parsing successful: {len(diagnoses)} diagnoses, {len(observations)} observations")
        return result
    except KeyError as e:
        logger.error(f"HL7 parsing error - Missing required segment: {str(e)}")
        raise ValueError(f"HL7 parsing error: {str(e)}")
    except Exception as e:
        logger.error(f"HL7 parsing error: {str(e)}")
        raise ValueError(f"HL7 parsing error: {str(e)}")
