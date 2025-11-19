import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Cpu, Wifi, Terminal, X, ExternalLink, Github, Gamepad2, Hammer, Rocket, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Volume2, VolumeX, Smartphone, RotateCcw, User, FileText, Mail, FolderOpen } from 'lucide-react';

// --- CONFIGURACIÓN DEL MUNDO ---
const WORLD_LIMIT = 2500;

const WORLD_MAP = [
  {
    id: 'proyectos',
    title: 'MIS PROYECTOS',
    type: 'Colección',
    icon: <FolderOpen size={40} />,
    color: '#f43f5e', // Rojo
    x: -600, y: -400,
    desc: 'Galería de aplicaciones y juegos.',
    details: 'Selecciona un proyecto para ejecutarlo:',
    links: [
        { label: 'Juego del Gato', url: '/gato/src/index.js' },
        { label: 'Formulario CRUD', url: '/Formulario CRUD/index.html' },
        { label: 'Escapa de Batman', url: '/escapa/escapaDnoC.html' },
        { label: 'Condenados', url: '/condenadosalauac/index.html' },
        { label: 'Aguas D Carlos', url: '/aguasDcarlos/index.html' } // Nuevo proyecto añadido
    ]
  },
  {
    id: 'sobre_mi',
    title: 'SOBRE MÍ',
    type: 'Perfil de Piloto',
    icon: <User size={40} />,
    color: '#3b82f6', // Azul
    x: 600, y: -400,
    desc: 'Desarrollador en formación.',
    details: 'Soy un estudiante apasionado por la creación de videojuegos y el desarrollo web interactivo. Me encanta combinar la lógica de programación con narrativas visuales inmersivas.',
    links: []
  },
  {
    id: 'contacto',
    title: 'CONTACTO',
    type: 'Frecuencias',
    icon: <Mail size={40} />,
    color: '#10b981', // Verde
    x: -600, y: 400,
    desc: 'Canales de comunicación.',
    details: '¿Tienes una idea o proyecto? Conectemos.',
    links: [
        { label: 'GitHub', url: 'https://github.com/TU_USUARIO' },
        { label: 'LinkedIn', url: 'https://linkedin.com/in/TU_USUARIO' },
        { label: 'Email', url: 'mailto:tu@email.com' }
    ]
  },
  {
    id: 'cv',
    title: 'CURRÍCULUM',
    type: 'Hoja de Vida',
    icon: <FileText size={40} />,
    color: '#8b5cf6', // Morado
    x: 600, y: 400,
    desc: 'Documentación oficial.',
    details: 'Formato tradicional PDF para recursos humanos.',
    links: [
        { label: 'Descargar CV.pdf', url: '/CV.pdf' }
    ]
  }
];

const BLACK_HOLE_POS = { x: 0, y: 1500 };

const SHIP_PHYSICS = {
  acceleration: 0.6,
  friction: 0.94,
  maxSpeed: 18,
  rotationSpeed: 0.15,
  gravityRadius: 1000,
  gravityForce: 0.5
};

// ==========================================
//   COMPONENTES UI
// ==========================================

const BootScreen = ({ onStart }) => {
    const [logs, setLogs] = useState([]);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        const messages = [
            "BIOS DATE 11/19/25 VER 2.0.5",
            "CPU: NEURAL ENGINE... OK",
            "MEMORY: 64TB... OK",
            "LOADING KERNEL... OK",
            "MOUNTING DRIVES... OK",
            "SYSTEM READY."
        ];
        let delay = 0;
        messages.forEach((msg, index) => {
            delay += Math.random() * 300 + 100;
            setTimeout(() => {
                setLogs(prev => [...prev, msg]);
                if (index === messages.length - 1) setReady(true);
            }, delay);
        });
    }, []);

    return (
        <div className="h-screen w-full bg-black text-green-500 font-mono p-8 flex flex-col justify-between cursor-pointer selection:bg-green-500 selection:text-black relative overflow-hidden z-50">
            <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-10 bg-[length:100%_2px,3px_100%] opacity-40"></div>

            {/* Contenedor Rotable para Móvil Vertical */}
            <div className="w-full h-full flex flex-col justify-between md:rotate-0 portrait:rotate-90 portrait:origin-center portrait:h-[100vw] portrait:w-[100vh] portrait:absolute portrait:top-1/2 portrait:left-1/2 portrait:-translate-x-1/2 portrait:-translate-y-1/2">
                <div className="max-w-3xl z-20">
                    {logs.map((log, i) => (
                        <p key={i} className="mb-1 text-sm md:text-base shadow-green-500/50 drop-shadow-sm break-words">{'>'} {log}</p>
                    ))}
                    {ready && <div className="mt-8 animate-pulse"><p>{'>'} AWAITING MANUAL OVERRIDE...</p></div>}
                </div>
                {ready && (
                    <div className="flex justify-center md:justify-start z-20 pb-10">
                        <button onClick={onStart} className="group relative px-8 py-4 bg-green-900/20 border-2 border-green-500 text-green-400 hover:bg-green-500 hover:text-black transition-all duration-200 font-bold tracking-[0.2em] text-xl uppercase shadow-[0_0_20px_rgba(74,222,128,0.5)]">
                            [ INITIATE LAUNCH ]
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

const LaunchSequence = ({ onComplete }) => {
    const [count, setCount] = useState(5);
    const [phase, setPhase] = useState('COUNTDOWN');

    useEffect(() => {
        if (count > 0) {
            const timer = setTimeout(() => setCount(count - 1), 1000);
            return () => clearTimeout(timer);
        } else if (count === 0 && phase === 'COUNTDOWN') {
            setPhase('WARP');
            setTimeout(onComplete, 3000);
        }
    }, [count, phase, onComplete]);

    return (
        <div className="h-screen w-full bg-black relative overflow-hidden flex items-center justify-center z-50">
             {/* Contenedor Rotable para Móvil */}
            <div className="w-full h-full flex items-center justify-center md:rotate-0 portrait:rotate-90 portrait:origin-center portrait:h-[100vw] portrait:w-[100vh] portrait:absolute portrait:top-1/2 portrait:left-1/2 portrait:-translate-x-1/2 portrait:-translate-y-1/2">
                {phase === 'COUNTDOWN' && (
                    <div className="text-center z-20">
                        <h2 className="text-green-500 font-mono text-xl tracking-widest mb-4 animate-pulse">T-MINUS</h2>
                        <h1 className="text-[8rem] md:text-[15rem] font-black text-white leading-none animate-ping" style={{ animationDuration: '1s' }}>{count}</h1>
                        <p className="text-green-500/60 font-mono mt-8 text-lg">ENGINE IGNITION...</p>
                    </div>
                )}
                {phase === 'WARP' && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black overflow-hidden">
                        <div className="warp-container absolute inset-0 opacity-0 animate-warp-fade-in w-full h-full">
                             <div className="stars"></div><div className="stars-2"></div>
                        </div>
                        <h1 className="text-5xl md:text-9xl font-black text-white italic tracking-tighter z-20 mix-blend-overlay animate-pulse">HYPERSPACE</h1>
                    </div>
                )}
            </div>
            <style jsx>{`
                .animate-warp-fade-in { animation: fadeIn 0.2s forwards; }
                @keyframes fadeIn { to { opacity: 1; } }
                .stars, .stars-2 { position: absolute; top: 50%; left: 50%; width: 4px; height: 4px; background: transparent; box-shadow: ${Array.from({length: 60}).map(() => `${(Math.random() - 0.5) * 3000}px ${(Math.random() - 0.5) * 3000}px #fff`).join(',')}; animation: zoom 3s infinite ease-in; }
                .stars-2 { animation-delay: 1s; }
                @keyframes zoom { 0% { transform: scale(1); opacity: 0; } 10% { opacity: 1; } 100% { transform: scale(20); opacity: 0; } }
            `}</style>
        </div>
    );
};

const FloatingModal = ({ module }) => (
    // MODAL FIX: Centrado absoluto en pantalla y tamaño limitado
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div className="bg-black/90 backdrop-blur-md border border-white/20 p-4 rounded-xl w-full max-w-sm text-center shadow-2xl animate-in zoom-in duration-300 pointer-events-auto"
             style={{ borderTop: `4px solid ${module.color}`, maxHeight: '80vh', overflowY: 'auto' }}>

            <h2 className="text-xl md:text-2xl font-black text-white uppercase mb-1">{module.title}</h2>
            <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest bg-white/10 px-2 py-1 rounded">{module.type}</span>
            <p className="text-gray-300 text-xs md:text-sm mt-4 mb-6 leading-relaxed">{module.details}</p>

            {/* LISTA DE ENLACES (Para Planeta de Trabajos) */}
            <div className="flex flex-col gap-2 justify-center">
                 {module.links && module.links.length > 0 ? (
                    module.links.map((link, idx) => (
                        <a key={idx} href={link.url} target="_blank" rel="noopener noreferrer" className="bg-white/10 text-white text-xs font-bold px-4 py-3 rounded hover:bg-white hover:text-black transition-colors flex items-center justify-between gap-2 cursor-pointer no-underline">
                            {link.label} <ExternalLink size={12} />
                        </a>
                    ))
                 ) : null}
            </div>
        </div>
    </div>
);

const PlanetModule = ({ module }) => (
    <div className="absolute flex flex-col items-center justify-center w-40 h-40 md:w-60 md:h-60 pointer-events-none" style={{ left: module.x, top: module.y, transform: 'translate(-50%, -50%)' }}>
        <div className="absolute w-24 h-24 md:w-32 md:h-32 rounded-full shadow-inner" style={{ background: `radial-gradient(circle at 30% 30%, ${module.color}, #000)`, boxShadow: `0 0 30px ${module.color}40` }}></div>
        <div className="absolute w-36 h-36 md:w-48 md:h-48 rounded-full border border-white/10 opacity-50 animate-[spin_20s_linear_infinite]"></div>
        <div className="relative z-10 text-white drop-shadow-[0_0_10px_rgba(0,0,0,0.8)] transform hover:scale-110 transition-transform duration-300 scale-75 md:scale-100">{module.icon}</div>
        <div className="absolute -bottom-8 md:-bottom-10 bg-black/50 px-3 py-1 rounded-full border border-white/10 backdrop-blur-sm whitespace-nowrap"><span className="text-[10px] md:text-xs font-bold text-white tracking-widest">{module.title}</span></div>
    </div>
);

const SpaceGame = () => {
  const [activeModule, setActiveModule] = useState(null);
  const [activeUnity, setActiveUnity] = useState(false);
  const [keysPressed, setKeysPressed] = useState({ Up: false, Down: false, Left: false, Right: false });

  const shipRef = useRef({ x: 0, y: 0, vx: 0, vy: 0, rotation: 0 });
  const camRef = useRef({ x: 0, y: 0 });
  const keysRef = useRef({ Up: false, Down: false, Left: false, Right: false });
  const requestRef = useRef();

  useEffect(() => {
    const handleKey = (e, isDown) => {
      const keyMap = { ArrowUp: 'Up', ArrowDown: 'Down', ArrowLeft: 'Left', ArrowRight: 'Right', w: 'Up', s: 'Down', a: 'Left', d: 'Right' };
      if (keyMap[e.key]) {
        keysRef.current[keyMap[e.key]] = isDown;
        setKeysPressed({...keysRef.current});
      }
    };
    window.addEventListener('keydown', e => handleKey(e, true));
    window.addEventListener('keyup', e => handleKey(e, false));
    return () => { window.removeEventListener('keydown', e => handleKey(e, true)); window.removeEventListener('keyup', e => handleKey(e, false)); };
  }, []);

  const handleTouch = (key, isDown) => {
      keysRef.current[key] = isDown;
      setKeysPressed({...keysRef.current});
  };

  const update = useCallback(() => {
    const ship = shipRef.current;
    const keys = keysRef.current;

    if (keys.Up) ship.vy -= SHIP_PHYSICS.acceleration;
    if (keys.Down) ship.vy += SHIP_PHYSICS.acceleration;
    if (keys.Left) ship.vx -= SHIP_PHYSICS.acceleration;
    if (keys.Right) ship.vx += SHIP_PHYSICS.acceleration;

    ship.vx *= SHIP_PHYSICS.friction;
    ship.vy *= SHIP_PHYSICS.friction;

    // Gravedad Agujero Negro
    const dxBH = BLACK_HOLE_POS.x - ship.x;
    const dyBH = BLACK_HOLE_POS.y - ship.y;
    const distBH = Math.sqrt(dxBH*dxBH + dyBH*dyBH);
    if (distBH < SHIP_PHYSICS.gravityRadius) {
        const force = (1 - distBH/SHIP_PHYSICS.gravityRadius) * SHIP_PHYSICS.gravityForce;
        ship.vx += (dxBH / distBH) * force;
        ship.vy += (dyBH / distBH) * force;
    }

    ship.x += ship.vx;
    ship.y += ship.vy;

    // LÍMITES DEL MAPA
    const distFromCenter = Math.sqrt(ship.x*ship.x + ship.y*ship.y);
    if (distFromCenter > WORLD_LIMIT) {
        const angle = Math.atan2(ship.y, ship.x);
        ship.x = Math.cos(angle) * WORLD_LIMIT;
        ship.y = Math.sin(angle) * WORLD_LIMIT;
        ship.vx *= -0.5;
        ship.vy *= -0.5;
    }

    // ROTACIÓN
    if (Math.abs(ship.vx) > 0.1 || Math.abs(ship.vy) > 0.1) {
        const targetRotation = Math.atan2(ship.vy, ship.vx) * (180 / Math.PI) + 90;
        let diff = targetRotation - ship.rotation;
        while (diff < -180) diff += 360;
        while (diff > 180) diff -= 360;
        ship.rotation += diff * SHIP_PHYSICS.rotationSpeed;
    }

    camRef.current.x += (ship.x - camRef.current.x) * 0.1;
    camRef.current.y += (ship.y - camRef.current.y) * 0.1;

    let nearbyModule = null;
    WORLD_MAP.forEach(mod => {
        const dist = Math.sqrt(Math.pow(mod.x - ship.x, 2) + Math.pow(mod.y - ship.y, 2));
        if (dist < 200) nearbyModule = mod;
    });
    setActiveModule(nearbyModule);
    if (distBH < 250) setActiveUnity(true); else setActiveUnity(false);

    const cameraX = window.innerWidth / 2 - camRef.current.x;
    const cameraY = window.innerHeight / 2 - camRef.current.y;

    const worldEl = document.getElementById('world-container');
    if (worldEl) worldEl.style.transform = `translate3d(${cameraX}px, ${cameraY}px, 0)`;

    const shipEl = document.getElementById('player-ship');
    if (shipEl) shipEl.style.transform = `translate(-50%, -50%) rotate(${ship.rotation}deg)`;

    requestRef.current = requestAnimationFrame(update);
  }, []);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(update);
    return () => cancelAnimationFrame(requestRef.current);
  }, [update]);

  return (
    <div className="relative h-screen w-full overflow-hidden bg-black cursor-default touch-none select-none">
        {/* FONDO */}
        <div className="absolute inset-0 z-0 pointer-events-none">
            <video autoPlay loop muted playsInline className="w-full h-full object-cover opacity-40 portrait:rotate-90 portrait:scale-[2.0]">
                <source src="/fondo.mp4" type="video/mp4" />
            </video>
            <div className="absolute inset-0 bg-[radial-gradient(circle,transparent_20%,black_100%)]"></div>
        </div>

        {/* AVISO ORIENTACIÓN (Solo vertical) */}
        <div className="fixed top-4 right-4 z-[100] pointer-events-none portrait:block hidden animate-pulse">
             <div className="bg-black/80 border border-yellow-500 text-yellow-400 px-3 py-2 rounded-lg text-[10px] font-mono shadow-lg flex items-center gap-2 rotate-90 origin-top-right translate-x-[100%]">
                <Smartphone size={14} className="rotate-90"/>
                <span>MEJOR EXPERIENCIA: VOLTEA TU TELÉFONO</span>
             </div>
        </div>

        {/* CONTENEDOR ROTABLE PARA MÓVIL */}
        <div className="w-full h-full md:rotate-0 portrait:rotate-90 portrait:origin-center portrait:h-[100vw] portrait:w-[100vh] portrait:absolute portrait:top-1/2 portrait:left-1/2 portrait:-translate-x-1/2 portrait:-translate-y-1/2">

            {/* HUD */}
            <div className="absolute top-6 left-6 z-50 pointer-events-none text-white/30 font-mono text-xs">
                <div>SYSTEM STATUS: ONLINE</div>
                <div>GRAVITY SENSORS: ACTIVE</div>
            </div>

            <div id="world-container" className="absolute top-0 left-0 will-change-transform z-10 origin-center">
                {/* Barrera */}
                {Array.from({length: 100}).map((_, i) => {
                    const angle = Math.random() * Math.PI * 2;
                    const r = WORLD_LIMIT + (Math.random() * 150);
                    return <div key={i} className="absolute bg-gray-600 rounded-full opacity-50" style={{ left: Math.cos(angle)*r, top: Math.sin(angle)*r, width: Math.random()*20+10, height: Math.random()*20+10, boxShadow: 'inset -2px -2px 0 rgba(0,0,0,0.5)' }} />;
                })}

                {WORLD_MAP.map(mod => <PlanetModule key={mod.id} module={mod} />)}

                {/* Gargantúa */}
                <div className="absolute flex flex-col items-center justify-center pointer-events-none" style={{ left: BLACK_HOLE_POS.x, top: BLACK_HOLE_POS.y, transform: 'translate(-50%, -50%)' }}>
                    <div className="relative flex items-center justify-center">
                        <div className="absolute w-[1400px] h-[1400px] bg-black/50 rounded-full blur-3xl left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"></div>
                        <div className="absolute w-[900px] h-[900px] rounded-full border-[60px] border-orange-500/40 blur-xl animate-[spin_20s_linear_infinite] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"></div>
                        <div className="absolute w-[880px] h-[880px] rounded-full border-[20px] border-white/20 blur-lg animate-[spin_15s_linear_infinite_reverse] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"></div>
                        <div className="w-[600px] h-[600px] bg-black rounded-full z-10 shadow-[0_0_100px_rgba(0,0,0,1)] relative flex items-center justify-center overflow-hidden border-4 border-orange-600/50">
                            {activeUnity && (
                                <div className="text-center animate-in zoom-in duration-500 z-20 px-4">
                                    <Gamepad2 size={100} className="text-orange-500 mx-auto mb-6 animate-bounce" />
                                    <h2 className="text-5xl md:text-7xl font-black text-white tracking-tighter">UNITY <span className="text-orange-500">CORE</span></h2>
                                    <div className="bg-orange-500/20 text-orange-300 px-6 py-2 rounded mt-4 font-mono text-sm animate-pulse border border-orange-500/50">SYSTEM UNDER CONSTRUCTION</div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* NAVE */}
            <div id="player-ship" className="absolute top-1/2 left-1/2 z-50 text-cyan-400 drop-shadow-[0_0_15px_rgba(34,211,238,0.8)] -translate-x-1/2 -translate-y-1/2">
                 <Rocket size={48} fill="black" strokeWidth={1.5} className="-rotate-45" />
                 <div className={`absolute -bottom-3 -left-3 w-6 h-16 bg-gradient-to-t from-transparent to-cyan-500 rounded-full blur-sm -z-10 transition-opacity duration-200 transform rotate-45 origin-top ${(keysPressed.Up || keysPressed.Down || keysPressed.Left || keysPressed.Right) ? 'opacity-100 scale-y-125' : 'opacity-30 scale-y-75'}`}></div>
            </div>

            {activeModule && <FloatingModal module={activeModule} />}

            {/* CONTROLES MÓVIL (LADO IZQUIERDO - OPTIMIZADOS HORIZONTAL) */}
            <div className="fixed bottom-8 left-8 z-50 grid grid-cols-3 gap-1 md:hidden opacity-70 pointer-events-auto scale-90 origin-bottom-left">
                 <div></div>
                 <button className="w-14 h-14 rounded-full border-2 border-white/30 bg-white/5 flex items-center justify-center backdrop-blur-md active:bg-white/30 active:scale-95 transition-transform" onTouchStart={(e)=>{e.preventDefault(); handleTouch('Up', true)}} onTouchEnd={(e)=>{e.preventDefault(); handleTouch('Up', false)}}><ArrowUp size={28}/></button>
                 <div></div>
                 <button className="w-14 h-14 rounded-full border-2 border-white/30 bg-white/5 flex items-center justify-center backdrop-blur-md active:bg-white/30 active:scale-95 transition-transform" onTouchStart={(e)=>{e.preventDefault(); handleTouch('Left', true)}} onTouchEnd={(e)=>{e.preventDefault(); handleTouch('Left', false)}}><ArrowLeft size={28}/></button>
                 <button className="w-14 h-14 rounded-full border-2 border-white/30 bg-white/5 flex items-center justify-center backdrop-blur-md active:bg-white/30 active:scale-95 transition-transform" onTouchStart={(e)=>{e.preventDefault(); handleTouch('Down', true)}} onTouchEnd={(e)=>{e.preventDefault(); handleTouch('Down', false)}}><ArrowDown size={28}/></button>
                 <button className="w-14 h-14 rounded-full border-2 border-white/30 bg-white/5 flex items-center justify-center backdrop-blur-md active:bg-white/30 active:scale-95 transition-transform" onTouchStart={(e)=>{e.preventDefault(); handleTouch('Right', true)}} onTouchEnd={(e)=>{e.preventDefault(); handleTouch('Right', false)}}><ArrowRight size={28}/></button>
            </div>

            <div className="fixed bottom-8 right-8 z-50 text-right hidden md:block font-mono text-xs text-white/30 pointer-events-none">
                <p>USE ARROW KEYS TO FLY</p>
                <p>EXPLORE THE SYSTEM</p>
            </div>
        </div>
    </div>
  );
};

const App = () => {
  const [viewState, setViewState] = useState('BOOT');
  const [muted, setMuted] = useState(false);
  const audioRef = useRef(null);

  const handleInitiateLaunch = () => {
    if (audioRef.current) {
        audioRef.current.currentTime = 505; // 8:25
        audioRef.current.volume = 0.1;
        audioRef.current.play().then(() => {
            let vol = 0.1;
            const fade = setInterval(() => {
                if(vol < 1.0) { vol += 0.05; audioRef.current.volume = vol; }
                else clearInterval(fade);
            }, 400);
        }).catch(e => console.log("Audio error:", e));
    }
    setViewState('LAUNCH');
  };

  const handleLaunchComplete = () => {
    setViewState('GAME');
  };

  useEffect(() => {
      if (audioRef.current) {
          if (muted) audioRef.current.pause();
          else if (viewState !== 'BOOT') audioRef.current.play().catch(() => {});
      }
  }, [muted, viewState]);

  return (
    <>
        <audio ref={audioRef} loop src="/musica.mp3" preload="auto" />
        {viewState !== 'BOOT' && (
            <button onClick={() => setMuted(!muted)} className="fixed top-6 right-6 z-[100] text-white/50 hover:text-white transition-colors cursor-pointer md:rotate-0 portrait:rotate-90">
                {muted ? <VolumeX /> : <Volume2 />}
            </button>
        )}
        {viewState === 'BOOT' && <BootScreen onStart={handleInitiateLaunch} />}
        {viewState === 'LAUNCH' && <LaunchSequence onComplete={handleLaunchComplete} />}
        {viewState === 'GAME' && <SpaceGame />}
    </>
  );
};

export default App;