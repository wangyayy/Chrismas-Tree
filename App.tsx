import React, { useState, useCallback, useEffect } from 'react';
import Experience from './components/Experience';
import OverlayUI from './components/OverlayUI';
import GestureController from './components/GestureController';
import { audioService } from './services/audioService';
import { AppMode, GestureState, PhotoData } from './types';

const App: React.FC = () => {
  const [started, setStarted] = useState(false);
  const [gestureEnabled, setGestureEnabled] = useState(false);
  const [mode, setMode] = useState<AppMode>('TREE');
  const [focusedPhotoId, setFocusedPhotoId] = useState<number | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  
  // Photo State
  const [photos, setPhotos] = useState<PhotoData[]>([]);

  // Initialize Default Photos
  useEffect(() => {
    const defaults = [1,2,3,4,5,6].map((id, index) => {
        const height = 10;
        const radiusBase = 3.5;
        const y = (index / 6) * (height * 0.6) - 2; // Spread in middle
        const angle = (index / 6) * Math.PI * 2;
        const radius = ((height / 2) - y) / height * radiusBase + 0.6; // Slightly outside
        
        return {
            id,
            url: `https://picsum.photos/id/${15 + id}/400/400`,
            position: [Math.cos(angle) * radius, y, Math.sin(angle) * radius] as [number, number, number],
            rotation: [0, -angle + Math.PI/2, 0] as [number, number, number]
        };
     });
     setPhotos(defaults);
  }, []);
  
  // Gesture State
  const [gestureState, setGestureState] = useState<GestureState>({
    isFist: false,
    isOpenHand: false,
    isSpread: false,
    isPinching: false,
    isDoublePinch: false,
    handX: 0,
    handY: 0,
    cursorX: 0,
    cursorY: 0
  });

  const handleStart = (enableGestures: boolean) => {
    setStarted(true);
    setGestureEnabled(enableGestures);
    audioService.play();
  };

  const toggleMute = () => {
    const playing = audioService.toggle();
    setIsMuted(!playing);
  };

  const handleUpload = (fileList: FileList) => {
      const newFiles = Array.from(fileList);
      const newPhotos = [...photos];
      
      // Replace existing photos with uploaded ones
      newFiles.forEach((file, i) => {
          if (i < newPhotos.length) {
              newPhotos[i].url = URL.createObjectURL(file);
          }
      });
      setPhotos(newPhotos);
  };

  const handlePhotoClick = useCallback((id: number | null) => {
    if (id === null) {
         setFocusedPhotoId(null);
    } else {
         setFocusedPhotoId(prev => prev === id ? null : id);
    }
  }, []);

  const handleModeToggle = () => {
      setMode(prev => prev === 'TREE' ? 'EXPLODE' : 'TREE');
  };

  // Logic to translate Gesture State to App Actions
  useEffect(() => {
    if (!gestureEnabled) return;

    if (gestureState.isSpread) {
        setMode('CHAOS');
    } else if (gestureState.isFist) {
        setMode('TREE');
    } else if (gestureState.isOpenHand) {
        setMode('EXPLODE');
    }

    if (gestureState.isDoublePinch) {
        setFocusedPhotoId(prev => prev ? null : 1); // Toggle focus on first photo as demo
    }

  }, [gestureState, gestureEnabled]);

  return (
    <div className="relative w-full h-screen bg-[#050103] overflow-hidden" onClick={!gestureEnabled && started ? handleModeToggle : undefined}>
      
      <Experience 
        mode={mode} 
        focusedPhotoId={focusedPhotoId}
        onPhotoClick={handlePhotoClick}
        gestureRotation={gestureState.handX}
        zoomLevel={gestureState.handY}
        photos={photos}
      />

      <OverlayUI 
        started={started} 
        onStart={handleStart} 
        isMuted={isMuted} 
        toggleMute={toggleMute}
        gestureState={gestureState}
        gestureEnabled={gestureEnabled}
        onUpload={handleUpload}
      />

      <GestureController 
        enabled={gestureEnabled} 
        onGestureUpdate={setGestureState} 
      />
    </div>
  );
};

export default App;