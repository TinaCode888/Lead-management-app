import React, { useState } from 'react';
import axios from 'axios';
import Layout from './Layout';

const LeadImportExport = () => {
  const [file, setFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState('');

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleImport = async () => {
    if (!file) return alert('Please select a file first');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(`${process.env.REACT_APP_BACKEND_URL}/api/leads/import`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`,
        },
      });

      setUploadStatus('Import successful!');
    } catch (error) {
      setUploadStatus('Import failed.');
      console.error(error);
    }
  };

  const handleExport = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/leads/export`, {
        responseType: 'blob',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'leads.xlsx');
      document.body.appendChild(link);
      link.click();
    } catch (error) {
      alert('Export failed');
      console.error(error);
    }
  };

  return (
    <div>
      <Layout>
        <div className="container mt-4 min-vh-100" style={{ marginLeft: '10px', paddingTop: '50px' }}>
          <h2 className="text-xl font-bold mb-4">Import / Export Leads</h2>

          <input type="file" className="mb-4" accept=".xlsx, .xls" onChange={handleFileChange} />
          <br />
          <button className="bg-blue-500 px-4 py-2 m-2 btn btn-primary" onClick={handleImport}>
            Import Leads
          </button>

          <button className="bg-green-600 px-4 py-2 m-2 btn btn-primary" onClick={handleExport}>
            Export Leads
          </button>

          {uploadStatus && <p className="mt-2 text-sm text-gray-600">{uploadStatus}</p>}
        </div>
      </Layout>
    </div>
  );
};

export default LeadImportExport;
