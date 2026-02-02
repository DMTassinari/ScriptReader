"""
Flask TTS Application with Male and Female Voice Options
Combines multiple TTS services to provide gender-specific voices
"""

from flask import Flask, render_template, request, jsonify, send_file
import os
import uuid
import tempfile
import requests
import asyncio
from gtts import gTTS
try:
    import pyttsx3
    PYTTSX3_AVAILABLE = True
except:
    PYTTSX3_AVAILABLE = False
try:
    import edge_tts
    EDGE_TTS_AVAILABLE = True
except:
    EDGE_TTS_AVAILABLE = False

app = Flask(__name__)

# Security configuration
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', os.urandom(24).hex())
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max request size

# Use system temp directory
TEMP_DIR = tempfile.gettempdir()

# Character limit for TTS
MAX_TEXT_LENGTH = 5000

# StreamElements API now requires authentication - removed
# Keeping only Google TTS and system voices which work without API keys

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/get_voices', methods=['GET'])
def get_voices():
    """Return available voices from multiple sources"""
    voice_dict = {}

    # Add Edge-TTS voices if available (high quality, free)
    if EDGE_TTS_AVAILABLE:
        voice_dict["Male Voices - American (Edge)"] = [
            {'name': 'edge-en-US-GuyNeural', 'display': 'Guy - American Male (Natural)', 'gender': 'Male'},
            {'name': 'edge-en-US-AndrewNeural', 'display': 'Andrew - American Male (Professional)', 'gender': 'Male'},
            {'name': 'edge-en-US-BrianNeural', 'display': 'Brian - American Male (Clear)', 'gender': 'Male'},
            {'name': 'edge-en-US-ChristopherNeural', 'display': 'Christopher - American Male (Casual)', 'gender': 'Male'},
            {'name': 'edge-en-US-EricNeural', 'display': 'Eric - American Male (Warm)', 'gender': 'Male'},
        ]
        voice_dict["Female Voices - American (Edge)"] = [
            {'name': 'edge-en-US-AriaNeural', 'display': 'Aria - American Female (Natural)', 'gender': 'Female'},
            {'name': 'edge-en-US-AvaNeural', 'display': 'Ava - American Female (Professional)', 'gender': 'Female'},
            {'name': 'edge-en-US-EmmaNeural', 'display': 'Emma - American Female (Clear)', 'gender': 'Female'},
            {'name': 'edge-en-US-JennyNeural', 'display': 'Jenny - American Female (Friendly)', 'gender': 'Female'},
            {'name': 'edge-en-US-MichelleNeural', 'display': 'Michelle - American Female (Warm)', 'gender': 'Female'},
        ]
        voice_dict["Male Voices - British (Edge)"] = [
            {'name': 'edge-en-GB-RyanNeural', 'display': 'Ryan - British Male (Clear)', 'gender': 'Male'},
            {'name': 'edge-en-GB-ThomasNeural', 'display': 'Thomas - British Male (Professional)', 'gender': 'Male'},
        ]
        voice_dict["Female Voices - British (Edge)"] = [
            {'name': 'edge-en-GB-LibbyNeural', 'display': 'Libby - British Female (Clear)', 'gender': 'Female'},
            {'name': 'edge-en-GB-MaisieNeural', 'display': 'Maisie - British Female (Warm)', 'gender': 'Female'},
            {'name': 'edge-en-GB-SoniaNeural', 'display': 'Sonia - British Female (Professional)', 'gender': 'Female'},
        ]
        voice_dict["Other Accents (Edge)"] = [
            {'name': 'edge-en-AU-WilliamMultilingualNeural', 'display': 'William - Australian Male', 'gender': 'Male'},
            {'name': 'edge-en-AU-NatashaNeural', 'display': 'Natasha - Australian Female', 'gender': 'Female'},
            {'name': 'edge-en-CA-LiamNeural', 'display': 'Liam - Canadian Male', 'gender': 'Male'},
            {'name': 'edge-en-CA-ClaraNeural', 'display': 'Clara - Canadian Female', 'gender': 'Female'},
            {'name': 'edge-en-IN-PrabhatNeural', 'display': 'Prabhat - Indian Male', 'gender': 'Male'},
            {'name': 'edge-en-IN-NeerjaNeural', 'display': 'Neerja - Indian Female', 'gender': 'Female'},
        ]

    # Add Google TTS as backup
    voice_dict["Google TTS (Neutral)"] = [
        {'name': 'gtts-us', 'display': 'Google US English', 'gender': 'Neutral'},
        {'name': 'gtts-uk', 'display': 'Google UK English', 'gender': 'Neutral'},
        {'name': 'gtts-au', 'display': 'Google Australian', 'gender': 'Neutral'},
        {'name': 'gtts-in', 'display': 'Google Indian English', 'gender': 'Neutral'},
        {'name': 'gtts-ca', 'display': 'Google Canadian', 'gender': 'Neutral'},
        {'name': 'gtts-ie', 'display': 'Google Irish', 'gender': 'Neutral'},
        {'name': 'gtts-za', 'display': 'Google South African', 'gender': 'Neutral'},
    ]
    
    # Add system voices if pyttsx3 is available
    if PYTTSX3_AVAILABLE:
        try:
            engine = pyttsx3.init()
            system_voices = engine.getProperty('voices')
            if system_voices:
                voice_dict["System Voices"] = []
                for voice in system_voices[:10]:  # Limit to first 10
                    name = voice.name.split('.')[-1] if '.' in voice.name else voice.name
                    voice_dict["System Voices"].append({
                        'name': f'system-{voice.id}',
                        'display': f'{name} (System)',
                        'gender': 'Male' if 'male' in voice.name.lower() else 'Female'
                    })
        except:
            pass
    
    return jsonify(voice_dict)

@app.route('/synthesize', methods=['POST'])
def synthesize():
    """Convert text to speech using appropriate service"""
    try:
        data = request.json
        text = data.get('text', '').strip()
        voice = data.get('voice', 'gtts-us')

        if not text:
            return jsonify({'error': 'No text provided'}), 400

        if len(text) > MAX_TEXT_LENGTH:
            return jsonify({'error': f'Text too long. Maximum {MAX_TEXT_LENGTH} characters allowed.'}), 400
        
        # Generate unique filename
        filename = f"tts_{uuid.uuid4().hex[:8]}.mp3"
        filepath = os.path.join(TEMP_DIR, filename)
        
        print(f"Generating TTS with voice: {voice}")

        # Edge-TTS voices
        if voice.startswith('edge-') and EDGE_TTS_AVAILABLE:
            voice_name = voice.replace('edge-', '')
            print(f"Using Edge-TTS voice: {voice_name}")

            async def generate_edge_tts():
                communicate = edge_tts.Communicate(text, voice_name)
                await communicate.save(filepath)

            asyncio.run(generate_edge_tts())
            print(f"Edge-TTS audio saved to: {filepath}")

        # System voices (pyttsx3)
        elif voice.startswith('system-') and PYTTSX3_AVAILABLE:
            voice_id = voice.replace('system-', '')
            print(f"Using system voice: {voice_id}")
            
            engine = pyttsx3.init()
            engine.setProperty('voice', voice_id)
            engine.setProperty('rate', 150)
            
            # Save as WAV first
            wav_filepath = filepath.replace('.mp3', '.wav')
            engine.save_to_file(text, wav_filepath)
            engine.runAndWait()
            
            # Try to convert to MP3
            try:
                from pydub import AudioSegment
                audio = AudioSegment.from_wav(wav_filepath)
                audio.export(filepath, format="mp3", bitrate="128k")
                os.remove(wav_filepath)
            except:
                # If conversion fails, just rename
                os.rename(wav_filepath, filepath)
                
        # Google TTS voices
        else:
            # Map voice codes to TLDs for different accents
            tld_map = {
                'gtts-us': 'com',
                'gtts-uk': 'co.uk',
                'gtts-au': 'com.au',
                'gtts-in': 'co.in',
                'gtts-ca': 'ca',
                'gtts-ie': 'ie',
                'gtts-za': 'co.za'
            }
            
            tld = tld_map.get(voice, 'com')
            print(f"Using gTTS with TLD: {tld}")
            
            tts = gTTS(text=text, lang='en', tld=tld, slow=False)
            tts.save(filepath)
            print(f"gTTS audio saved to: {filepath}")
        
        return jsonify({
            'success': True,
            'filename': filename
        })
        
    except Exception as e:
        print(f"Error in synthesis: {str(e)}")
        
        # Fallback to basic gTTS
        try:
            print("Falling back to basic gTTS...")
            filename = f"tts_{uuid.uuid4().hex[:8]}.mp3"
            filepath = os.path.join(TEMP_DIR, filename)
            tts = gTTS(text=text, lang='en')
            tts.save(filepath)
            return jsonify({
                'success': True,
                'filename': filename,
                'note': 'Used fallback voice'
            })
        except Exception as fallback_error:
            return jsonify({'error': f'All synthesis methods failed: {str(e)}'}), 500

@app.route('/health')
def health():
    """Health check endpoint for monitoring"""
    return jsonify({
        'status': 'healthy',
        'edge_tts': EDGE_TTS_AVAILABLE,
        'pyttsx3': PYTTSX3_AVAILABLE
    }), 200

@app.route('/download/<filename>')
def download(filename):
    """Download the generated audio file"""
    try:
        if not all(c.isalnum() or c in '._-' for c in filename):
            return jsonify({'error': 'Invalid filename'}), 400

        if not filename.startswith('tts_'):
            return jsonify({'error': 'Invalid filename'}), 400

        filepath = os.path.join(TEMP_DIR, filename)
        if os.path.exists(filepath) and filename.endswith('.mp3'):
            return send_file(
                filepath,
                mimetype='audio/mpeg',
                as_attachment=True,
                download_name=f"tts_output_{uuid.uuid4().hex[:8]}.mp3"
            )
        else:
            return jsonify({'error': 'File not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/audio/<filename>')
def serve_audio(filename):
    """Serve audio file for preview"""
    try:
        if not all(c.isalnum() or c in '._-' for c in filename):
            return jsonify({'error': 'Invalid filename'}), 400

        if not filename.startswith('tts_'):
            return jsonify({'error': 'Invalid filename'}), 400

        filepath = os.path.join(TEMP_DIR, filename)
        if os.path.exists(filepath) and filename.endswith('.mp3'):
            return send_file(filepath, mimetype='audio/mpeg')
        else:
            return jsonify({'error': 'File not found'}), 404
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    print(f"Starting ScriptReader TTS server...")
    print(f"Temp directory: {TEMP_DIR}")
    print(f"Services available:")
    if EDGE_TTS_AVAILABLE:
        print("  - Edge TTS: High-quality male and female voices")
    print("  - Google TTS: Multiple English accents")
    if PYTTSX3_AVAILABLE:
        print("  - System TTS: Local voices")

    # Get port from environment variable or default to 5050
    port = int(os.environ.get('PORT', 5050))
    debug = os.environ.get('DEBUG', 'False').lower() == 'true'

    app.run(debug=debug, host='0.0.0.0', port=port)