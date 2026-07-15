/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, FormEvent } from 'react';
import { 
  Radio, Activity, Compass, ShieldAlert, Orbit, Power, Terminal, 
  Volume2, VolumeX, Timer, RefreshCw, AlertTriangle, CheckCircle, 
  Send, HelpCircle, Info
} from 'lucide-react';
import { gsap } from 'gsap';

// Import our modular controllers
import { AudioEngine } from './js/audio';
import { AIAssistant } from './js/ai';
import { EarthEngine } from './js/earth';
import { DashboardController, DashboardMetrics } from './js/dashboard';
import { EmergencyTimer } from './js/timer';
import { BackgroundParticles } from './js/particles';

type SystemState = 'boot' | 'loading' | 'dashboard' | 'scanning' | 'emergency' | 'success' | 'failure';

export default function App() {
  const [systemState, setSystemState] = useState<SystemState>('boot');
  const [bootProgress, setBootProgress] = useState(0);
  const [bootLogs, setBootLogs] = useState<string[]>([]);
  const [timerDisplay, setTimerDisplay] = useState('05:00');
  const [timerProgress, setTimerProgress] = useState(1.0);
  const [isMuted, setIsMuted] = useState(false);
  const [chatInput, setChatInput] = useState('');
  
  // HUD metric states (to mirror the dashboard controller)
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    timelineHealth: 100,
    realityStability: 100,
    quantumDrift: 0.0004,
    paradoxIndex: 0,
    universeCount: 482093,
    currentEarth: 'Earth-001',
    originalEarth: 'Earth-001'
  });

  // Reference hooks for the controllers
  const audioRef = useRef<AudioEngine | null>(null);
  const aiRef = useRef<AIAssistant | null>(null);
  const earthRef = useRef<EarthEngine | null>(null);
  const dashboardRef = useRef<DashboardController | null>(null);
  const timerRef = useRef<EmergencyTimer | null>(null);
  const particlesRef = useRef<BackgroundParticles | null>(null);

  // DOM Container refs
  const threeContainerRef = useRef<HTMLDivElement>(null);
  const backgroundCanvasRef = useRef<HTMLCanvasElement>(null);
  const terminalScrollRef = useRef<HTMLDivElement>(null);

  // Time clock state
  const [utcTime, setUtcTime] = useState('');

  // 1. Clock timer
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setUtcTime(now.toUTCString().replace('GMT', 'UTC'));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // 2. Initialize controllers after elements are mounted
  useEffect(() => {
    if (systemState === 'boot') return;

    // A. Audio setup
    if (!audioRef.current) {
      audioRef.current = new AudioEngine();
    }

    // B. AI setup
    if (!aiRef.current) {
      aiRef.current = new AIAssistant(audioRef.current);
      // Hook up Konami secret trigger
      aiRef.current.setOnKonami(() => {
        if (dashboardRef.current) {
          const secretMetrics: DashboardMetrics = {
            timelineHealth: 100,
            realityStability: 100,
            quantumDrift: 0.0000,
            paradoxIndex: 0,
            universeCount: 777777,
            currentEarth: 'Earth-777',
            originalEarth: 'Earth-777'
          };
          setMetrics(secretMetrics);
          dashboardRef.current.updateAllMetrics(secretMetrics);
        }
      });
    }

    // C. Dashboard setup
    if (!dashboardRef.current) {
      dashboardRef.current = new DashboardController();
      dashboardRef.current.updateAllMetrics(metrics);
    }

    // D. Star Particles backdrop
    if (backgroundCanvasRef.current && !particlesRef.current) {
      particlesRef.current = new BackgroundParticles(backgroundCanvasRef.current);
    }

    // E. Three.js 3D Earth
    if (threeContainerRef.current && !earthRef.current) {
      earthRef.current = new EarthEngine(threeContainerRef.current);
    }

    // F. Timer setup
    if (!timerRef.current) {
      timerRef.current = new EmergencyTimer();
    }

    // Connect AI neural text printout target DOM element
    const termEl = document.getElementById('ai-neural-terminal');
    if (termEl && aiRef.current) {
      aiRef.current.setTerminalElement(termEl);
    }

  }, [systemState]);

  // Clean up Three.js on unmount
  useEffect(() => {
    return () => {
      if (earthRef.current) earthRef.current.destroy();
      if (particlesRef.current) particlesRef.current.destroy();
    };
  }, []);

  // Auto-scroll AI terminal when logs update
  useEffect(() => {
    if (terminalScrollRef.current) {
      terminalScrollRef.current.scrollTop = terminalScrollRef.current.scrollHeight;
    }
  }, [bootLogs]);

  // --- CONTROLLER ACTION BINDERS ---

  /**
   * Autoplay Gesture: boot up systems
   */
  const handleSystemBoot = () => {
    setSystemState('loading');
    
    // Start procedural boot log stream
    const logs = [
      'CORE ENGINE: STARTING MULTIVERSE QUANTUM ANCHOR...',
      'SECURITY MATRIX: ENABLING INTEGRITY FIREWALLS...',
      'AUDIO RESONATOR: MOUNTING WEB SYNTHESIZERS...',
      'NEURAL COGNITION: INITIALIZING ORACLE CORES...',
      'THREE_JS VIEWPORT: PRE-HEATING WEBGL RENDERERS...',
      'QUANTUM GRID: COMMENCING PLANCK INTERFERENCE CHANNELS...',
      'DEVICES STATUS: GPS GEOLOCATION SYNC STABLE.',
      'READY // COMMENCE LOCAL TIMELINE ANCHORING.'
    ];

    let logIndex = 0;
    const logInterval = setInterval(() => {
      if (logIndex < logs.length) {
        setBootLogs(prev => [...prev, `[INIT] ${logs[logIndex]}`]);
        logIndex++;
      }
    }, 450);

    // GSAP tween for the loading progress
    gsap.to({ val: 0 }, {
      val: 100,
      duration: 4.2,
      ease: 'power1.inOut',
      onUpdate: function() {
        setBootProgress(Math.round(this.targets()[0].val));
      },
      onComplete: () => {
        clearInterval(logInterval);
        completeBootSequence();
      }
    });
  };

  const completeBootSequence = () => {
    setSystemState('dashboard');
    setTimeout(() => {
      // Begin background audio hum
      if (audioRef.current) audioRef.current.startHum();
      
      // Welcome voice
      if (aiRef.current) {
        aiRef.current.report(
          `<span class="text-primary font-bold">SYSTEM ACTIVE:</span> Welcome back Agent. Core networks secured. Multiverse stability monitors are <span class="text-green-400">ACTIVE</span>. Standing by for signature scanning.`,
          "Initializing EarthSync. Welcome Agent."
        );
      }
    }, 500);
  };

  /**
   * INITIATE SCAN sequence
   */
  const handleInitiateScan = () => {
    if (systemState !== 'dashboard') return;
    setSystemState('scanning');

    if (audioRef.current) {
      audioRef.current.playClick();
      audioRef.current.startScanSound();
    }

    if (aiRef.current) {
      aiRef.current.report(
        `<span class="text-yellow-400">ANALYSING QUANTUM PROFILE:</span> Gathering local gravity fields... Reading dimensional density values... Hold position.`,
        "Scanning quantum signature. Aligning timeline matrices."
      );
    }

    if (earthRef.current) {
      // Trigger zoom and sweep
      earthRef.current.triggerScan(6.5, () => {
        // Callback once 3D scan finishes
        triggerAnomalyAlert();
      });
    }
  };

  /**
   * ANOMALY TRIGGER: enter emergency mode
   */
  const triggerAnomalyAlert = () => {
    setSystemState('emergency');

    if (audioRef.current) {
      audioRef.current.stopScanSound();
      audioRef.current.playGlitch();
      audioRef.current.startAlarm();
    }

    // Set Dashboard colors and trigger emergency strobe
    if (dashboardRef.current) {
      dashboardRef.current.triggerEmergencyTheme();
    }

    // Set Earth color scheme & start warning tremors
    if (earthRef.current) {
      earthRef.current.enterEmergencyMode();
      earthRef.current.cameraShake(2.0, 0.3);
    }

    if (particlesRef.current) {
      particlesRef.current.setEmergencyMode(true);
    }

    // Set Emergency metrics
    const emergencyMetrics: DashboardMetrics = {
      timelineHealth: 45,
      realityStability: 32,
      quantumDrift: 4.2819,
      paradoxIndex: 68,
      universeCount: 1, // isolated
      currentEarth: 'Earth-482',
      originalEarth: 'Earth-001'
    };
    
    setMetrics(emergencyMetrics);
    if (dashboardRef.current) {
      dashboardRef.current.updateAllMetrics(emergencyMetrics);
    }

    if (aiRef.current) {
      aiRef.current.report(
        `<span class="text-red-500 font-bold glitch-text" data-text="CRITICAL ANOMALY">CRITICAL ERROR:</span> Accidental multiverse drift detected. Current location is <span class="text-red-400 font-mono">Earth-482</span>. Your original home coordinate is <span class="text-green-400 font-mono">Earth-001</span>. Timeline collapse imminent. Evacuate immediately!`,
        "Timeline instability detected. Current coordinates match Earth-482. Original coordinate Earth-001. Evacuate immediately."
      );
    }

    // Start 5-minute emergency breakdown timer!
    if (timerRef.current) {
      timerRef.current.start(
        300, // 5 minutes
        (timeStr, fraction) => {
          // Tick callback: update clock display
          setTimerDisplay(timeStr);
          setTimerProgress(fraction);

          // Continuously decay metrics proportional to countdown
          const currentHealth = Math.round(45 * fraction);
          const currentStability = Math.round(32 * fraction);
          const currentParadox = Math.round(68 + (1.0 - fraction) * 31);
          const currentDrift = 4.2819 + (1.0 - fraction) * 12.5;

          const updatedMetrics: DashboardMetrics = {
            timelineHealth: currentHealth,
            realityStability: currentStability,
            quantumDrift: parseFloat(currentDrift.toFixed(4)),
            paradoxIndex: currentParadox,
            universeCount: 1,
            currentEarth: 'Earth-482',
            originalEarth: 'Earth-001'
          };

          setMetrics(updatedMetrics);
          if (dashboardRef.current) {
            dashboardRef.current.updateAllMetrics(updatedMetrics, metrics);
          }
        },
        () => {
          // Countdown expired: trigger Failure Ending!
          triggerTimelineCollapse();
        },
        (intensity) => {
          // Periodic shakes
          if (earthRef.current) {
            earthRef.current.cameraShake(1.5, intensity);
          }
          if (audioRef.current) {
            audioRef.current.playGlitch();
          }
        },
        () => {
          // Periodic warning popups
          if (dashboardRef.current) {
            dashboardRef.current.spawnWarningPopup();
          }
        }
      );
    }
  };

  /**
   * RETURN HOME (Success Ending)
   */
  const handleReturnHome = () => {
    if (systemState !== 'emergency') return;
    setSystemState('scanning'); // lock actions during warp animation

    if (timerRef.current) timerRef.current.stop();
    if (audioRef.current) {
      audioRef.current.stopAlarm();
      audioRef.current.playPortalSound();
    }

    if (aiRef.current) {
      aiRef.current.report(
        `<span class="text-green-400 font-bold">STABILIZING QUANTUM PORTAL:</span> Directing Planck-scale wormhole. Restructuring local timeline reality densities... Interstellar travel active.`,
        "Quantum portal stabilized. Initiating dimensional return. Welcome home, Agent."
      );
    }

    if (earthRef.current) {
      // Shake violently, stretch stars, zoom camera completely through the Earth!
      earthRef.current.cameraShake(3.0, 0.45);
      earthRef.current.triggerSuccessEnding(() => {
        // Arrive on success scene
        setSystemState('success');
        if (particlesRef.current) particlesRef.current.setEmergencyMode(false);
      });
    }
  };

  /**
   * IGNORE WARNING (Quick failure bypass)
   */
  const handleIgnoreWarning = () => {
    if (systemState !== 'emergency') return;

    if (aiRef.current) {
      aiRef.current.report(
        `<span class="text-red-500 font-bold">TERMINAL REJECTED:</span> Agent has ignored warning thresholds. Anchors detached. Reality stability falling at extreme velocity.`,
        "Critical failure. Terminal lockdown active. Reality collapse sequence initiated."
      );
    }

    // Speed up timer to 5 seconds to explode instantly!
    if (timerRef.current) {
      timerRef.current.start(
        5, // 5 seconds remaining
        (timeStr) => setTimerDisplay(timeStr),
        () => triggerTimelineCollapse(),
        (intensity) => earthRef.current?.cameraShake(1.0, intensity),
        () => dashboardRef.current?.spawnWarningPopup()
      );
    }
  };

  /**
   * TIMELINE COLLAPSED (Failure Ending)
   */
  const triggerTimelineCollapse = () => {
    setSystemState('scanning'); // lock interface

    if (timerRef.current) timerRef.current.stop();
    if (audioRef.current) {
      audioRef.current.stopAlarm();
      audioRef.current.playExplosion();
    }

    if (earthRef.current) {
      // Fracture Earth, camera shake violently
      earthRef.current.triggerFailureEnding(() => {
        setSystemState('failure');
      });
    }
  };

  /**
   * RESTART SIMULATION
   */
  const handleRestart = () => {
    if (timerRef.current) timerRef.current.stop();
    if (audioRef.current) {
      audioRef.current.stopAlarm();
      audioRef.current.stopHum();
    }

    // Reset Controllers
    if (dashboardRef.current) {
      dashboardRef.current.resetTheme();
    }
    if (earthRef.current) {
      earthRef.current.resetToNormal();
    }
    if (particlesRef.current) {
      particlesRef.current.setEmergencyMode(false);
    }

    // Reset default metrics
    const resetMetrics: DashboardMetrics = {
      timelineHealth: 100,
      realityStability: 100,
      quantumDrift: 0.0004,
      paradoxIndex: 0,
      universeCount: 482093,
      currentEarth: 'Earth-001',
      originalEarth: 'Earth-001'
    };
    setMetrics(resetMetrics);
    
    setTimerDisplay('05:00');
    setTimerProgress(1.0);
    setBootLogs([]);
    setSystemState('dashboard');

    setTimeout(() => {
      if (audioRef.current) audioRef.current.startHum();
      if (aiRef.current) {
        aiRef.current.report(
          `<span class="text-primary font-bold">SYSTEM REBOOTED:</span> Relocating anchors... Reality stability <span class="text-green-400">RESTORED</span>. Standing by for multiverse coordinates scanning.`,
          "System rebooted. Reality stability restored. Awaiting scanning."
        );
      }
    }, 800);
  };

  /**
   * Sound controls
   */
  const toggleMute = () => {
    if (audioRef.current) {
      const muted = audioRef.current.toggleMute();
      setIsMuted(muted);
    }
  };

  /**
   * Handles user chat input queries into the neural assistant terminal
   */
  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !aiRef.current) return;

    const query = chatInput.trim().toLowerCase();
    setChatInput('');

    // Print query on screen
    const termEl = document.getElementById('ai-neural-terminal');
    if (termEl) {
      termEl.innerHTML += `<div class="text-white font-semibold mt-1 font-mono">> ${chatInput}</div>`;
      termEl.scrollTop = termEl.scrollHeight;
    }

    if (audioRef.current) audioRef.current.playClick();

    // Contextual matching responses
    let answerText = '';
    let speechText = '';

    if (query.includes('status') || query.includes('timeline') || query.includes('health')) {
      answerText = `Timeline health sits at <span class="text-primary">${metrics.timelineHealth}%</span>. Reality density: <span class="text-accent">${metrics.realityStability}%</span>. Paradox probability remains at <span class="text-yellow-400">${metrics.paradoxIndex}%</span>.`;
      speechText = `Our current timeline health is ${metrics.timelineHealth} percent, with a paradox index of ${metrics.paradoxIndex} percent.`;
    } else if (query.includes('earth-482') || query.includes('current earth') || query.includes('location')) {
      answerText = `Earth-482 is an anomalous multiverse node drifting <span class="text-red-400 font-mono">4.2 Light Years</span> from native coordinates. Highly volatile core.`;
      speechText = `We are currently stuck on Earth 4 8 2. It is highly volatile and drifting away from your native anchor.`;
    } else if (query.includes('earth-001') || query.includes('home') || query.includes('original')) {
      answerText = `Earth-001 is your native spacetime coordinate. Stable gravitational grid, standard timeline security. Exact anchor point.`;
      speechText = `Earth 0 0 1 is your native home coordinate. It is perfectly stable. We must return there immediately.`;
    } else if (query.includes('portal') || query.includes('how to return') || query.includes('warp')) {
      answerText = `The quantum portal routes energy fields along Planck frequencies to bend spacetime. Click <span class="text-green-400">RETURN HOME</span> to establish localized wormhole.`;
      speechText = `The portal bends space time using Planck frequencies. Click Return Home to activate it.`;
    } else if (query.includes('who are you') || query.includes('ai') || query.includes('name')) {
      answerText = `I am EarthSync Neural OS, an artificial intelligence designed to govern reality anchoring and safeguard timeline integrity.`;
      speechText = `I am EarthSync Neural OS, your artificial intelligence guardian.`;
    } else if (query.includes('hello') || query.includes('hi') || query.includes('welcome')) {
      answerText = `Greetings, Agent. Type a query or initiate multiversal coordinates scanning using the bottom array.`;
      speechText = `Greetings, Agent. Ready to assist.`;
    } else {
      answerText = `Query received. Analysing neural telemetry... Index: <span class="text-primary font-mono">${(Math.random() * 1000).toFixed(0)}</span>. No paradox detected on this topic.`;
      speechText = `Query processed. Telemetry is secure.`;
    }

    setTimeout(() => {
      if (aiRef.current) {
        aiRef.current.report(
          `<span class="text-primary font-bold">AI COGNITION:</span> ${answerText}`,
          speechText
        );
      }
    }, 500);
  };

  return (
    <div id="earthsync-root-wrapper" className="relative w-screen h-screen bg-slate-950 overflow-hidden text-slate-100 font-sans scanline-bg select-none">
      
      {/* 2D Particles backdrop */}
      <canvas ref={backgroundCanvasRef} id="bg-particle-canvas" className="absolute inset-0 pointer-events-none z-0"></canvas>

      {/* --- 1. SYSTEM BOOT SCREEN --- */}
      {systemState === 'boot' && (
        <div className="absolute inset-0 bg-slate-950/95 flex flex-col items-center justify-center z-[999] p-6 text-center select-none backdrop-blur-md">
          <div className="max-w-md w-full flex flex-col items-center gap-6 p-8 border border-cyan-500/30 bg-slate-900/80 rounded-lg shadow-2xl shadow-cyan-950/40 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-cyan-500"></div>
            
            <div className="p-4 bg-cyan-505/10 rounded-full border border-cyan-500/20 animate-pulse text-cyan-400">
              <Compass className="w-12 h-12" />
            </div>

            <div className="flex flex-col gap-1">
              <h1 className="text-3xl font-extrabold font-mono tracking-widest text-cyan-400 glow-text-cyan">EARTHSYNC</h1>
              <p className="text-[10px] uppercase tracking-[0.25em] text-cyan-500 font-semibold">AI Powered Multiverse Recovery System</p>
            </div>

            <p className="text-xs text-slate-400 font-mono leading-relaxed max-w-sm">
              WARNING: Local timeline stability is fluctuating. Anchoring nodes require manual neural binding. Click below to initialize quantum orchestrator.
            </p>

            <button 
              id="boot-engage-btn"
              onClick={handleSystemBoot}
              className="group flex items-center justify-center gap-3 px-8 py-4 bg-cyan-550 border border-cyan-400 hover:bg-cyan-400 text-slate-950 font-bold font-mono text-sm tracking-widest uppercase rounded cursor-pointer transition-all duration-300 shadow-lg shadow-cyan-950/50 hover:shadow-cyan-400/40"
            >
              <Power className="w-4 h-4 text-slate-950 animate-spin group-hover:rotate-180 transition-all" />
              Engage Orchestrator
            </button>

            <div className="flex justify-between items-center w-full border-t border-slate-800 pt-4 text-[9px] font-mono text-slate-500">
              <span>SECURE PROTOCOL SHA-256</span>
              <span>v2.4.0-STANDBY</span>
            </div>
          </div>
        </div>
      )}

      {/* --- 2. SYSTEM LOADING BOOT SCREEN --- */}
      {systemState === 'loading' && (
        <div className="absolute inset-0 bg-slate-950 flex flex-col items-center justify-center z-[999] p-6 select-none">
          <div className="max-w-xl w-full flex flex-col gap-6">
            <div className="flex justify-between items-end font-mono text-xs text-cyan-400">
              <div className="flex items-center gap-2">
                <RefreshCw className="w-4 h-4 animate-spin text-cyan-400" />
                <span className="font-bold">SYSTEM INITIALIZING: {bootProgress}%</span>
              </div>
              <span>ORACLE NETWORK ENGINE</span>
            </div>

            {/* Progress loading bar */}
            <div className="w-full h-2 bg-slate-900 border border-cyan-500/20 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-cyan-600 to-cyan-400 transition-all duration-100 ease-out shadow-[0_0_10px_#00f0ff]"
                style={{ width: `${bootProgress}%` }}
              ></div>
            </div>

            {/* Digital boot log printer terminal */}
            <div ref={terminalScrollRef} className="h-48 border border-slate-800 bg-black/70 rounded p-4 font-mono text-[10px] text-cyan-500/80 overflow-y-auto flex flex-col gap-1 shadow-inner leading-relaxed">
              {bootLogs.map((log, idx) => (
                <div key={idx} className="flex gap-2">
                  <span className="opacity-50">[{new Date().toLocaleTimeString()}]</span>
                  <span>{log}</span>
                </div>
              ))}
              <div className="terminal-cursor"></div>
            </div>
          </div>
        </div>
      )}

      {/* --- 3. CORE MULTIVERSE HUD INTERFACE --- */}
      <div className="relative w-full h-full flex flex-col z-10 select-none">
        
        {/* TOP SYSTEM NAV HEADER */}
        <header className="h-16 border-b border-white/5 bg-slate-950/70 backdrop-blur-md px-6 flex justify-between items-center relative shrink-0">
          <div className="flex items-center gap-4">
            <div className="p-2 bg-primary/10 border border-primary/20 rounded text-primary">
              <Compass className="w-5 h-5 animate-spin" />
            </div>
            <div className="flex flex-col">
              <span className="font-mono text-md font-extrabold tracking-wider text-primary glow-text-cyan">EARTHSYNC</span>
              <span className="text-[8px] uppercase tracking-widest text-slate-400">AI Powered Multiverse Recovery System</span>
            </div>
          </div>

          {/* Central emergency ticking bar */}
          {systemState === 'emergency' && (
            <div className="absolute left-1/2 -translate-x-1/2 top-0 h-full flex items-center justify-center gap-4 animate-pulse">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              <div className="flex flex-col items-center">
                <span className="font-mono text-red-500 font-bold text-xs tracking-wider">COLLAPSE COUNTDOWN</span>
                <span className="font-mono text-lg font-black text-red-400 tracking-widest">{timerDisplay}</span>
              </div>
              <AlertTriangle className="w-5 h-5 text-red-500" />
            </div>
          )}

          <div className="flex items-center gap-6">
            <div className="flex flex-col items-end font-mono text-[10px] text-slate-400">
              <span className="text-primary font-bold">SYSTEM TIME UTC</span>
              <span>{utcTime}</span>
            </div>

            <div className="flex items-center gap-3">
              <button 
                onClick={toggleMute}
                className="p-2.5 bg-slate-900 border border-white/5 hover:border-primary/30 rounded cursor-pointer text-slate-400 hover:text-primary transition-all shadow-md"
                title={isMuted ? 'Unmute Systems' : 'Mute Systems'}
              >
                {isMuted ? <VolumeX className="w-4 h-4 text-red-500" /> : <Volume2 className="w-4 h-4 text-primary" />}
              </button>

              <div className="h-8 w-px bg-white/10"></div>

              <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900/80 border border-white/5 rounded text-[10px] font-mono">
                <div id="hud-status-bar" className="w-2 h-2 rounded-full bg-cyan-500 shadow-[0_0_8px_#00f0ff]"></div>
                <span className="text-slate-300 font-semibold">SECURE // ACTIVE</span>
              </div>
            </div>
          </div>
        </header>

        {/* MAIN HUD VIEWER GRID */}
        <main className="grow flex p-6 gap-6 overflow-hidden min-h-0 relative">
          
          {/* Warning popup stack container overlay */}
          <div id="warning-popup-container" className="absolute inset-0 pointer-events-none z-50 overflow-hidden px-10 py-16"></div>

          {/* LEFT PANEL: NEURAL AI TERMINAL */}
          <section className="w-[380px] shrink-0 flex flex-col gap-6 min-h-0">
            <div className="grow neon-panel neon-panel-primary rounded-lg p-5 flex flex-col gap-4 min-h-0">
              
              {/* Panel Header */}
              <div className="flex justify-between items-center border-b border-white/10 pb-3">
                <div className="flex items-center gap-2 font-mono text-xs text-primary font-bold">
                  <Terminal className="w-4 h-4 text-primary" />
                  <span>NEURAL OS TERMINAL</span>
                </div>
                <span className="text-[8px] font-mono opacity-50 px-2 py-0.5 border border-white/10 rounded">COGNITIVE_V3</span>
              </div>

              {/* Typed Log Container */}
              <div className="grow border border-slate-900 bg-black/60 rounded p-4 overflow-y-auto select-text">
                <div id="ai-neural-terminal" className="terminal-cursor font-mono text-xs text-primary/95 h-full overflow-y-auto leading-relaxed select-text flex flex-col gap-3">
                  {/* Vanilla terminal prints here */}
                </div>
              </div>

              {/* Chat Input form */}
              <form onSubmit={handleChatSubmit} className="flex gap-2 relative border-t border-white/5 pt-3">
                <input 
                  type="text" 
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Query Neural Intelligence (e.g. status, portal)..."
                  className="grow px-3 py-2 bg-black/80 border border-white/10 focus:border-primary/60 text-xs font-mono text-primary placeholder-slate-600 rounded outline-none shadow-inner transition-all"
                />
                <button 
                  type="submit"
                  className="px-3.5 py-2 bg-slate-900 hover:bg-primary border border-white/10 text-primary hover:text-slate-950 rounded cursor-pointer shadow transition-all"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>

            {/* Quick manual hints */}
            <div className="p-4 neon-panel rounded-lg flex gap-3 text-slate-400 leading-relaxed font-mono text-[9px] shrink-0">
              <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <div>
                <span className="text-primary font-bold">SHORTCUT TIPS:</span> Type <span className="text-white">'portal'</span> to learn how space warping works, or input the legendary <span className="text-green-400">Konami code</span> on your keyboard to secure peak parallel reality stability coordinates.
              </div>
            </div>
          </section>

          {/* CENTER PANEL: THREE_JS EARTH VIEWPORT */}
          <section className="grow neon-panel neon-panel-primary rounded-lg relative overflow-hidden flex flex-col">
            
            {/* Viewport overlay watermarks */}
            <div className="absolute top-4 left-4 z-20 flex gap-2 pointer-events-none font-mono text-[9px] text-slate-500">
              <div className="flex items-center gap-1.5 px-2 py-0.5 bg-black/50 border border-white/5 rounded">
                <Orbit className="w-3 h-3 text-primary animate-spin" />
                <span>MULTIVERSE FOCUS: 3.50.12</span>
              </div>
              <div className="flex items-center gap-1.5 px-2 py-0.5 bg-black/50 border border-white/5 rounded">
                <Radio className="w-3 h-3 text-primary animate-pulse" />
                <span>BEAM STABILITY: NOMINAL</span>
              </div>
            </div>

            <div className="absolute top-4 right-4 z-20 pointer-events-none font-mono text-[10px] text-slate-400 flex flex-col items-end">
              <span className="text-primary font-bold">GRID CALIBRATION</span>
              <span>AZIMUTH: 184.22</span>
              <span>ELEVATION: -12.91</span>
            </div>

            {/* Scanning beam line overlay */}
            {systemState === 'scanning' && (
              <div className="scanning-beam"></div>
            )}

            {/* Three.js viewport container */}
            <div ref={threeContainerRef} id="three-canvas-container" className="w-full h-full relative cursor-grab active:cursor-grabbing z-10 bg-slate-950/20"></div>

            {/* HUD Central overlay circle overlay */}
            <div className="absolute inset-0 pointer-events-none border border-primary/5 rounded-lg flex items-center justify-center z-10">
              {/* Outer compass grid markers */}
              <div className="w-72 h-72 rounded-full border border-primary/10 relative animate-spin [animation-duration:120s]">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-primary/60 rounded-full"></div>
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-primary/60 rounded-full"></div>
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-primary/60 rounded-full"></div>
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-primary/60 rounded-full"></div>
              </div>
            </div>
          </section>

          {/* RIGHT PANEL: SYSTEM DIAGNOSTICS & METRICS */}
          <section className="w-[360px] shrink-0 flex flex-col gap-6 min-h-0 font-mono">
            
            <div className="grow neon-panel neon-panel-primary rounded-lg p-5 flex flex-col gap-6 min-h-0 overflow-y-auto">
              
              {/* Panel Header */}
              <div className="flex justify-between items-center border-b border-white/10 pb-3">
                <div className="flex items-center gap-2 text-xs text-primary font-bold">
                  <Activity className="w-4 h-4 text-primary" />
                  <span>SYSTEM DIAGNOSTICS</span>
                </div>
                <span className="text-[8px] opacity-50 px-2 py-0.5 border border-white/10 rounded">QUANTUM_DECAY</span>
              </div>

              {/* CIRCULAR GAUGES */}
              <div className="grid grid-cols-2 gap-4">
                
                {/* Gauge A: Timeline Health */}
                <div className="flex flex-col items-center gap-2 p-3 border border-white/5 bg-slate-900/40 rounded-lg text-center">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Timeline Health</span>
                  <div className="relative w-24 h-24 flex items-center justify-center">
                    <svg className="w-full h-full -rotate-90">
                      {/* Grey background circle */}
                      <circle cx="48" cy="48" r="40" fill="transparent" stroke="rgba(255, 255, 255, 0.05)" strokeWidth="6" />
                      {/* Active green circle path */}
                      <circle 
                        id="gauge-health"
                        cx="48" cy="48" r="40" 
                        fill="transparent" 
                        stroke={systemState === 'emergency' ? '#ff1e2e' : '#00f0ff'}
                        strokeWidth="6" 
                        strokeDasharray="251.2" 
                        strokeDashoffset="0"
                        className="gauge-circle shadow-[0_0_10px_rgba(0,240,255,0.5)]"
                      />
                    </svg>
                    <span id="hud-health-txt" className="absolute text-sm font-black tracking-tighter">100%</span>
                  </div>
                </div>

                {/* Gauge B: Reality Stability */}
                <div className="flex flex-col items-center gap-2 p-3 border border-white/5 bg-slate-900/40 rounded-lg text-center">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Reality Density</span>
                  <div className="relative w-24 h-24 flex items-center justify-center">
                    <svg className="w-full h-full -rotate-90">
                      {/* Grey background circle */}
                      <circle cx="48" cy="48" r="40" fill="transparent" stroke="rgba(255, 255, 255, 0.05)" strokeWidth="6" />
                      {/* Active purple circle path */}
                      <circle 
                        id="gauge-stability"
                        cx="48" cy="48" r="40" 
                        fill="transparent" 
                        stroke={systemState === 'emergency' ? '#ff7a00' : '#8a2be2'} 
                        strokeWidth="6" 
                        strokeDasharray="251.2" 
                        strokeDashoffset="0"
                        className="gauge-circle"
                      />
                    </svg>
                    <span id="hud-stability-txt" className="absolute text-sm font-black tracking-tighter">100%</span>
                  </div>
                </div>

              </div>

              {/* TECHNICAL METRICS LIST */}
              <div className="flex flex-col gap-3">
                
                <div className="flex justify-between items-center p-2.5 border border-white/5 bg-slate-900/20 rounded text-xs">
                  <span className="text-slate-500 font-bold uppercase tracking-wider">Current Earth Sector</span>
                  <span id="hud-current-earth" className="font-extrabold text-primary text-right">Earth-001</span>
                </div>

                <div className="flex justify-between items-center p-2.5 border border-white/5 bg-slate-900/20 rounded text-xs">
                  <span className="text-slate-500 font-bold uppercase tracking-wider">Original Anchor Home</span>
                  <span id="hud-original-earth" className="font-extrabold text-green-400 text-right">Earth-001</span>
                </div>

                <div className="flex justify-between items-center p-2.5 border border-white/5 bg-slate-900/20 rounded text-xs">
                  <span className="text-slate-500 font-bold uppercase tracking-wider">Quantum Space Drift</span>
                  <span id="hud-drift-txt" className="font-extrabold text-primary text-right">0.0004 LY</span>
                </div>

                <div className="flex justify-between items-center p-2.5 border border-white/5 bg-slate-900/20 rounded text-xs">
                  <span className="text-slate-500 font-bold uppercase tracking-wider">Paradox Probability</span>
                  <span id="hud-paradox-txt" className="font-extrabold text-yellow-400 text-right">0%</span>
                </div>

                <div className="flex justify-between items-center p-2.5 border border-white/5 bg-slate-900/20 rounded text-xs">
                  <span className="text-slate-500 font-bold uppercase tracking-wider">Active Parallel Universes</span>
                  <span id="hud-universes-txt" className="font-extrabold text-primary text-right">482093</span>
                </div>

              </div>

              {/* Holographic matrix signal chart wrapper */}
              <div className="p-3 border border-white/5 bg-black/40 rounded flex flex-col gap-2 relative h-28 shrink-0">
                <span className="text-[8px] text-slate-500 font-bold uppercase tracking-widest">Quantum Resonance wave</span>
                
                {/* SVG Live cyber grid waves */}
                <div className="w-full h-full relative overflow-hidden flex items-end">
                  <svg className="w-full h-16 text-primary/40 opacity-80" viewBox="0 0 200 40">
                    <path 
                      fill="none" 
                      stroke="currentColor" 
                      strokeWidth="1.5" 
                      d="M0 20 Q20 5 40 20 T80 20 T120 20 T160 20 T200 20" 
                      className={systemState === 'emergency' ? 'stroke-red-500/80 animate-pulse' : 'animate-pulse'}
                    />
                    <path 
                      fill="none" 
                      stroke="currentColor" 
                      strokeWidth="1.0" 
                      d="M0 20 Q20 35 40 20 T80 20 T120 20 T160 20 T200 20" 
                      className={systemState === 'emergency' ? 'stroke-orange-500/50' : 'stroke-accent/50'}
                    />
                  </svg>
                  <div className="absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-slate-950 pointer-events-none"></div>
                </div>
              </div>

            </div>

          </section>

        </main>

        {/* BOTTOM TIMELINE OPERATIONS CONTROL CENTER */}
        <footer className="h-24 border-t border-white/5 bg-slate-950/70 backdrop-blur-md px-6 flex justify-between items-center relative shrink-0">
          <div className="flex flex-col font-mono text-[10px] text-slate-400 gap-1">
            <div className="flex items-center gap-1.5 text-primary">
              <Radio className="w-3.5 h-3.5 animate-pulse" />
              <span className="font-bold">TELEMETRY SYSTEM FEED</span>
            </div>
            <span>PORT_CONNECTION: SECURED AT ADDR 0.0.0.0:3000</span>
          </div>

          {/* MAIN OPERATIONAL TRIGGERS BAR */}
          <div className="flex items-center gap-4">
            
            {/* 1. STANDBY ACTION */}
            {systemState === 'dashboard' && (
              <button 
                onClick={handleInitiateScan}
                className="px-10 py-4 bg-primary text-slate-950 hover:bg-white border border-primary font-bold font-mono text-sm tracking-widest uppercase rounded cursor-pointer transition-all duration-300 shadow-[0_0_15px_var(--color-primary-glow)] hover:shadow-[0_0_30px_rgba(255,255,255,0.4)] flex items-center gap-2"
              >
                <Compass className="w-4 h-4 text-slate-950" />
                Initiate Signature Scan
              </button>
            )}

            {/* 2. SCAN ACTIVE BLOCKER */}
            {systemState === 'scanning' && (
              <button 
                disabled
                className="px-10 py-4 bg-slate-900 text-slate-500 border border-slate-800 rounded font-mono text-xs uppercase tracking-widest animate-pulse flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4 animate-spin text-slate-500" />
                Synchronizing Dimensional Nodes...
              </button>
            )}

            {/* 3. EMERGENCY RED-ALERT CRITICAL ACTIONS */}
            {systemState === 'emergency' && (
              <div className="flex gap-4">
                <button 
                  onClick={handleReturnHome}
                  className="px-8 py-4 bg-green-500 hover:bg-green-400 text-slate-950 border border-green-500 hover:border-green-400 font-extrabold font-mono text-xs tracking-wider uppercase rounded cursor-pointer transition-all duration-300 shadow-[0_0_15px_rgba(34,197,94,0.4)] hover:shadow-[0_0_30px_rgba(34,197,94,0.6)] flex items-center gap-2"
                >
                  <CheckCircle className="w-4 h-4" />
                  RETURN HOME (STABILIZE PORTAL)
                </button>

                <button 
                  onClick={handleIgnoreWarning}
                  className="px-8 py-4 bg-slate-900 border border-red-500 hover:bg-red-950 text-red-500 hover:text-red-400 font-extrabold font-mono text-xs tracking-wider uppercase rounded cursor-pointer transition-all duration-300 flex items-center gap-2"
                >
                  <AlertTriangle className="w-4 h-4 animate-pulse" />
                  IGNORE WARNING (LOCKDOWN)
                </button>
              </div>
            )}

          </div>

          <div className="flex items-center gap-4 font-mono text-[9px] text-slate-500">
            <span>PLATFORM: CODESPACE CANVAS</span>
            <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></div>
          </div>
        </footer>

      </div>

      {/* --- 4. SUCCESS ENDING CARD SCREEN --- */}
      {systemState === 'success' && (
        <div className="absolute inset-0 bg-slate-950/95 flex flex-col items-center justify-center z-[999] p-6 text-center select-none backdrop-blur-lg">
          <div className="max-w-md w-full flex flex-col items-center gap-6 p-8 border border-green-500 bg-slate-900/90 rounded-lg shadow-2xl shadow-green-950/40 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-green-500 shadow-[0_0_15px_#22c55e]"></div>
            
            <div className="p-4 bg-green-500/10 rounded-full border border-green-500/20 text-green-400">
              <CheckCircle className="w-12 h-12" />
            </div>

            <div className="flex flex-col gap-1">
              <h2 className="text-2xl font-extrabold font-mono tracking-widest text-green-400">WELCOME HOME, AGENT</h2>
              <p className="text-[10px] uppercase tracking-[0.25em] text-green-500 font-semibold">Timeline Anchor Restored</p>
            </div>

            <div className="w-full border-y border-slate-800 py-4 flex flex-col gap-2 font-mono text-[10px] text-slate-400 text-left">
              <div className="flex justify-between"><span>Native Location:</span> <span className="text-white">Earth-001</span></div>
              <div className="flex justify-between"><span>Reality Stability:</span> <span className="text-green-400">100% (STABLE)</span></div>
              <div className="flex justify-between"><span>Timeline Integrity:</span> <span className="text-green-400">1.0000 DELTA</span></div>
              <div className="flex justify-between"><span>Active Spacetime Paradoxes:</span> <span className="text-white">0</span></div>
            </div>

            <p className="text-xs text-slate-400 font-mono leading-relaxed max-w-sm">
              The localized Planck quantum wormhole collapsed safely behind your passage. Reality parameters are perfectly synchronized. Mission accomplished.
            </p>

            <button 
              onClick={handleRestart}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-green-500 text-slate-950 border border-green-400 hover:bg-white font-bold font-mono text-xs tracking-widest uppercase rounded cursor-pointer transition-all duration-300 shadow-md"
            >
              <RefreshCw className="w-4 h-4 text-slate-950 animate-spin" />
              Restart Simulation
            </button>
          </div>
        </div>
      )}

      {/* --- 5. FAILURE ENDING CARD SCREEN --- */}
      {systemState === 'failure' && (
        <div className="absolute inset-0 bg-black flex flex-col items-center justify-center z-[999] p-6 text-center select-none">
          <div className="max-w-md w-full flex flex-col items-center gap-6 p-8 border border-red-600 bg-red-950/30 rounded-lg shadow-2xl shadow-red-950/60 relative overflow-hidden backdrop-blur-md">
            <div className="absolute top-0 left-0 w-full h-1 bg-red-600 shadow-[0_0_15px_#dc2626]"></div>
            
            <div className="p-4 bg-red-600/10 rounded-full border border-red-600/20 text-red-500 animate-pulse">
              <AlertTriangle className="w-12 h-12" />
            </div>

            <div className="flex flex-col gap-1">
              <h2 className="text-2xl font-black font-mono tracking-widest text-red-500 glitch-text" data-text="TIMELINE COLLAPSED">TIMELINE COLLAPSED</h2>
              <p className="text-[10px] uppercase tracking-[0.25em] text-red-400 font-semibold">Multiverse Paradox Cascade</p>
            </div>

            <div className="w-full border-y border-red-500/20 py-4 flex flex-col gap-2 font-mono text-[10px] text-red-400 text-left">
              <div className="flex justify-between"><span>Last Coordinate:</span> <span className="text-white">Earth-482</span></div>
              <div className="flex justify-between"><span>Reality Stability:</span> <span className="text-red-500 font-bold">0% (COLLAPSED)</span></div>
              <div className="flex justify-between"><span>Estimated Casualties:</span> <span className="text-white">8,421,093,522</span></div>
              <div className="flex justify-between"><span>Timeline Status:</span> <span className="text-red-500 font-bold">VORTEX FRACTURE</span></div>
            </div>

            <p className="text-xs text-slate-500 font-mono leading-relaxed max-w-sm">
              Spacetime parameters breached critical limits. The local dimensional pocket has shattered. Multiverse timeline stability has decreased by 98%.
            </p>

            <button 
              onClick={handleRestart}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-red-600 border border-red-500 hover:bg-white text-white hover:text-slate-950 font-bold font-mono text-xs tracking-widest uppercase rounded cursor-pointer transition-all duration-300 shadow-md shadow-red-950/50"
            >
              <RefreshCw className="w-4 h-4" />
              Reboot Simulation
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
