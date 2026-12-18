import React, { useState } from 'react';
import axios from 'axios';

export const VirtualTryOnPage = ({ onBack, Button, preselectedProduct = null }) => {
  const [personImage, setPersonImage] = useState(null);
  const [clothImage, setClothImage] = useState(null);
  const [personPreview, setPersonPreview] = useState(null);
  const [clothPreview, setClothPreview] = useState(
    preselectedProduct ? (preselectedProduct.imageUrl || preselectedProduct.other_info?.imageUrl) : null
  );
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // Load preselected product image as cloth from VITON test dataset
  React.useEffect(() => {
    console.log('=== useEffect triggered ===');
    
    if (!preselectedProduct) {
      console.log('No preselected product - skipping cloth load');
      return;
    }
    
    console.log('Preselected product:', preselectedProduct);
    console.log('Product ID:', preselectedProduct.id, 'Type:', typeof preselectedProduct.id);
    console.log('Product name:', preselectedProduct.name);
    
    // For Libas kurti (ID 25), always use the hardcoded VITON test cloth
    if (preselectedProduct.id === '25' || preselectedProduct.id === 25 || preselectedProduct.name?.includes('Libas')) {
      console.log('✅ Libas kurti detected - loading cloth from test dataset');
      
      const clothId = '11028_00';
      const testClothUrl = `http://localhost:8000/api/viton/test-cloth/${clothId}`;
      
      console.log('Cloth URL:', testClothUrl);
      
      // Set preview immediately so user sees something
      setClothPreview(testClothUrl);
      console.log('Cloth preview set to:', testClothUrl);
      
      // Now fetch the actual file
      console.log('Starting fetch...');
      fetch(testClothUrl, { mode: 'cors' })
        .then(res => {
          console.log('Fetch response received:', res.status, res.statusText);
          if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
          return res.blob();
        })
        .then(blob => {
          console.log('Blob received:', blob.size, 'bytes, type:', blob.type);
          const file = new File([blob], `${clothId}.jpg`, { type: 'image/jpeg' });
          setClothImage(file);
          console.log('✅ Cloth image File object created and set');
        })
        .catch(err => {
          console.error('❌ Fetch failed with error:', err);
          console.error('Error details:', err.message, err.stack);
          setError(`Failed to load cloth image: ${err.message}. Make sure backend is running on http://127.0.0.1:8000`);
        });
    } else {
      console.warn('❌ Not Libas kurti - Virtual Try-On not available');
      console.log('Received ID:', preselectedProduct.id, 'Expected: 25 or "25"');
      setError('Virtual Try-On is only available for the Libas Women Purple Printed Kurti.');
    }
  }, [preselectedProduct]);

  const handlePersonImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPersonImage(file);
      setPersonPreview(URL.createObjectURL(file));
      setError(null);
    }
  };

  const handleClothImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setClothImage(file);
      setClothPreview(URL.createObjectURL(file));
      setError(null);
    }
  };

  const handleTryOn = async () => {
    if (!personImage || !clothImage) {
      setError('Please upload both person and cloth images');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      // If we have a preselected product, use the test image ID directly
      if (preselectedProduct) {
        console.log('Using direct VITON test mode with cloth ID: 11028_00');
        
        // Upload person image to get its test ID or use direct API
        const formData = new FormData();
        formData.append('person_image', personImage);
        formData.append('cloth_image', clothImage);

        const response = await axios.post('http://localhost:8000/api/viton/upload-try-on', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          },
          timeout: 120000 // 2 minutes
        });

        if (response.data.success) {
          const resultUrl = `http://localhost:8000${response.data.result_url}`;
          setResult(resultUrl);
          if (response.data.cached) {
            console.log('✅ Used pre-generated result (instant)');
          }
        } else {
          setError('Try-on failed. Please try again.');
        }
      } else {
        // Regular upload mode
        const formData = new FormData();
        formData.append('person_image', personImage);
        formData.append('cloth_image', clothImage);

        const response = await axios.post('http://localhost:8000/api/viton/upload-try-on', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          },
          timeout: 120000 // 2 minutes
        });

        if (response.data.success) {
          const resultUrl = `http://localhost:8000${response.data.result_url}`;
          setResult(resultUrl);
          if (response.data.cached) {
            console.log('✅ Used pre-generated result (instant)');
          }
        } else {
          setError('Try-on failed. Please try again.');
        }
      }
    } catch (err) {
      console.error('Try-on error:', err);
      if (err.code === 'ECONNABORTED') {
        setError('Processing timeout - the AI model is taking too long (>2 min). Please try with a different person image from the test dataset.');
      } else {
        const errorMsg = err.response?.data?.detail || 'Failed to process images.';
        setError(`${errorMsg}\n\nPlease ensure you upload images from the VITON-HD test dataset.\nFor person: 00891_00.jpg, 03615_00.jpg, 07445_00.jpg, etc.\nFor cloth: The Libas kurti (11028_00) is already selected.`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      padding: '40px 20px', 
      maxWidth: '1400px', 
      margin: '0 auto', 
      backgroundColor: '#000', 
      color: '#fff', 
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center' 
    }}>
      <div style={{ width: '100%', maxWidth: '1400px' }}>
        <Button onClick={onBack} style={{ marginBottom: '20px', backgroundColor: '#333', border: 'none' }}>
          ← Back to Home
        </Button>

        <h1 style={{ marginBottom: '20px', textAlign: 'center' }}>Upload & Try-On</h1>
        {preselectedProduct && (
          <p style={{ textAlign: 'center', color: '#a855f7', marginBottom: '20px', fontSize: '14px' }}>
            ✨ Selected: {preselectedProduct.name}
          </p>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '30px', width: '100%', maxWidth: '1400px' }}>
        <div style={{ background: '#1a1a1a', padding: '20px', borderRadius: '12px', border: '1px solid #333' }}>
          <h3 style={{ marginBottom: '15px', color: '#64b5f6' }}>👤 Person Image</h3>
          <input
            type="file"
            accept="image/*"
            onChange={handlePersonImageChange}
            style={{
              marginBottom: '15px',
              padding: '15px',
              border: '2px dashed #444',
              borderRadius: '8px',
              width: '100%',
              cursor: 'pointer',
              backgroundColor: '#0a0a0a',
              color: '#fff'
            }}
          />
          {personPreview && (
            <div style={{ 
              border: '2px solid #444', 
              borderRadius: '8px', 
              padding: '10px',
              backgroundColor: '#0a0a0a'
            }}>
              <img 
                src={personPreview} 
                alt="Person preview" 
                style={{ 
                  width: '100%', 
                  height: 'auto',
                  borderRadius: '4px'
                }} 
              />
            </div>
          )}
        </div>

        <div style={{ background: '#1a1a1a', padding: '20px', borderRadius: '12px', border: '1px solid #333' }}>
          <h3 style={{ marginBottom: '15px', color: '#64b5f6' }}>
            👕 Cloth Image {preselectedProduct && <span style={{ color: '#a855f7', fontSize: '12px' }}>(Pre-loaded)</span>}
          </h3>
          {clothImage && preselectedProduct ? (
            <div style={{ 
              marginBottom: '15px',
              padding: '15px',
              border: '2px solid #a855f7',
              borderRadius: '8px',
              backgroundColor: '#1a0a2e',
              color: '#a855f7',
              textAlign: 'center'
            }}>
              ✓ {preselectedProduct.name} cloth loaded
            </div>
          ) : (
            <input
              type="file"
              accept="image/*"
              onChange={handleClothImageChange}
              style={{
                marginBottom: '15px',
                padding: '15px',
                border: '2px dashed #444',
                borderRadius: '8px',
                width: '100%',
                cursor: 'pointer',
                backgroundColor: '#0a0a0a',
                color: '#fff'
              }}
            />
          )}
          {clothPreview && (
            <div style={{ 
              border: '2px solid #444', 
              borderRadius: '8px', 
              padding: '10px',
              backgroundColor: '#0a0a0a'
            }}>
              <img 
                src={clothPreview} 
                alt="Cloth preview" 
                style={{ 
                  width: '100%', 
                  height: 'auto',
                  borderRadius: '4px'
                }} 
              />
            </div>
          )}
        </div>
      </div>

      <div style={{ textAlign: 'center', marginBottom: '30px', width: '100%', maxWidth: '1400px' }}>
        <Button
          onClick={handleTryOn}
          disabled={!personImage || !clothImage || loading}
          style={{
            background: loading ? 'linear-gradient(to right, #9ca3af, #6b7280)' : 'linear-gradient(to right, #a855f7, #ec4899)',
            cursor: loading ? 'not-allowed' : 'pointer',
            padding: '16px 50px',
            fontSize: '18px',
            border: 'none',
            borderRadius: '8px',
            opacity: (!personImage || !clothImage || loading) ? 0.6 : 1,
            color: '#fff',
            fontWeight: '600',
            boxShadow: loading ? 'none' : '0 4px 14px 0 rgba(168, 85, 247, 0.4)'
          }}
        >
          {loading ? '⏳ Processing...' : '✨ Try On'}
        </Button>
      </div>

      {error && (
        <div style={{
          backgroundColor: '#2d1b1b',
          border: '1px solid #f44336',
          borderRadius: '8px',
          padding: '20px',
          marginBottom: '20px',
          color: '#ff6b6b',
          width: '100%',
          maxWidth: '1400px'
        }}>
          {error}
        </div>
      )}

      {result && (
        <div style={{ width: '100%', maxWidth: '1400px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <h3 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px', textAlign: 'center' }}>
            🎉 Result
          </h3>
          <div style={{
            border: '2px solid #4caf50',
            borderRadius: '12px',
            padding: '20px',
            backgroundColor: '#1a1a1a',
            textAlign: 'center',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}>
            <img 
              src={result} 
              alt="Try-on result" 
              style={{ 
                maxWidth: '600px',
                width: '100%',
                height: 'auto',
                borderRadius: '8px',
                display: 'block',
                margin: '0 auto'
              }} 
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default VirtualTryOnPage;
