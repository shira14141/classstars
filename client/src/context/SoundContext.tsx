import { createContext, useContext, useState, useRef, ReactNode, useCallback } from 'react';
import { Howl } from 'howler';

interface SoundContextType {
  playSound: (name: SoundName) => void;
  muted: boolean;
  toggleMute: () => void;
}

type SoundName = 'star' | 'wheel' | 'prize' | 'scratch' | 'cup' | 'click' | 'success';

const SOUNDS: Record<SoundName, string> = {
  star: 'https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.mp3',
  wheel: 'https://assets.mixkit.co/active_storage/sfx/146/146-preview.mp3',
  prize: 'https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3',
  scratch: 'https://assets.mixkit.co/active_storage/sfx/180/180-preview.mp3',
  cup: 'https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3',
  click: 'https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3',
  success: 'https://assets.mixkit.co/active_storage/sfx/2018/2018-preview.mp3',
};

const SoundContext = createContext<SoundContextType | null>(null);

export function SoundProvider({ children }: { children: ReactNode }) {
  const [muted, setMuted] = useState(false);
  const soundsRef = useRef<Record<string, Howl>>({});

  const playSound = useCallback((name: SoundName) => {
    if (muted) return;

    if (!soundsRef.current[name]) {
      soundsRef.current[name] = new Howl({
        src: [SOUNDS[name]],
        volume: 0.5,
      });
    }
    soundsRef.current[name].play();
  }, [muted]);

  const toggleMute = () => setMuted((m) => !m);

  return (
    <SoundContext.Provider value={{ playSound, muted, toggleMute }}>
      {children}
    </SoundContext.Provider>
  );
}

export function useSound() {
  const context = useContext(SoundContext);
  if (!context) throw new Error('useSound must be used within SoundProvider');
  return context;
}
