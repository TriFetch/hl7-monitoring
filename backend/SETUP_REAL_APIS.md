# 🚀 Activate Real APIs - MVP Setup Guide

## Current Status
- ✅ HL7 parsing (real)
- ✅ FHIR bundle creation (real)
- ❌ AI semantic mapping (mock)
- ❌ PDF OCR (mock)

## Steps to See It Working For Real

### **Step 1: Install Missing Dependencies** (2 min)

```bash
cd backend
source venv/bin/activate
pip install --upgrade openai==1.52.0 PyPDF2==3.0.1
```

If SSL issues, try:
```bash
pip install --trusted-host pypi.org --trusted-host files.pythonhosted.org openai==1.52.0 PyPDF2==3.0.1
```

### **Step 2: Set Up OpenAI API Key** (1 min)

Create `backend/.env` file:
```bash
OPENAI_API_KEY=sk-your-actual-key-here
```

Get key from: https://platform.openai.com/api-keys

**Cost estimate**: ~$0.01 per request with GPT-4 Turbo

### **Step 3: Test With Real PDF** (2 min)

Create a test PDF with this content:
```
CLINICAL NOTE
Patient: John Doe
MRN: MRN123456

ASSESSMENT:
1. Acute myocardial infarction - I21.09
2. Diabetes mellitus type 2 - E11.9
3. Chronic kidney disease - N18.3

PLAN: Cardiac catheterization
```

Save as: `backend/test_files/sample_clinical_note.pdf`

### **Step 4: Restart Backend** (1 min)

```bash
# Stop current server (Ctrl+C in terminal)
cd backend
source venv/bin/activate
python main.py
```

Watch logs for:
- ✓ "Using OpenAI GPT-4..." (instead of mock)
- ✓ "PyPDF2 extraction successful..." (if you upload PDF)

### **Step 5: Test the Flow**

1. Open frontend: http://localhost:3000 (or wherever it's running)
2. Paste HL7 message (use sample)
3. Upload your test PDF
4. Click "Run AI Analysis"
5. Watch for **real GPT-4 responses** in "AI Reasoning" tab

**What to look for:**
- Missing codes will be **different** each time (GPT-4 analyzing)
- Confidence scores will **vary** based on actual clinical context
- AI reasoning will mention **specific** text from your PDF

---

## Quick Validation Tests

### Test 1: AI is Working
```bash
# Check logs for:
"Using OpenAI GPT-4 for semantic mapping..."
# NOT:
"Using mock AI responses"
```

### Test 2: PDF Extraction is Working
```bash
# Upload a PDF and check logs for:
"✓ PDF text extracted successfully: XXX characters"
"source: pypdf2"
# NOT:
"source: mock_data"
```

### Test 3: Real Missing Code Detection

Create a PDF that says:
```
Patient has acute appendicitis (K35.80)
```

But HL7 message only has:
```
DG1|1||K21.9^GERD^ICD10
```

**Expected result**: GPT-4 should find `K35.80` as a missing code

---

## Nanonets OCR (Optional - For Scanned PDFs)

Only needed if you have **scanned/handwritten** PDFs.

1. Sign up: https://nanonets.com/
2. Create an OCR model
3. Add to `.env`:
```bash
NANONETS_API_KEY=your-key
NANONETS_MODEL_ID=your-model-id
```

System will automatically use Nanonets if PyPDF2 fails.

---

## What's Next (Production Roadmap)

### Phase 1: Core Intelligence (✅ You're Here)
- ✅ Real HL7 parsing
- ✅ Real FHIR generation
- 🔄 Real AI mapping (after Step 2 above)
- 🔄 Real PDF extraction (after Step 3 above)

### Phase 2: Demo Refinement
- [ ] Add "messy" HL7 test cases (Z-segments, typos)
- [ ] Show before/after comparison in UI
- [ ] Add confidence threshold filtering
- [ ] Export FHIR bundle as downloadable JSON

### Phase 3: Production Features
- [ ] Batch processing (multiple messages)
- [ ] Custom hospital-specific rules
- [ ] FHIR validation against US Core profiles
- [ ] Audit trail logging
- [ ] PHI de-identification mode

---

## Troubleshooting

**"OpenAI API error: 401"**
→ Check your API key in `.env`

**"Still seeing mock data"**
→ Restart backend after adding `.env`

**"PDF extraction failed"**
→ Check PDF is valid and not corrupted
→ Try a simpler text-based PDF first

**"Confidence scores are too low"**
→ Improve PDF quality (clearer text)
→ Add more context in clinical notes
→ Adjust GPT-4 temperature in `ai_mapper.py`

---

## Cost Estimates

**Per Request:**
- GPT-4 Turbo: ~$0.01 (for typical HL7 + PDF combo)
- Nanonets OCR: ~$0.02 (if used)

**Demo Budget:** $5 will give you ~250 test runs
