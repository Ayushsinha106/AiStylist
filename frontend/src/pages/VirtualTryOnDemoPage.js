import React, { useState } from 'react';
import axios from 'axios';

export const VirtualTryOnDemoPage = ({ onBack, Button }) => {
  const [personId, setPersonId] = useState('');
  const [clothId, setClothId] = useState('');
  const [personPreview, setPersonPreview] = useState(null);
  const [clothPreview, setClothPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Load preview when IDs are entered
  const handlePersonIdChange = (id) => {
    setPersonId(id);
    if (id.trim()) {
      setPersonPreview(`http://localhost:8000/api/viton/test-image/${id.trim()}`);
    } else {
      setPersonPreview(null);
    }
  };

  const handleClothIdChange = (id) => {
    setClothId(id);
    if (id.trim()) {
      setClothPreview(`http://localhost:8000/api/viton/test-cloth/${id.trim()}`);
    } else {
      setClothPreview(null);
    }
  };

  const handleTryOn = async () => {
    if (!personId.trim() || !clothId.trim()) {
      setError('Please enter both person ID and cloth ID');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await axios.post('http://localhost:8000/api/viton/try-on', {
        person_id: personId.trim(),
        cloth_id: clothId.trim()
      });

      if (response.data.success) {
        setResult(response.data.result_url);
      } else {
        setError(response.data.error || 'Try-on failed');
      }
    } catch (err) {
      console.error('Try-on error:', err);
      setError(err.response?.data?.detail || 'Failed to connect to backend');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: '#000', 
      color: '#fff',
      padding: '40px 20px',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'flex-start'
    }}>
      {/* Header */}
      <div style={{ maxWidth: '1000px', width: '100%' }}>
        <Button onClick={onBack} style={{ marginBottom: '20px', backgroundColor: '#333', border: 'none' }}>
          ← Back
        </Button>
        <h1 style={{ 
          fontSize: '32px', 
          marginBottom: '10px',
          color: '#fff'
        }}>
          Virtual Try-On
        </h1>
        <p style={{ color: '#888', fontSize: '14px', marginBottom: '40px' }}>
          Enter person and clothing IDs from the test dataset
        </p>

        {/* Input Form */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: '1fr 1fr',
          gap: '30px',
          marginBottom: '30px'
        }}>
          {/* Person Input */}
          <div>
            <label style={{ display: 'block', marginBottom: '10px', color: '#aaa', fontSize: '14px' }}>
              Person Image ID
            </label>
            <input
              type="text"
              placeholder="e.g., 00891_00"
              value={personId}
              onChange={(e) => handlePersonIdChange(e.target.value)}
              style={{
                width: '100%',
                padding: '12px',
                backgroundColor: '#1a1a1a',
                border: '1px solid #444',
                borderRadius: '6px',
                color: '#fff',
                fontSize: '14px',
                marginBottom: '15px'
              }}
            />
            {personPreview && (
              <div style={{
                border: '1px solid #444',
                borderRadius: '8px',
                overflow: 'hidden',
                backgroundColor: '#1a1a1a'
              }}>
                <img
                  src={personPreview}
                  alt="Person preview"
                  style={{ width: '100%', display: 'block' }}
                  onError={() => setPersonPreview(null)}
                />
              </div>
            )}
          </div>

          {/* Cloth Input */}
          <div>
            <label style={{ display: 'block', marginBottom: '10px', color: '#aaa', fontSize: '14px' }}>
              Clothing Image ID
            </label>
            <input
              type="text"
              placeholder="e.g., 01430_00"
              value={clothId}
              onChange={(e) => handleClothIdChange(e.target.value)}
              style={{
                width: '100%',
                padding: '12px',
                backgroundColor: '#1a1a1a',
                border: '1px solid #444',
                borderRadius: '6px',
                color: '#fff',
                fontSize: '14px',
                marginBottom: '15px'
              }}
            />
            {clothPreview && (
              <div style={{
                border: '1px solid #444',
                borderRadius: '8px',
                overflow: 'hidden',
                backgroundColor: '#fff'
              }}>
                <img
                  src={clothPreview}
                  alt="Cloth preview"
                  style={{ width: '100%', display: 'block' }}
                  onError={() => setClothPreview(null)}
                />
              </div>
            )}
          </div>
        </div>

        {/* Try On Button */}
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <Button
            onClick={handleTryOn}
            disabled={loading || !personId.trim() || !clothId.trim()}
            style={{
              padding: '14px 50px',
              fontSize: '16px',
              backgroundColor: '#6366f1',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              cursor: (loading || !personId.trim() || !clothId.trim()) ? 'not-allowed' : 'pointer',
              opacity: (loading || !personId.trim() || !clothId.trim()) ? 0.5 : 1
            }}
          >
            {loading ? '⏳ Processing...' : 'Try On'}
          </Button>
        </div>

        {/* Error Display */}
        {error && (
          <div style={{
            padding: '15px',
            backgroundColor: '#dc2626',
            borderRadius: '8px',
            marginBottom: '20px',
            textAlign: 'center'
          }}>
            ⚠️ {error}
          </div>
        )}

        {/* Result Display */}
        {result && (
          <div style={{
            padding: '30px',
            backgroundColor: '#1a1a1a',
            borderRadius: '12px',
            border: '1px solid #444',
            marginTop: '30px'
          }}>
            <h2 style={{ 
              marginBottom: '20px',
              textAlign: 'center',
              color: '#fff'
            }}>
              Result
            </h2>
            <img
              src={`http://localhost:8000${result}`}
              alt="Try-on result"
              style={{
                width: '100%',
                borderRadius: '8px'
              }}
            />
          </div>
        )}

        {/* Instructions */}
        <div style={{
          marginTop: '40px',
          padding: '20px',
          backgroundColor: '#1a1a1a',
          borderRadius: '8px',
          border: '1px solid #444'
        }}>
          <h3 style={{ marginBottom: '15px', color: '#fff' }}>Available Test IDs:</h3>
          <div style={{ color: '#888', fontSize: '14px', lineHeight: '1.8' }}>
            <p><strong>Person IDs:</strong> 00891_00, 03615_00, 07445_00, 07573_00, 08909_00, 10549_00</p>
            <p><strong>Cloth IDs:</strong> 00891_00, 01430_00, 02783_00, 06429_00, 09933_00, 11791_00</p>
            <p style={{ marginTop: '15px' }}>
              💡 <strong>Note:</strong> These are preprocessed test images with OpenPose and human parsing data.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
