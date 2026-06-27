import { useState, useEffect, useRef, useCallback } from 'react';
import './App.css';
import { Sprite } from './Components';

type CharacterState = 'idle' | 'talk';

function App() {
  const [girlState, setGirlState] = useState<CharacterState>('idle');
  const [boyState, setBoyState] = useState<CharacterState>('idle');
  const [userInput, setUserInput] = useState('');
  const [girlMessage, setGirlMessage] = useState('Hello Boy! It is good to catch up with you today.');
  const [boyMessage, setBoyMessage] = useState('Hello Girl! It is always pleasant to speak with you. How have you been?');
  const [isTyping, setIsTyping] = useState(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);

  const girlRef = useRef<HTMLDivElement>(null);
  const boyRef = useRef<HTMLDivElement>(null);

  // Audio Controls State
  const [musicVolume, setMusicVolume] = useState(0.4);
  const [dialogueVolume, setDialogueVolume] = useState(1.0);
  const [isMuted, setIsMuted] = useState(false);
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  const audioRef = useRef<HTMLAudioElement>(null);

  // Sync background music volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : musicVolume;
    }
  }, [musicVolume, isMuted]);

  // Local High-Quality TTS via Orpheus-FastAPI
  const playOrpheusAudio = useCallback(async (text: string, onStart?: () => void) => {
    return new Promise<void>(async (resolve) => {
      try {
        const cleanedText = text.replace(/^[^\w<]+/, '').trim();
        if (!cleanedText) {
          console.log('Cleaned text is empty, skipping TTS.');
          resolve();
          return;
        }

        console.log('Requesting high-quality audio for:', cleanedText);
        
        const bgMusic = audioRef.current;
        if (bgMusic && !isMuted) {
          bgMusic.volume = musicVolume * 0.2;
        }

        const payload = {
          model: 'orpheus',
          input: cleanedText,
          voice: 'leo',
          response_format: 'wav',
          speed: 1
        };

        const endpoints = ['/v1/audio/speech', '/audio/speech', '/v1/speech', '/speech'];
        let response = null;

        for (const endpoint of endpoints) {
          try {
            const attempt = await fetch(endpoint, {
              method: 'POST',
              headers: { 
                'Content-Type': 'application/json',
                'Accept': 'audio/wav',
                'Authorization': 'Bearer sk-1234'
              },
              body: JSON.stringify(payload)
            });
            
            if (attempt.ok) {
              response = attempt;
              break;
            }
          } catch (e) {
            console.warn(`Failed to fetch from ${endpoint}:`, e);
          }
        }

        if (!response) {
          throw new Error(`All TTS endpoints failed.`);
        }

        const buffer = await response.arrayBuffer();
        if (buffer.byteLength === 0) {
          if (bgMusic && !isMuted) bgMusic.volume = musicVolume;
          resolve();
          return;
        }

        const blob = new Blob([buffer], { type: 'audio/wav' });
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        audio.volume = dialogueVolume;
        
        setIsAudioPlaying(true);

        audio.onplay = () => {
          if (onStart) onStart();
        };

        audio.onended = () => {
          URL.revokeObjectURL(url);
          if (bgMusic && !isMuted) bgMusic.volume = musicVolume;
          setIsAudioPlaying(false);
          resolve();
        };

        audio.onerror = () => {
          if (bgMusic && !isMuted) bgMusic.volume = musicVolume;
          setIsAudioPlaying(false);
          resolve();
        };

        await audio.play();
        console.log('Playing high-quality local audio.');
      } catch (err) {
        console.error('TTS Error:', err);
        if (audioRef.current && !isMuted) audioRef.current.volume = musicVolume;
        setIsAudioPlaying(false);
        resolve();
      }
    });
  }, [musicVolume, dialogueVolume, isMuted]);

  const girlIdleMessages = "I hope your day is going well.";
  const boyIdleMessages = "It is always great catching up with you.";

  useEffect(() => {
    const interval = setInterval(() => {
      if (girlState === 'idle' && boyState === 'idle' && !isTyping && !isAudioPlaying) {
        setGirlMessage(girlIdleMessages);
        setBoyMessage(boyIdleMessages);
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [girlState, boyState, isTyping, isAudioPlaying, girlIdleMessages, boyIdleMessages]);

  const handleSend = async () => {
    if (!userInput.trim()) return;

    const currentInput = userInput;
    setGirlMessage(currentInput);
    setUserInput('');
    
    setGirlState('talk');
    setTimeout(() => setGirlState('idle'), 3000);

    setIsTyping(true);
    setBoyState('idle');
    setBoyMessage('...');

    try {
      const apiPath = import.meta.env.VITE_LLM_API_PATH || '/api/chat';
      const response = await fetch(apiPath, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: import.meta.env.VITE_LLM_MODEL_NAME || 'qwen3:4b',
          messages: [
            { role: 'system', content: 'You are Boy, a polite and supportive friend. You are speaking with your friend, Girl. Keep your responses friendly but formal, respectful, and limited to 2-3 sentences. Do not use romantic language. You can express natural friendly emotions using tags like <laugh>, <sigh>, <chuckle>, and <gasp> to make the conversation lifelike.' },
            { role: 'user', content: currentInput }
          ],
          stream: false
        })
      });

      const data = await response.json();
      
      let reply = '';
      if (data.message && typeof data.message.content === 'string') {
        reply = data.message.content;
      } else if (data.choices && data.choices[0] && data.choices[0].message && typeof data.choices[0].message.content === 'string') {
        reply = data.choices[0].message.content;
      } else if (typeof data.content === 'string') {
        reply = data.content;
      } else {
        throw new Error('Could not parse response content.');
      }

      await playOrpheusAudio(reply, () => {
        setBoyState('talk');
        let i = 0;
        setBoyMessage('');
        const typingInterval = setInterval(() => {
          setBoyMessage(reply.slice(0, i + 1));
          i++;
          if (i >= reply.length) {
            clearInterval(typingInterval);
          }
        }, 30);
      });

      setIsTyping(false);
      setBoyState('idle');

    } catch (error) {
      console.error('Error fetching LLM response:', error);
      setBoyMessage('An error occurred while establishing connection to the server.');
      setIsTyping(false);
      setBoyState('idle');
    }
  };

  const startMusic = () => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : musicVolume;
      audioRef.current.play().catch(() => console.log("Audio play blocked."));
    }
  };

  return (
    <div className="app-container" onClick={startMusic}>
      
      <div className={`settings-panel ${isPanelOpen ? 'open' : ''}`}>
        <button className="settings-toggle" onClick={(e) => { e.stopPropagation(); setIsPanelOpen(!isPanelOpen); }}>
          {isPanelOpen ? '✖' : '🔊'}
        </button>
        {isPanelOpen && (
          <div className="settings-content" onClick={(e) => e.stopPropagation()}>
            <div className="setting-item">
              <label>Music Volume</label>
              <input type="range" min="0" max="1" step="0.01" value={musicVolume} onChange={(e) => setMusicVolume(parseFloat(e.target.value))} />
            </div>
            <div className="setting-item">
              <label>Dialogue Volume</label>
              <input type="range" min="0" max="1" step="0.01" value={dialogueVolume} onChange={(e) => setDialogueVolume(parseFloat(e.target.value))} />
            </div>
            <div className="setting-item">
              <label>Mute Music</label>
              <input type="checkbox" checked={isMuted} onChange={(e) => setIsMuted(e.target.checked)} />
            </div>
            <button className="test-tts-btn" onClick={() => playOrpheusAudio("System audio check complete.")}>Test Voice Connection</button>
          </div>
        )}
      </div>

      <div className="characters-container">
        <div 
          className="character-box" 
          ref={girlRef}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="thought-cloud">{girlMessage}</div>
          <Sprite src={`/static/gif/girl${girlState}.gif`} width={300} height={400} />
          <h3>Girl</h3>
        </div>

        <div 
          className="character-box motu-box" 
          ref={boyRef}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="thought-cloud motu-cloud">
            {isTyping && boyMessage === '...' ? <span className="typing">Processing query...</span> : boyMessage}
          </div>
          <Sprite src={`/static/gif/boy${boyState}.gif`} width={300} height={400} />
          <h3>Boy</h3>
        </div>
      </div>

      <div className="input-area">
        <input type="text" value={userInput} onChange={(e) => setUserInput(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && handleSend()} placeholder="Type your message here..." />
        <button onClick={handleSend}>Send</button>
      </div>

      <audio ref={audioRef} loop src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" />
    </div>
  );
}

export default App;
