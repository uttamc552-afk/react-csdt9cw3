import React from 'react';
import { useState, useEffect, useCallback } from "react";

const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Creepster&family=Special+Elite&family=Share+Tech+Mono&display=swap');`;

const CSS = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #000; }
  :root { --blood: #8b0000; --dim: #1a0000; --text: #e8d5b7; --accent: #c0392b; }
  @keyframes flicker { 0%,100%{opacity:1} 92%{opacity:1} 93%{opacity:0.3} 94%{opacity:1} 96%{opacity:0.7} 97%{opacity:1} }
  @keyframes fadeIn { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
  @keyframes scanlines { 0%{transform:translateY(0)} 100%{transform:translateY(4px)} }
  @keyframes bloodDrip { 0%{height:0;opacity:1} 100%{height:80px;opacity:0.6} }
  @keyframes glitch { 0%,100%{clip-path:inset(0)} 20%{clip-path:inset(30% 0 50% 0);transform:translateX(-4px)} 40%{clip-path:inset(60% 0 10% 0);transform:translateX(4px)} 60%{clip-path:inset(10% 0 80% 0);transform:translateX(-2px)} 80%{clip-path:inset(50% 0 30% 0);transform:translateX(2px)} }
  @keyframes pulse { 0%,100%{box-shadow:0 0 10px #8b000055} 50%{box-shadow:0 0 40px #8b000099,0 0 80px #8b000033} }
  @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }
  @keyframes shake { 0%,100%{transform:translate(0)} 25%{transform:translate(-3px,2px)} 75%{transform:translate(3px,-2px)} }
  @keyframes float { 0%,100%{transform:translateY(0px)} 50%{transform:translateY(-8px)} }
  @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
`;

const SCENE_THEMES = {
  opening:    { bg: "radial-gradient(ellipse at center, #0a0000 0%, #000 100%)" },
  tension:    { bg: "radial-gradient(ellipse at 30% 70%, #0d0005 0%, #000 100%)" },
  scare:      { bg: "radial-gradient(ellipse at 70% 30%, #1a0000 0%, #050000 100%)" },
  climax:     { bg: "radial-gradient(ellipse at center, #1a0000 0%, #000 100%)" },
  resolution: { bg: "radial-gradient(ellipse at center, #000005 0%, #000 100%)" },
  default:    { bg: "radial-gradient(ellipse at center, #0a0000 0%, #000 100%)" },
};

const HORROR_ICONS = ["☠","🩸","👁","🕯","🌑","🕸","💀","🔮"];

function BloodDrips({ count = 5 }) {
  return (
    <div style={{ position:"absolute", top:0, left:0, width:"100%", pointerEvents:"none", zIndex:2 }}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} style={{
          position:"absolute", top:0, left:`${10 + i*18}%`, width:"3px",
          background:"linear-gradient(to bottom, #8b0000, #c0392b88)",
          borderRadius:"0 0 3px 3px",
          animation:`bloodDrip ${1.2 + i*0.3}s ease-in ${i*0.2}s forwards`,
          height:0,
        }} />
      ))}
    </div>
  );
}

function StaticOverlay() {
  return (
    <div style={{
      position:"absolute", inset:0, zIndex:3, pointerEvents:"none",
      background:"repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px)",
      animation:"scanlines 0.1s linear infinite", mixBlendMode:"overlay",
    }} />
  );
}

function SceneCard({ scene, index, isActive, onClick }) {
  return (
    <div onClick={onClick} style={{
      cursor:"pointer", padding:"10px 14px", borderRadius:"6px",
      border:`1px solid ${isActive ? "#8b0000" : "#1a0000"}`,
      background: isActive ? "#1a000080" : "#0a000060",
      animation: isActive ? "pulse 2s infinite" : "none",
      transition:"all 0.3s", marginBottom:"8px",
    }}>
      <div style={{ display:"flex", alignItems:"center", gap:"8px" }}>
        <span style={{ color:"#8b0000", fontFamily:"Share Tech Mono", fontSize:"11px" }}>
          {String(index+1).padStart(2,"0")}
        </span>
        <span style={{ color:"#c0392b", fontFamily:"Share Tech Mono", fontSize:"10px", textTransform:"uppercase" }}>
          [{scene.type || "scene"}]
        </span>
        <span style={{ color: isActive ? "#e8d5b7" : "#7a6a5a", fontFamily:"Special Elite", fontSize:"12px" }}>
          {scene.title}
        </span>
      </div>
    </div>
  );
}

function VideoPlayer({ scene, sceneIndex, total, onNext, onPrev, onRestart, isPlaying, setIsPlaying }) {
  const theme = SCENE_THEMES[scene.type] || SCENE_THEMES.default;
  const [displayText, setDisplayText] = useState("");
  const [charIndex, setCharIndex] = useState(0);
  const [showActions, setShowActions] = useState(false);
  const fullText = scene.narration || scene.description || "";
  const isScare = scene.type === "scare" || scene.type === "climax";

  useEffect(() => {
    setDisplayText(""); setCharIndex(0); setShowActions(false);
  }, [sceneIndex]);

  useEffect(() => {
    if (!isPlaying) return;
    if (charIndex >= fullText.length) { setShowActions(true); return; }
    const speed = scene.type === "scare" ? 25 : scene.type === "tension" ? 50 : 40;
    const timer = setTimeout(() => {
      setDisplayText(fullText.slice(0, charIndex+1));
      setCharIndex(c => c+1);
    }, speed);
    return () => clearTimeout(timer);
  }, [charIndex, isPlaying, fullText, sceneIndex]);

  return (
    <div style={{
      width:"100%", aspectRatio:"16/9", borderRadius:"8px",
      border:"2px solid #1a0000", background: theme.bg,
      position:"relative", overflow:"hidden",
      animation: isScare ? "shake 0.15s linear infinite" : "flicker 8s infinite",
      boxShadow:"0 0 60px #8b000044, inset 0 0 40px #00000066",
    }}>
      <StaticOverlay />
      <div style={{ position:"absolute", inset:0, zIndex:1, pointerEvents:"none",
        background:"radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.85) 100%)" }} />
      {isScare && <BloodDrips count={6} />}
      <div style={{ position:"absolute", top:"14px", left:"14px", zIndex:10, display:"flex", gap:"8px" }}>
        <span style={{ background:"#8b000099", color:"#e8d5b7", padding:"2px 8px",
          fontFamily:"Share Tech Mono", fontSize:"11px", borderRadius:"3px", border:"1px solid #8b0000" }}>
          {String(sceneIndex+1).padStart(2,"0")} / {String(total).padStart(2,"0")}
        </span>
        <span style={{ background:"#0a000099", color:"#c0392b", padding:"2px 8px",
          fontFamily:"Share Tech Mono", fontSize:"11px", borderRadius:"3px",
          border:"1px solid #3d0000", textTransform:"uppercase" }}>
          {scene.type || "scene"}
        </span>
      </div>
      <div style={{ position:"absolute", top:"14px", right:"14px", zIndex:10, display:"flex", alignItems:"center", gap:"5px" }}>
        <div style={{ width:"8px", height:"8px", borderRadius:"50%", background:"#c0392b",
          animation: isPlaying ? "blink 1s infinite" : "none" }} />
        <span style={{ fontFamily:"Share Tech Mono", fontSize:"11px", color:"#c0392b" }}>
          {isPlaying ? "REC" : "RUKA HUA"}
        </span>
      </div>
      <div style={{ position:"absolute", top:"50%", left:"50%", transform:"translate(-50%,-60%)", zIndex:10, textAlign:"center", width:"90%" }}>
        <div style={{ fontFamily:"Creepster", fontSize:"clamp(16px,3vw,30px)", color:"#e8d5b7",
          textShadow:"0 0 20px #8b0000, 0 0 40px #8b000066",
          animation: isScare ? "glitch 0.3s infinite" : "float 4s ease-in-out infinite",
          marginBottom:"16px", letterSpacing:"2px" }}>
          {HORROR_ICONS[sceneIndex % HORROR_ICONS.length]} {scene.title}
        </div>
        <div style={{ fontFamily:"Special Elite", fontSize:"clamp(11px,1.4vw,14px)",
          color:"#c8b89a", lineHeight:1.7, maxWidth:"520px", margin:"0 auto",
          textShadow:"0 0 10px #00000088", minHeight:"70px" }}>
          {displayText}
          {charIndex < fullText.length && isPlaying && (
            <span style={{ animation:"blink 0.7s infinite", color:"#8b0000" }}>█</span>
          )}
        </div>
      </div>
      {scene.dialogue && showActions && (
        <div style={{ position:"absolute", bottom:"70px", left:"10%", right:"10%", zIndex:10,
          background:"#00000099", border:"1px solid #3d0000", borderRadius:"4px",
          padding:"10px 16px", animation:"fadeIn 0.5s ease" }}>
          <div style={{ fontFamily:"Share Tech Mono", fontSize:"10px", color:"#8b0000", marginBottom:"4px" }}>
            {scene.character || "ANJAAN"} ▸
          </div>
          <div style={{ fontFamily:"Special Elite", fontSize:"clamp(10px,1.2vw,13px)", color:"#e8d5b7", fontStyle:"italic" }}>
            "{scene.dialogue}"
          </div>
        </div>
      )}
      <div style={{ position:"absolute", bottom:0, left:0, right:0, zIndex:15,
        background:"linear-gradient(transparent, #000000cc)",
        padding:"20px 16px 12px", display:"flex", alignItems:"center", gap:"10px" }}>
        <div style={{ flex:1, height:"3px", background:"#1a0000", borderRadius:"2px" }}>
          <div style={{ height:"100%", borderRadius:"2px",
            background:"linear-gradient(to right, #8b0000, #c0392b)",
            width:`${fullText.length > 0 ? (charIndex/fullText.length)*100 : 0}%`,
            transition:"width 0.1s" }} />
        </div>
        <button onClick={() => setIsPlaying(p => !p)} style={{
          background:"none", border:"1px solid #3d0000", color:"#e8d5b7",
          width:"28px", height:"28px", borderRadius:"50%", cursor:"pointer",
          fontSize:"12px", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
          {isPlaying ? "⏸" : "▶"}
        </button>
        <button onClick={onPrev} disabled={sceneIndex===0} style={{
          background:"none", border:"none", color: sceneIndex===0 ? "#2a0000" : "#8b0000",
          cursor: sceneIndex===0 ? "default" : "pointer", fontSize:"14px", flexShrink:0 }}>◀◀</button>
        <button onClick={onNext} disabled={sceneIndex===total-1} style={{
          background:"none", border:"none", color: sceneIndex===total-1 ? "#2a0000" : "#8b0000",
          cursor: sceneIndex===total-1 ? "default" : "pointer", fontSize:"14px", flexShrink:0 }}>▶▶</button>
        <button onClick={onRestart} style={{
          background:"none", border:"none", color:"#5a0000", cursor:"pointer", fontSize:"14px", flexShrink:0 }}>↺</button>
      </div>
    </div>
  );
}

export default function HorrorShorts() {
  const [script, setScript] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [currentScene, setCurrentScene] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [genre, setGenre] = useState("supernatural");
  const [customPrompt, setCustomPrompt] = useState("");

  const genres = [
    { id: "supernatural", label: "👻 Bhootiya" },
    { id: "psychological", label: "🧠 Psychological" },
    { id: "slasher", label: "🔪 Katil" },
    { id: "cosmic", label: "🌑 Andhere Ka Darr" },
    { id: "haunted", label: "🏚 Haunted Haveli" },
  ];

  const generateScript = useCallback(async () => {
    setLoading(true); setError(""); setScript(null);
    setCurrentScene(0); setIsPlaying(true);
    const prompt = `You are a Hindi horror screenplay writer. Generate a 2D animated horror short film script (4-6 scenes) in Hinglish.
${customPrompt ? `Theme/idea: "${customPrompt}".` : `Genre: ${genre} horror.`}
Respond ONLY with a JSON object. No markdown, no extra text. Format:
{
  "title": "Hinglish Story Title",
  "tagline": "Ek darawni line",
  "scenes": [
    {
      "title": "Scene ka naam",
      "type": "opening|tension|scare|climax|resolution",
      "narration": "2-3 sentences Hinglish narration.",
      "character": "CHARACTER NAAM",
      "dialogue": "Short Hinglish dialogue"
    }
  ]
}`;
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      const data = await res.json();
      const text = data.content?.map(c => c.text || "").join("") || "";
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setScript(parsed);
    } catch (e) {
      setError("Script generate nahi hua. Dobara try karo.");
    }
    setLoading(false);
  }, [genre, customPrompt]);

  const handleNext = () => { if (currentScene < (script?.scenes?.length||0)-1) { setCurrentScene(c=>c+1); setIsPlaying(true); } };
  const handlePrev = () => { if (currentScene > 0) { setCurrentScene(c=>c-1); setIsPlaying(true); } };
  const handleRestart = () => { setCurrentScene(0); setIsPlaying(true); };

  return (
    <>
      <style>{FONTS + CSS}</style>
      <div style={{ minHeight:"100vh", background:"radial-gradient(ellipse at top, #0d0000 0%, #000 60%)", color:"#e8d5b7", fontFamily:"Special Elite", padding:"20px" }}>
        <div style={{ textAlign:"center", marginBottom:"24px" }}>
          <div style={{ fontFamily:"Creepster", fontSize:"clamp(24px,5vw,50px)", color:"#e8d5b7", letterSpacing:"4px", textShadow:"0 0 20px #8b0000", animation:"flicker 6s infinite" }}>
            ☠ DARR KI DUNIYA ☠
          </div>
          <div style={{ fontFamily:"Share Tech Mono", fontSize:"11px", color:"#5a0000", letterSpacing:"3px", marginTop:"4px" }}>
            AI • GENERATED • 2D • HORROR • SHORTS
          </div>
          <div style={{ width:"100%", height:"1px", background:"linear-gradient(to right, transparent, #8b0000, transparent)", marginTop:"16px" }} />
        </div>
        <div style={{ maxWidth:"900px", margin:"0 auto", display:"flex", flexDirection:"column", gap:"20px" }}>
          <div style={{ background:"#0a000088", border:"1px solid #1a0000", borderRadius:"10px", padding:"20px" }}>
            <div style={{ fontFamily:"Share Tech Mono", fontSize:"11px", color:"#5a0000", marginBottom:"14px", letterSpacing:"2px" }}>▸ SCRIPT BANAO</div>
            <div style={{ display:"flex", flexWrap:"wrap", gap:"8px", marginBottom:"14px" }}>
              {genres.map(g => (
                <button key={g.id} onClick={() => setGenre(g.id)} style={{
                  background: genre===g.id ? "#8b000033" : "transparent",
                  border:`1px solid ${genre===g.id ? "#8b0000" : "#2a0000"}`,
                  color: genre===g.id ? "#e8d5b7" : "#5a3a2a",
                  padding:"6px 12px", borderRadius:"4px", cursor:"pointer",
                  fontFamily:"Special Elite", fontSize:"12px",
                }}>{g.label}</button>
              ))}
            </div>
            <div style={{ display:"flex", gap:"10px" }}>
              <input value={customPrompt} onChange={e => setCustomPrompt(e.target.value)}
                placeholder="Ya apna horror idea likho... (optional)"
                style={{ flex:1, background:"#05000088", border:"1px solid #1a0000", color:"#e8d5b7", padding:"10px 14px", borderRadius:"6px", fontFamily:"Special Elite", fontSize:"13px", outline:"none" }} />
              <button onClick={generateScript} disabled={loading} style={{
                background: loading ? "#2a0000" : "linear-gradient(135deg, #8b0000, #5a0000)",
                border:"1px solid #8b0000", color:"#e8d5b7", padding:"10px 20px", borderRadius:"6px",
                cursor: loading ? "not-allowed" : "pointer", fontFamily:"Creepster", fontSize:"16px", whiteSpace:"nowrap" }}>
                {loading ? "Likh raha hai..." : "🎬 Generate Karo"}
              </button>
            </div>
            {error && <div style={{ color:"#c0392b", fontFamily:"Share Tech Mono", fontSize:"12px", marginTop:"10px" }}>⚠ {error}</div>}
          </div>
          {loading && (
            <div style={{ textAlign:"center", padding:"40px" }}>
              <div style={{ fontFamily:"Creepster", fontSize:"28px", color:"#8b0000", animation:"flicker 0.5s infinite" }}>☠ ☠ ☠</div>
              <div style={{ fontFamily:"Share Tech Mono", fontSize:"12px", color:"#5a0000", marginTop:"12px" }}>TUMHARA BHAYANAK SAPNA LIKH RAHA HOON...</div>
            </div>
          )}
          {script && !loading && (
            <div style={{ animation:"fadeIn 0.6s ease" }}>
              <div style={{ marginBottom:"16px", textAlign:"center" }}>
                <div style={{ fontFamily:"Creepster", fontSize:"clamp(20px,4vw,36px)", color:"#e8d5b7", textShadow:"0 0 15px #8b0000" }}>{script.title}</div>
                <div style={{ fontFamily:"Special Elite", fontSize:"13px", color:"#8b0000", fontStyle:"italic", marginTop:"4px" }}>" {script.tagline} "</div>
              </div>
              <div style={{ display:"flex", gap:"16px", flexWrap:"wrap" }}>
                <div style={{ flex:"1 1 520px", minWidth:"280px" }}>
                  <VideoPlayer scene={script.scenes[currentScene]} sceneIndex={currentScene} total={script.scenes.length}
                    onNext={handleNext} onPrev={handlePrev} onRestart={handleRestart}
                    isPlaying={isPlaying} setIsPlaying={setIsPlaying} />
                </div>
                <div style={{ flex:"0 0 200px", minWidth:"180px" }}>
                  <div style={{ fontFamily:"Share Tech Mono", fontSize:"10px", color:"#5a0000", marginBottom:"10px" }}>▸ SCENES KI LIST</div>
                  {script.scenes.map((scene, i) => (
                    <SceneCard key={i} scene={scene} index={i} isActive={i===currentScene}
                      onClick={() => { setCurrentScene(i); setIsPlaying(true); }} />
                  ))}
                  <button onClick={generateScript} style={{ marginTop:"16px", width:"100%", background:"transparent", border:"1px solid #2a0000", color:"#5a3a2a", padding:"8px", borderRadius:"4px", cursor:"pointer", fontFamily:"Share Tech Mono", fontSize:"10px" }}>↺ NAYI KAHANI</button>
                </div>
              </div>
            </div>
          )}
          {!script && !loading && (
            <div style={{ textAlign:"center", padding:"50px 20px" }}>
              <div style={{ fontSize:"50px", animation:"float 4s ease-in-out infinite", marginBottom:"16px" }}>👁</div>
              <div style={{ fontFamily:"Creepster", fontSize:"20px", color:"#3d0000" }}>Genre choose karo aur apna darr jagao...</div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}