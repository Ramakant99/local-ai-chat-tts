import { useEffect, useState } from 'react';

interface SpriteProps {
  src: string;
  width: number;
  height: number;
}

export const Sprite = ({ src, width, height }: SpriteProps) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(false);
    const timeout = setTimeout(() => setVisible(true), 150); // Slightly larger delay for smoother transition start
    return () => clearTimeout(timeout);
  }, [src]);

  return (
    <div 
      className="character-sprite-container"
      style={{
        width: `${width}px`,
        height: `${height}px`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: visible ? 1 : 0,
        transition: 'opacity 1.5s ease-in-out'
      }}
    >
      <img 
        key={src}
        src={src}
        alt="character"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain'
        }}
      />
    </div>
  );
};
