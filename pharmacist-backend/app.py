import os
from flask import Flask, request, jsonify
from flask_cors import CORS
import speech_recognition as sr
from werkzeug.utils import secure_filename
import logging
from pydub import AudioSegment
 
# Configure logging
logging.basicConfig(level=logging.INFO)
app = Flask(__name__)
CORS(app)
 
ALLOWED_EXTENSIONS = {'webm', 'wav'}
 
def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS
 
def speech_to_text(audio_file_path):
    # This function now expects a valid audio file path after conversion.
    if not os.path.exists(audio_file_path):
        return "Error: Audio file not found."
 
    recognizer = sr.Recognizer()
    try:
        with sr.AudioFile(audio_file_path) as source:
            app.logger.info("Reading audio data...")
            audio = recognizer.record(source)
            if not audio.frame_data:
                return "Error: The audio file is empty or silent."
 
            app.logger.info("Transcribing audio...")
            text = recognizer.recognize_google(audio)
            return text
    except sr.UnknownValueError:
        return "Could not understand audio. The speech might be unclear or the file is silent."
    except sr.RequestError as e:
        return f"Could not request results from the API; check your internet connection. Error: {str(e)}"
    except Exception as e:
        return f"An unexpected error occurred during transcription: {str(e)}"
 
@app.route('/transcribe', methods=['POST'])
def transcribe_audio():
    if 'audio_file' not in request.files:
        return jsonify({"error": "No audio_file part in the request"}), 400
   
    file = request.files['audio_file']
   
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
 
    if not file or not allowed_file(file.filename):
        return jsonify({"error": "Invalid file type. Only WebM or WAV files are supported."}), 400
 
    filename = secure_filename(file.filename)
    original_filepath = os.path.join(os.getcwd(), filename)
    file.save(original_filepath)
    app.logger.info(f"File '{filename}' saved temporarily.")
    file_size = os.path.getsize(original_filepath)
    app.logger.info(f"Saved file size: {file_size} bytes.")
    if file_size == 0:
        os.remove(original_filepath)
        return jsonify({"error": "Recorded audio file is empty (0 bytes). Did you record any sound?"}), 400
   
    wav_filepath = os.path.join(os.getcwd(), "converted_audio.wav")
 
    # Convert the file to WAV format
    try:
        app.logger.info("Converting audio to WAV format...")
        audio = AudioSegment.from_file(original_filepath,format="webm")
        audio.export(wav_filepath, format="wav")
        app.logger.info("Conversion successful.")
    except Exception as e:
        os.remove(original_filepath)
        return jsonify({"error": f"Failed to convert audio file: {str(e)}"}), 500
 
    # Process the converted file
    try:
        text = speech_to_text(wav_filepath)
        response_data = {"transcribed_text": text}
        return jsonify(response_data), 200
    finally:
        os.remove(original_filepath)
        os.remove(wav_filepath)
        app.logger.info(f"Files '{filename}' and 'converted_audio.wav' removed.")
 
if __name__ == "__main__":
    app.run(debug=True)