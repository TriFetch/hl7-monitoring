# Axiom Sentinel MVP

**AI-powered clinical intelligence layer for Qvera Interface Engine**

Axiom Sentinel demonstrates how AI can extract clinical insights from messy healthcare data (HL7 messages + PDF clinical notes), intelligently map them to FHIR format, and enable human-in-the-loop approval workflows.

## 🎯 Key Features

- **HL7 v2.5 Message Parsing**: Extracts patient, diagnosis, encounter, and observation data
- **PDF Clinical Note OCR**: Uses Nanonets API to extract text from clinical documents
- **AI-Powered Clinical Reasoning**: GPT-4 identifies missing diagnosis codes and enriches data
- **FHIR R4 Bundle Generation**: Converts HL7 + enriched data to standards-compliant FHIR
- **Missing Code Detection**: Identifies ICD-10 codes in PDF notes that are missing from HL7
- **Confidence Scoring**: AI assigns confidence scores to all extracted/mapped data
- **Human-in-the-Loop Approval**: Deployment requires 90%+ confidence threshold
- **Side-by-Side Comparison**: Visual UI shows raw vs. enriched data

## 🏗️ Project Structure

```
hl7-monitoring/
├── backend/                    # FastAPI backend
│   ├── main.py                # API endpoints
│   ├── services/
│   │   ├── hl7_parser.py     # HL7 v2.5 parsing
│   │   ├── ocr_service.py    # Nanonets OCR integration
│   │   ├── ai_mapper.py      # GPT-4 clinical reasoning
│   │   └── fhir_mapper.py    # FHIR R4 conversion
│   ├── models/
│   │   └── schemas.py        # Pydantic models
│   ├── mock_data/
│   │   └── sample_hl7.txt    # Sample HL7 message
│   └── requirements.txt
│
├── frontend/                  # React frontend
│   ├── src/
│   │   ├── App.jsx
│   │   ├── components/
│   │   │   ├── InputSection.jsx
│   │   │   ├── MappingView.jsx
│   │   │   ├── ConfidenceGauge.jsx
│   │   │   └── ApprovalConsole.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   └── styles/
│   │       └── index.css
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- **Python 3.10+**
- **Node.js 18+**
- **OpenAI API Key** (optional for demo - uses mock data by default)
- **Nanonets API Key** (optional for demo - uses mock data by default)

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# (Optional) Add your API keys
# Copy .env.example to .env and add your keys
# echo "OPENAI_API_KEY=your_key_here" > .env
# echo "NANONETS_API_KEY=your_key_here" >> .env

# Run backend server
python main.py
# Or use: uvicorn main:app --reload
```

Backend will be running at: **http://localhost:8000**

API Documentation: **http://localhost:8000/docs**

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# (Optional) Configure API URL
# Copy .env.example to .env if needed
# Default is http://localhost:8000

# Run development server
npm run dev
```

Frontend will be running at: **http://localhost:3000**

## 🎬 Demo Flow

1. **Load Sample Data**: The app auto-loads a sample HL7 v2.5 message on startup
2. **Upload PDF (Optional)**: Drop a clinical PDF note, or use the built-in mock data
3. **Run AI Analysis**: Click "Run AI Analysis" to process the data
4. **Review Results**:
   - **Side-by-Side Comparison**: See raw HL7 vs. AI-enriched FHIR data
   - **AI Reasoning**: Understand why the AI made each mapping decision
   - **FHIR Bundle**: View the complete FHIR R4 JSON output
5. **Check Confidence**: Review the AI confidence gauge (shows 94% for mock data)
6. **Approve & Deploy**: Deploy to Qvera if confidence ≥ 90%

## 🧠 How It Works

### Clinical Intelligence Pipeline

```
1. HL7 PARSING
   └─> Extract patient, diagnoses, encounters, observations

2. PDF OCR (Nanonets)
   └─> Extract clinical notes text from PDF documents

3. AI SEMANTIC MAPPING (GPT-4)
   ├─> Identify missing ICD-10 codes in HL7
   ├─> Extract vital signs, labs, medications from PDF
   ├─> Map all data to FHIR R4 resources
   └─> Generate confidence scores + reasoning

4. FHIR BUNDLE GENERATION
   ├─> Create Patient, Encounter, Condition resources
   ├─> Add Observation resources (vitals, labs)
   ├─> Tag data sources (HL7 vs AI-enriched)
   └─> Return standards-compliant FHIR R4 bundle

5. HUMAN APPROVAL
   └─> Deploy only if confidence ≥ 90%
```

### Example: Missing Code Detection

**HL7 Input** (DG1 segment):
```
DG1|1||I10^Essential hypertension^ICD10||20240115120000
```
*Only 1 diagnosis code*

**PDF Clinical Note Excerpt**:
```
ASSESSMENT & PLAN:
1. Acute ST-Elevation Myocardial Infarction (STEMI) - ICD-10: I21.09
2. Hypertension - ICD-10: I10
3. Acute coronary syndrome - ICD-10: I24.9
```
*3 diagnosis codes documented*

**AI Output**:
```json
{
  "missing_codes": [
    {
      "code": "I21.09",
      "description": "ST elevation myocardial infarction (STEMI)",
      "source": "pdf_clinical_note",
      "confidence": 0.96
    },
    {
      "code": "I24.9",
      "description": "Acute ischemic heart disease",
      "source": "pdf_clinical_note",
      "confidence": 0.92
    }
  ]
}
```

**Result**: AI identified **2 missing critical diagnosis codes** that would have resulted in revenue loss and incomplete patient records.

## 🔌 API Endpoints

### `GET /api/sample-hl7`
Returns sample HL7 v2.5 message for demo purposes.

### `POST /api/process`
Main processing endpoint.

**Request**:
- `hl7_message`: (form field) HL7 v2.5 message text
- `pdf_file`: (optional file) PDF clinical note

**Response**:
```json
{
  "hl7_parsed": { "patient": {...}, "diagnoses": [...] },
  "pdf_extracted": { "text": "...", "source": "mock_data" },
  "ai_reasoning": {
    "missing_codes": [...],
    "enriched_data": {...},
    "fhir_mapping_reasoning": {...},
    "overall_confidence": 0.94
  },
  "fhir_bundle": { "type": "transaction", "entry": [...] },
  "confidence_score": 0.94,
  "status": "success"
}
```

### `POST /api/approve-deploy`
Mock deployment endpoint.

**Response**:
```json
{
  "status": "deployed",
  "message": "Interface successfully deployed to Qvera Environment",
  "deployment_id": "AX-2024-001"
}
```

## 🎨 Tech Stack

### Backend
- **FastAPI**: Modern Python web framework
- **python-hl7**: HL7 v2.x message parsing
- **fhir.resources**: FHIR R4 resource validation
- **OpenAI GPT-4**: Clinical reasoning and semantic mapping
- **Nanonets API**: PDF OCR text extraction

### Frontend
- **React 18**: UI framework
- **Vite**: Build tool
- **TailwindCSS**: Utility-first styling
- **Recharts**: Confidence gauge visualization
- **react-dropzone**: PDF file upload
- **lucide-react**: Icon library
- **Axios**: HTTP client

## 🔒 Healthcare Compliance Notes

This MVP demonstrates technical capabilities. For production deployment:

- ✅ **HIPAA Compliance**: Add encryption, audit logs, access controls
- ✅ **PHI Protection**: Implement data anonymization for demo environments
- ✅ **Clinical Validation**: Medical professional review of AI mappings
- ✅ **FDA Regulations**: Clinical decision support software compliance
- ✅ **Audit Trail**: Track all data transformations and approvals
- ✅ **Error Handling**: Robust fallbacks and human escalation workflows

## 🚧 Production Roadmap

### Phase 1: Integration (Q1 2024)
- [ ] Direct Qvera Interface Engine connection
- [ ] Real-time HL7 message streaming
- [ ] Production database (PostgreSQL + audit logs)
- [ ] User authentication (OAuth2 + RBAC)

### Phase 2: Scale (Q2 2024)
- [ ] Batch processing for high-volume data
- [ ] Multi-tenant architecture
- [ ] Advanced analytics dashboard
- [ ] Real-time alerting for data quality issues

### Phase 3: Intelligence (Q3 2024)
- [ ] Fine-tuned medical LLM (clinical specialty models)
- [ ] Automated coding suggestions (ICD-10, CPT)
- [ ] Predictive quality scoring
- [ ] Integration with Epic, Cerner, Meditech

## 🧪 Running Tests

Currently, this is a demo MVP. For production:

```bash
# Backend tests
cd backend
pytest tests/

# Frontend tests
cd frontend
npm test
```

## 🤝 Contributing

This is a demo project for the Qvera partnership. For questions or feedback:

**Email**: [your-email]@trifetch.ai  
**Website**: trifetch.ai

## 📄 License

Proprietary - TriFetch Healthcare AI  
Built for Qvera Interface Engine partnership demo

---

## 💡 Why Axiom Sentinel?

**Problem**: Healthcare data is fragmented across HL7 messages, PDFs, faxes, and legacy systems. Critical clinical information gets lost, leading to:
- Incomplete patient records
- Revenue loss from missing diagnosis codes
- Manual data reconciliation (hours per patient)
- Poor interoperability between systems

**Solution**: Axiom Sentinel uses AI to:
- **Extract** clinical insights from unstructured data
- **Enrich** HL7 messages with missing codes/data
- **Map** everything to FHIR standard automatically
- **Validate** with human-in-the-loop approval (90%+ confidence)
- **Deploy** seamlessly to Qvera environments

**Result**: Healthcare organizations get **complete, accurate, FHIR-compliant data** in seconds instead of hours.

---

**Built by TriFetch Healthcare AI**  
*Palantir for Healthcare • Clinical Intelligence Automation*
