// src/AudioPage.js
import React, { useState, useRef } from 'react';
import { jsPDF } from 'jspdf';
import {
  Button,
  Typography,
  Box,
  CircularProgress,
  Backdrop,
  Fade
} from '@mui/material';
import MicIcon from '@mui/icons-material/Mic';
import StopIcon from '@mui/icons-material/Stop';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import LocalPharmacyIcon from '@mui/icons-material/LocalPharmacy';

const AudioPage = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [isConverting, setIsConverting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [prescription, setPrescription] = useState(''); // raw for PDF
  const [displayPrescription, setDisplayPrescription] = useState(''); // prettified for UI

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  // Start recording audio
  const startRecording = async () => {
    setPrescription('');
    setDisplayPrescription('');
    setAudioBlob(null);
    setAudioUrl(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };
      mediaRecorderRef.current.onstop = () => {
        const audioBlobResult = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(audioBlobResult);
        setAudioUrl(URL.createObjectURL(audioBlobResult));
        stream.getTracks().forEach(track => track.stop());
      };
      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (error) {
      alert('Could not access microphone. Please check permissions.');
    }
  };

  // Stop recording audio
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  // Play recorded audio
  const handlePlay = () => {
    if (audioUrl) new Audio(audioUrl).play();
  };

  // Convert audio → generate prescription automatically
  const handleSubmit = async () => {
    if (!audioBlob) {
      alert('Please record audio first.');
      return;
    }

    setIsConverting(true);
    setPrescription('');
    setDisplayPrescription('');

    const formData = new FormData();
    formData.append('audio_file', audioBlob, 'recording.webm');

    try {
      // Step 1: Get transcription
      const response = await fetch('http://127.0.0.1:5000/transcribe', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) throw new Error('Transcription failed');
      const data = await response.json();
      const transcription = data.transcribed_text;

      // Step 2: Generate prescription
      setIsGenerating(true);
      const prescResponse = await fetch('http://127.0.0.1:5000/generate-prescription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symptoms: transcription })
      });

      if (!prescResponse.ok) throw new Error('Prescription generation failed');
      const prescData = await prescResponse.json();

      const rawPrescription = prescData.prescription || 'No prescription generated.';
      setPrescription(rawPrescription); // raw for PDF

      // Prettify for UI only
      const prettified = rawPrescription.replace(/\n/g, '\n\n'); // double line breaks
      setDisplayPrescription(prettified);

    } catch (error) {
      alert(`Error: ${error.message}`);
    } finally {
      setIsConverting(false);
      setIsGenerating(false);
    }
  };

  // Download prescription as PDF (uses raw prescription)
  const downloadPrescriptionPDF = () => {
    if (!prescription) return;
    const doc = new jsPDF();
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    doc.text('Prescription Report', 105, 20, { align: 'center' });
    doc.setFontSize(11);
    doc.text(prescription, 10, 40, { maxWidth: 180 });
    doc.save('prescription.pdf');
  };

  return (
    <Box sx={{
      minHeight: '100vh',
      width: '100%',
      background: 'linear-gradient(to right, #e0f7fa, #b2ebf2)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'flex-start',
      py: 6,
      px: 2,
      overflow: 'hidden',
      position: 'relative'
    }}>
      {/* Loading Overlay */}
      <Backdrop open={isGenerating} sx={{ zIndex: 9999, color: '#fff', flexDirection: 'column' }}>
        <CircularProgress color="inherit" size={60} thickness={5}/>
        <Typography variant="h6" sx={{ mt: 2, textAlign: 'center', fontWeight: 'bold', color: '#fff' }}>
          Please wait, your prescription is being prepared...
        </Typography>
      </Backdrop>

      {/* Header */}
      <Box sx={{ textAlign: 'center', mb: 6, color: '#00796b' }}>
        <LocalPharmacyIcon sx={{ fontSize: 90, color: '#00796b' }} />
        <Typography variant="h3" fontWeight="bold" color="#00796b">Hey, How are you feeling today!!</Typography>
        <Typography variant="h6" mt={1} color="#004d40">Record your symptoms & get your prescription instantly</Typography>
      </Box>

      {/* Audio Controls */}
      <Box sx={{ display: 'flex', gap: 3, mb: 3 }}>
        <Button
          variant="contained"
          onClick={startRecording}
          disabled={isRecording}
          startIcon={<MicIcon />}
          sx={{
            bgcolor: '#00acc1', px: 4, py: 1.5, borderRadius: 3, color: '#fff',
            boxShadow: '0 4px 15px rgba(0,0,0,0.2)', transition: '0.3s',
            '&:hover': { bgcolor: '#00838f', transform: 'scale(1.05)' }
          }}
        >
          Record
        </Button>
        <Button
          variant="contained"
          onClick={stopRecording}
          disabled={!isRecording}
          startIcon={<StopIcon />}
          sx={{
            bgcolor: '#ef5350', px: 4, py: 1.5, borderRadius: 3, color: '#fff',
            boxShadow: '0 4px 15px rgba(0,0,0,0.2)', transition: '0.3s',
            '&:hover': { bgcolor: '#c62828', transform: 'scale(1.05)' }
          }}
        >
          Stop
        </Button>
        <Button
          variant="outlined"
          onClick={handlePlay}
          disabled={!audioUrl || isRecording}
          startIcon={<PlayArrowIcon />}
          sx={{
            px: 4, py: 1.5, borderRadius: 3, color: '#00796b', borderColor: '#00796b',
            boxShadow: '0 4px 10px rgba(0,0,0,0.2)', transition: '0.3s',
            '&:hover': { borderColor: '#004d40', color: '#004d40', transform: 'scale(1.05)' }
          }}
        >
          Play Audio
        </Button>
      </Box>

      {/* Submit Button */}
      <Button
        variant="contained"
        onClick={handleSubmit}
        disabled={!audioBlob || isConverting || isGenerating}
        sx={{
          mb: 3, py: 1.5, px: 6, borderRadius: 3, fontWeight: 'bold',
          bgcolor: '#26c6da', color: '#fff', boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
          transition: '0.3s',
          '&:hover': { bgcolor: '#00acc1', transform: 'scale(1.05)' }
        }}
      >
        {isConverting || isGenerating ? <CircularProgress size={18} sx={{ color: 'white' }} /> : 'Submit'}
      </Button>

      {/* Prescription Display */}
      <Fade in={!!displayPrescription}>
        <Box sx={{
          transform: !!displayPrescription ? 'translateY(0)' : 'translateY(20px)',
          transition: 'all 0.5s ease-out',
          bgcolor: 'rgba(255,255,255,0.95)',
          p: 3, borderRadius: 3,
          width: '90%', maxWidth: 800,
          boxShadow: '0 6px 20px rgba(0,0,0,0.1)'
        }}>
          <Typography variant="h6" color="#00796b" mb={1}>Prescription Ready:</Typography>
          <Typography
            variant="body1"
            sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}
          >
            {displayPrescription}
          </Typography>
          <Button
            variant="outlined"
            onClick={downloadPrescriptionPDF}
            sx={{
              mt: 2, color: '#00acc1', borderColor: '#00acc1', borderRadius: 3,
              px: 4, py: 1.5, fontWeight: 'bold', boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
              transition: '0.3s', '&:hover': { transform: 'scale(1.05)', borderColor: '#00838f', color: '#00838f' }
            }}
          >
            Download PDF
          </Button>
        </Box>
      </Fade>

    </Box>
  );
};

export default AudioPage;
