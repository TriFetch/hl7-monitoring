import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const api = {
  getSampleHL7: async () => {
    const response = await axios.get(`${API_BASE}/api/sample-hl7`);
    return response.data;
  },

  processData: async (hl7Message, pdfFile) => {
    const formData = new FormData();
    formData.append('hl7_message', hl7Message);
    if (pdfFile) {
      formData.append('pdf_file', pdfFile);
    }

    const response = await axios.post(`${API_BASE}/api/process`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  approveDeploy: async () => {
    const response = await axios.post(`${API_BASE}/api/approve-deploy`);
    return response.data;
  },
};
