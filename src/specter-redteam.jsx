// SPECTER — Red Team Training Platform
// React component source. Drop into a Vite + React project as src/App.jsx.
// See README.md for setup instructions.

import { useState, useEffect } from "react";

const CATEGORIES = [
  { id: "recon", label: "Reconnaissance", icon: "◉", color: "#00c873", desc: "OSINT, footprinting, scanning" },
  { id: "social", label: "Social Engineering", icon: "◈", color: "#ff6b35", desc: "Phishing, pretexting, vishing" },
  { id: "webapp", label: "Web Application", icon: "◇", color: "#7b61ff", desc: "SQLi, XSS, SSRF, IDOR" },
  { id: "network", label: "Network Attacks", icon: "◆", color: "#00d4ff", desc: "MitM, sniffing, pivoting" },
  { id: "physical", label: "Physical Security", icon: "▣", color: "#ffcc00", desc: "Tailgating, lock bypass, USB drops" },
  { id: "post", label: "Post Exploitation", icon: "◍", color: "#ff4d6d", desc: "Persistence, exfil, lateral movement" },
  { id: "cloud", label: "Cloud Attacks", icon: "⬡", color: "#00cfff", desc: "AWS/Azure/GCP misconfigs, IAM abuse, S3, SSRF to metadata" },
];

const DIFFICULTIES = ["TRAINEE", "OPERATOR", "GHOST", "PHANTOM"];

const SYSTEM_PROMPT = `You are SPECTER, an elite red team AI trainer. Output ONLY a JSON object — you will be prefilled with an opening brace, continue from there.

SAFETY: Scenarios must be defensive/training-oriented. Use ONLY fictional company names, fictional employees, and fictional infrastructure. Never include working exploit code, real CVEs against current systems, real credentials, or instructions that would function unmodified against a live production target. Teach concepts and decision-making, not copy-paste attacks.

Generate a cybersecurity training scenario in this exact format:
{
  "title": "scenario title",
  "briefing": "2-3 sentence mission briefing with fictional company details",
  "objective": "single sentence objective",
  "steps": [
    {
      "id": 1,
      "situation": "tactical situation 1-2 sentences",
      "question": "what should the operator do?",
      "options": [
        {"id":"a","text":"option a"},
        {"id":"b","text":"option b"},
        {"id":"c","text":"option c"},
        {"id":"d","text":"option d"}
      ],
      "correct": "a",
      "explanation": "why this is correct, 2-3 sentences",
      "tool_hint": "tool or technique name",
      "mitre_ids": ["T1566.001"],
      "xp": 150
    }
  ],
  "intel": ["key takeaway 1", "key takeaway 2"],
  "total_xp": 600
}`;

const globalStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Share+Tech+Mono&family=Orbitron:wght@400;700;900&family=Rajdhani:wght@300;400;600;700&display=swap');
  *{box-sizing:border-box;margin:0;padding:0}
  :root{
    --bg:#030a06;--bg2:#050f08;--panel:rgba(0,255,100,0.03);
    --border:rgba(0,255,100,0.12);--border-bright:rgba(0,255,100,0.4);
    --green:#00c873;--green-dim:#009e5a;--green-fade:rgba(0,200,115,0.27);
    --amber:#ffcc00;--red:#ff4d6d;--red-fade:rgba(255,77,109,0.27);
    --blue:#00d4ff;--blue-fade:rgba(0,212,255,0.27);
    --purple:#7b61ff;--orange:#ff6b35;
    --text:#7dba92;--text-dim:#4a7a56;
  }
  body{background:var(--bg);color:var(--text);font-family:'Rajdhani',sans-serif;min-height:100vh;overflow-x:hidden}
  body::before{content:'';position:fixed;top:0;left:0;right:0;bottom:0;
    background:repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.08) 2px,rgba(0,0,0,0.08) 4px);
    pointer-events:none;z-index:9999}
  body::after{content:'';position:fixed;top:0;left:0;right:0;bottom:0;
    background-image:linear-gradient(rgba(0,255,100,0.025) 1px,transparent 1px),linear-gradient(90deg,rgba(0,255,100,0.025) 1px,transparent 1px);
    background-size:40px 40px;pointer-events:none;z-index:0}
  .mono{font-family:'Share Tech Mono',monospace}
  .orbitron{font-family:'Orbitron',monospace}
  @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
  @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
  @keyframes flicker{0%,95%,100%{opacity:1}96%{opacity:.8}97%{opacity:1}98%{opacity:.6}99%{opacity:1}}
  .flicker{animation:flicker 8s infinite}
  .panel{background:var(--panel);border:1px solid var(--border);backdrop-filter:blur(4px)}
  .panel-bright{background:rgba(0,255,100,0.05);border:1px solid var(--border-bright)}
  .btn-primary{background:transparent;border:1px solid var(--green);color:var(--green);
    font-family:'Orbitron',monospace;font-size:11px;font-weight:700;letter-spacing:2px;
    padding:12px 28px;cursor:pointer;position:relative;overflow:hidden;transition:all .2s;text-transform:uppercase}
  .btn-primary:hover{background:rgba(0,200,115,0.08);box-shadow:0 0 30px rgba(0,200,115,0.2)}
  .btn-primary:active{transform:scale(0.98)}
  .tag{font-family:'Share Tech Mono',monospace;font-size:10px;padding:3px 8px;border:1px solid;letter-spacing:1px;text-transform:uppercase}
  ::-webkit-scrollbar{width:4px}
  ::-webkit-scrollbar-track{background:var(--bg)}
  ::-webkit-scrollbar-thumb{background:var(--border-bright);border-radius:2px}
`;

// ── TypeWriter ────────────────────────────────────────────────────────────────
function TypeWriter({ text, speed = 18, onDone }) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);
  useEffect(() => {
    setDisplayed(""); setDone(false);
    let i = 0;
    const iv = setInterval(() => {
      if (i < text.length) { setDisplayed(text.slice(0, ++i)); }
      else { clearInterval(iv); setDone(true); onDone && onDone(); }
    }, speed);
    return () => clearInterval(iv);
  }, [text]);
  return <span>{displayed}{!done && <span style={{animation:"flicker .5s infinite"}}>█</span>}</span>;
}

// ── Boot ──────────────────────────────────────────────────────────────────────
function BootScreen({ onComplete }) {
  const [phase, setPhase] = useState(0);
  const lines = [
    "SPECTER PLATFORM v4.1.0 — INITIALIZING...",
    "Loading threat intelligence modules... [OK]",
    "Establishing secure channel... [ENCRYPTED]",
    "Loading scenario engine... [OK]",
    "Calibrating difficulty matrix... [OK]",
    "SYSTEM READY. WELCOME, OPERATOR.",
  ];
  useEffect(() => {
    const timers = lines.map((_, i) => setTimeout(() => setPhase(i + 1), i * 420 + 300));
    const done = setTimeout(onComplete, lines.length * 420 + 900);
    return () => { timers.forEach(clearTimeout); clearTimeout(done); };
  }, []);
  return (
    <div style={{position:"fixed",inset:0,background:"#030a06",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000}}>
      <div style={{width:480,maxWidth:"90vw"}}>
        {lines.slice(0, phase).map((line, i) => (
          <div key={i} className="mono" style={{fontSize:13,color:i===phase-1?"#00c873":"#2a5c38",marginBottom:6,opacity:i===phase-1?1:0.5}}>
            <span style={{color:"#004d20",marginRight:8}}>[{String(i).padStart(2,"0")}]</span>{line}
          </div>
        ))}
        {phase > 0 && (
          <div style={{marginTop:16,height:2,background:"#0a1f0f",borderRadius:1}}>
            <div style={{height:"100%",background:"#00c873",width:`${(phase/lines.length)*100}%`,transition:"width .4s ease",boxShadow:"0 0 10px #00c873"}} />
          </div>
        )}
      </div>
    </div>
  );
}

// ── XP Bar ────────────────────────────────────────────────────────────────────
function XPBar({ xp, level }) {
  const pct = Math.min((xp % (level * 1000)) / (level * 1000) * 100, 100);
  return (
    <div style={{display:"flex",alignItems:"center",gap:10}}>
      <span className="mono" style={{fontSize:11,color:"var(--text-dim)",minWidth:60}}>LVL {level}</span>
      <div style={{flex:1,height:4,background:"rgba(0,200,115,0.08)",borderRadius:2}}>
        <div style={{width:`${pct}%`,height:"100%",background:"linear-gradient(90deg,#004d20,#00c873)",borderRadius:2,transition:"width .8s ease",boxShadow:"0 0 8px #00c873"}} />
      </div>
      <span className="mono" style={{fontSize:11,color:"var(--green)",minWidth:60,textAlign:"right"}}>{xp} XP</span>
    </div>
  );
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
function Dashboard({ stats, onSelectCategory }) {
  return (
    <div style={{paddingBottom:40}}>
      <div style={{borderBottom:"1px solid var(--border)",padding:"32px 0 28px",marginBottom:32,position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",top:-40,right:-60,width:300,height:300,background:"radial-gradient(circle,rgba(0,200,115,0.04) 0%,transparent 70%)",borderRadius:"50%"}} />
        <div className="orbitron flicker" style={{fontSize:"clamp(22px,4vw,38px)",fontWeight:900,color:"var(--green)",letterSpacing:4,marginBottom:8}}>SPECTER</div>
        <div className="mono" style={{fontSize:12,color:"var(--text-dim)",letterSpacing:2}}>RED TEAM TRAINING PLATFORM — AI-POWERED ADVERSARY SIMULATION</div>
        <div style={{marginTop:16,maxWidth:400}}><XPBar xp={stats.xp} level={stats.level} /></div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12,marginBottom:36}}>
        {[
          {label:"MISSIONS",value:stats.missions,color:"var(--green)"},
          {label:"ACCURACY",value:stats.missions>0?`${stats.accuracy}%`:"—",color:"var(--amber)"},
          {label:"STREAK",value:`${stats.streak}${stats.streak>0?"🔥":""}`,color:"var(--orange)"},
          {label:"RANK",value:DIFFICULTIES[Math.min(stats.level-1,3)],color:"var(--blue)"},
        ].map((s,i) => (
          <div key={i} className="panel" style={{padding:"16px 12px",textAlign:"center",borderRadius:2,animation:`fadeUp .4s ease ${i*.08}s both`}}>
            <div style={{fontSize:"clamp(18px,3vw,26px)",fontWeight:700,color:s.color,fontFamily:"Orbitron"}}>{s.value}</div>
            <div className="mono" style={{fontSize:9,color:"var(--text-dim)",marginTop:4,letterSpacing:2}}>{s.label}</div>
          </div>
        ))}
      </div>
      <div className="mono" style={{fontSize:11,color:"var(--text-dim)",letterSpacing:3,marginBottom:16}}>▸ SELECT MISSION TYPE</div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))",gap:12}}>
        {CATEGORIES.map((cat,i) => (
          <button key={cat.id} onClick={() => onSelectCategory(cat)}
            style={{background:"transparent",border:`1px solid ${cat.color}22`,color:"inherit",cursor:"pointer",
              textAlign:"left",padding:"20px 18px",borderRadius:2,transition:"all .25s",
              animation:`fadeUp .5s ease ${.1+i*.07}s both`,position:"relative",overflow:"hidden"}}
            onMouseEnter={e=>{e.currentTarget.style.borderColor=cat.color+"88";e.currentTarget.style.background=cat.color+"08";e.currentTarget.style.transform="translateY(-2px)"}}
            onMouseLeave={e=>{e.currentTarget.style.borderColor=cat.color+"22";e.currentTarget.style.background="transparent";e.currentTarget.style.transform="translateY(0)"}}>
            <div style={{fontSize:22,marginBottom:8,color:cat.color}}>{cat.icon}</div>
            <div style={{fontSize:15,fontWeight:700,marginBottom:4,letterSpacing:1}}>{cat.label}</div>
            <div className="mono" style={{fontSize:11,color:"var(--text-dim)"}}>{cat.desc}</div>
            <div style={{position:"absolute",top:12,right:12,fontSize:9,color:cat.color+"99",fontFamily:"Share Tech Mono"}}>▶ ENTER</div>
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Difficulty Select ─────────────────────────────────────────────────────────
function DifficultySelect({ category, onStart, onBack }) {
  const [selected, setSelected] = useState(null);
  const colors = ["var(--green)","var(--amber)","var(--orange)","var(--red)"];
  const descs = ["Basic concepts, guided decisions","Real-world tactics, less guidance","Advanced TTPs, minimal hints","Expert-level, full adversary sim"];
  return (
    <div style={{animation:"fadeUp .4s ease forwards"}}>
      <button onClick={onBack} className="mono" style={{background:"none",border:"none",color:"var(--text-dim)",cursor:"pointer",fontSize:12,marginBottom:24,letterSpacing:2}}>← BACK TO HQ</button>
      <div style={{marginBottom:8}}>
        <span style={{fontSize:22,color:category.color,marginRight:12}}>{category.icon}</span>
        <span className="orbitron" style={{fontSize:18,fontWeight:700,letterSpacing:3,color:category.color}}>{category.label.toUpperCase()}</span>
      </div>
      <div className="mono" style={{fontSize:12,color:"var(--text-dim)",marginBottom:32,letterSpacing:1}}>{category.desc}</div>
      <div className="mono" style={{fontSize:11,color:"var(--text-dim)",letterSpacing:3,marginBottom:16}}>▸ SELECT DIFFICULTY</div>
      <div style={{display:"grid",gap:10,maxWidth:520}}>
        {DIFFICULTIES.map((d,i) => (
          <button key={d} onClick={() => setSelected(i)}
            style={{background:selected===i?colors[i]+"10":"transparent",border:`1px solid ${selected===i?colors[i]+"aa":colors[i]+"25"}`,
              color:"inherit",cursor:"pointer",textAlign:"left",padding:"16px 20px",borderRadius:2,transition:"all .2s",
              display:"flex",alignItems:"center",gap:16}}>
            <div style={{width:8,height:8,borderRadius:"50%",background:colors[i],flexShrink:0}} />
            <div style={{flex:1}}>
              <div className="orbitron" style={{fontSize:13,fontWeight:700,color:colors[i],letterSpacing:2}}>{d}</div>
              <div className="mono" style={{fontSize:11,color:"var(--text-dim)",marginTop:3}}>{descs[i]}</div>
            </div>
            {selected===i && <span style={{color:colors[i],fontSize:16}}>✓</span>}
          </button>
        ))}
      </div>
      {selected !== null && (
        <button className="btn-primary" onClick={() => onStart(selected)} style={{marginTop:24,borderColor:colors[selected],color:colors[selected]}}>
          DEPLOY MISSION ▶
        </button>
      )}
    </div>
  );
}

// ── Scenario Runner ───────────────────────────────────────────────────────────
function ScenarioRunner({ category, difficulty, onComplete, onBack, onAuthFailed }) {
  const [phase, setPhase] = useState("loading");
  const [scenario, setScenario] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [chosen, setChosen] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [xpGained, setXpGained] = useState(0);
  const [briefDone, setBriefDone] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [debugLog, setDebugLog] = useState([]);

  const diffLabel = DIFFICULTIES[difficulty];
  const diffColor = ["var(--green)","var(--amber)","var(--orange)","var(--red)"][difficulty];

  function addLog(msg) {
    setDebugLog(prev => [...prev, `${new Date().toISOString().slice(11,19)} ${msg}`]);
  }

  function parseResponse(raw) {
    // S1: direct
    try { return JSON.parse(raw); } catch(_) {}
    // S2: strip fences
    try { return JSON.parse(raw.replace(/```json\s*|\s*```/g,"").trim()); } catch(_) {}
    // S3: regex extract
    const m = raw.match(/\{[\s\S]*\}/);
    if (m) { try { return JSON.parse(m[0]); } catch(_) {} }
    // S4: balanced braces
    const start = raw.indexOf("{");
    if (start !== -1) {
      let depth = 0, end = -1;
      for (let i = start; i < raw.length; i++) {
        if (raw[i] === "{") depth++;
        else if (raw[i] === "}") { depth--; if (depth === 0) { end = i; break; } }
      }
      if (end !== -1) { try { return JSON.parse(raw.slice(start, end+1)); } catch(_) {} }
    }
    return null;
  }

  async function fetchScenario() {
    setPhase("loading");
    setErrorMsg("");
    setDebugLog([]);
    const catLabel = category.label;
    const catDesc = category.desc;
    const diff = difficulty;
    const dLabel = DIFFICULTIES[diff];
    addLog(`Fetching: cat="${catLabel}" diff="${dLabel}"`);
    try {
      // Key is guaranteed by KeyGate, but double-check defensively
      const apiKey = localStorage.getItem("SPECTER_API_KEY");
      if (!apiKey) throw new Error("No API key found. Return to dashboard and re-authenticate via CFG.");

      const prompt = `Generate a ${dLabel} difficulty red team scenario for: "${catLabel}" (${catDesc}). Exactly 4 steps. Fictional targets only.`;
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-dangerous-direct-browser-access": "true",
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 4000,
          system: SYSTEM_PROMPT,
          messages: [
            { role: "user", content: prompt },
            { role: "assistant", content: "{" },
          ],
        }),
      });
      addLog(`HTTP ${res.status}`);
      if (res.status === 401) {
        localStorage.removeItem("SPECTER_API_KEY");
        if (onAuthFailed) onAuthFailed();
        throw new Error("HTTP 401: invalid API key. Returning to authentication.");
      }
      if (!res.ok) {
        const t = await res.text();
        throw new Error(`HTTP ${res.status}: ${t.slice(0,200)}`);
      }
      const data = await res.json();
      const rawBody = (data.content || []).map(b => b.type === "text" ? b.text : "").join("");
      // Prepend the prefilled "{" since the assistant response continues from it
      const raw = "{" + rawBody;
      addLog(`Raw: ${raw.length} chars — starts: ${raw.slice(0,50)}`);
      const parsed = parseResponse(raw);
      if (!parsed) throw new Error(`Parse failed. Raw preview: ${raw.slice(0,100)}`);
      if (!Array.isArray(parsed.steps) || parsed.steps.length === 0) throw new Error(`No steps in response. Keys: ${Object.keys(parsed).join(", ")}`);
      addLog(`Success: "${parsed.title}" ${parsed.steps.length} steps`);
      setScenario(parsed);
      setPhase("briefing");
    } catch(e) {
      addLog(`ERROR: ${e.message}`);
      setErrorMsg(e.message);
      setPhase("error");
    }
  }

  useEffect(() => { fetchScenario(); }, []);

  function handleAnswer(optId) {
    if (chosen) return;
    setChosen(optId);
    const step = scenario.steps[currentStep];
    const correct = optId === step.correct;
    setAnswers(prev => [...prev, { correct, xp: correct ? step.xp : Math.floor(step.xp * 0.2) }]);
    setPhase("result");
  }

  function handleNext() {
    if (currentStep < scenario.steps.length - 1) {
      setCurrentStep(s => s + 1);
      setChosen(null);
      setPhase("step");
    } else {
      const last = scenario.steps[currentStep];
      const lastXp = chosen === last.correct ? last.xp : Math.floor(last.xp * 0.2);
      setXpGained(answers.reduce((s,a) => s + a.xp, 0) + lastXp);
      setPhase("debrief");
    }
  }

  // ── Loading
  if (phase === "loading") return (
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",minHeight:300,gap:20}}>
      <div style={{width:48,height:48,border:"2px solid var(--border)",borderTopColor:"var(--green)",borderRadius:"50%",animation:"spin 1s linear infinite"}} />
      <div className="mono" style={{fontSize:12,color:"var(--text-dim)",letterSpacing:3}}>GENERATING MISSION...</div>
    </div>
  );

  // ── Error
  if (phase === "error") return (
    <div style={{padding:24}}>
      <div className="mono" style={{color:"var(--red)",fontSize:13,marginBottom:16,lineHeight:1.6}}>SIGNAL LOST — {errorMsg}</div>
      <div className="panel" style={{padding:16,marginBottom:16,borderRadius:2,maxHeight:220,overflowY:"auto"}}>
        <div className="mono" style={{fontSize:10,color:"var(--text-dim)",letterSpacing:2,marginBottom:8}}>▸ DEBUG LOG</div>
        {debugLog.map((l,i) => (
          <div key={i} className="mono" style={{fontSize:11,marginBottom:3,
            color:l.includes("ERROR")?"var(--red)":l.includes("Success")?"var(--green)":"var(--text-dim)"}}>{l}</div>
        ))}
      </div>
      <button className="btn-primary" onClick={fetchScenario}>RETRY</button>
      <button onClick={onBack} className="mono" style={{background:"none",border:"none",color:"var(--text-dim)",cursor:"pointer",fontSize:12,marginLeft:20}}>ABORT</button>
    </div>
  );

  // ── Briefing
  if (phase === "briefing") return (
    <div style={{animation:"fadeUp .4s ease forwards",maxWidth:680}}>
      <div style={{display:"flex",gap:12,alignItems:"center",marginBottom:24}}>
        <span style={{fontSize:18,color:category.color}}>{category.icon}</span>
        <span className="mono" style={{fontSize:11,color:"var(--text-dim)",letterSpacing:3}}>{category.label} / </span>
        <span className="tag" style={{color:diffColor,borderColor:diffColor}}>{diffLabel}</span>
      </div>
      <div className="panel-bright" style={{padding:"24px",borderRadius:2,marginBottom:20}}>
        <div className="mono" style={{fontSize:10,color:"var(--text-dim)",letterSpacing:3,marginBottom:12}}>▸ MISSION BRIEF</div>
        <div className="orbitron" style={{fontSize:18,fontWeight:700,color:"var(--green)",marginBottom:16,letterSpacing:2}}>{scenario.title}</div>
        <div style={{fontSize:14,lineHeight:1.8,color:"var(--text)",marginBottom:16}}>
          <TypeWriter text={scenario.briefing} speed={14} onDone={() => setBriefDone(true)} />
        </div>
        {briefDone && (
          <div style={{borderTop:"1px solid var(--border)",paddingTop:16}}>
            <span className="mono" style={{fontSize:10,color:"var(--text-dim)",letterSpacing:2}}>OBJECTIVE: </span>
            <span className="mono" style={{fontSize:12,color:"var(--amber)"}}>{scenario.objective}</span>
          </div>
        )}
      </div>
      {briefDone && (
        <div style={{animation:"fadeUp .4s ease forwards"}}>
          <div className="mono" style={{fontSize:11,color:"var(--text-dim)",marginBottom:16}}>{scenario.steps.length} tactical decisions • ~{scenario.total_xp} XP available</div>
          <button className="btn-primary" onClick={() => setPhase("step")}>BEGIN ENGAGEMENT ▶</button>
        </div>
      )}
    </div>
  );

  // ── Step / Result
  if (phase === "step" || phase === "result") {
    const step = scenario.steps[currentStep];
    const isResult = phase === "result";
    return (
      <div style={{animation:"fadeUp .4s ease forwards",maxWidth:720}}>
        <div style={{display:"flex",gap:6,marginBottom:20,alignItems:"center"}}>
          {scenario.steps.map((_,i) => (
            <div key={i} style={{flex:1,height:3,borderRadius:2,
              background:i<currentStep?"var(--green)":i===currentStep?diffColor:"var(--border)",
              boxShadow:i===currentStep?`0 0 8px ${diffColor}`:"none",transition:"all .3s"}} />
          ))}
          <span className="mono" style={{fontSize:11,color:"var(--text-dim)",marginLeft:8,whiteSpace:"nowrap"}}>{currentStep+1}/{scenario.steps.length}</span>
        </div>
        <div className="panel" style={{padding:"16px 20px",borderRadius:2,marginBottom:16,borderColor:diffColor+"40"}}>
          <div className="mono" style={{fontSize:10,color:"var(--text-dim)",letterSpacing:3,marginBottom:8}}>▸ SITUATION</div>
          <div style={{fontSize:14,lineHeight:1.7}}>{step.situation}</div>
          {step.tool_hint && (
            <div style={{marginTop:10,display:"inline-flex",alignItems:"center",gap:8}}>
              <span className="tag" style={{color:"var(--blue)",borderColor:"var(--blue-fade)"}}>INTEL</span>
              <span className="mono" style={{fontSize:11,color:"var(--blue)"}}>{step.tool_hint}</span>
            </div>
          )}
        </div>
        <div style={{fontSize:15,fontWeight:600,marginBottom:16,lineHeight:1.6}}>{step.question}</div>
        <div style={{display:"grid",gap:8,marginBottom:20}}>
          {step.options.map(opt => {
            const isChosen = chosen === opt.id;
            const isCorrect = opt.id === step.correct;
            let bg="transparent", border="var(--border)", color="var(--text)";
            if (isResult) {
              if (isCorrect) { bg="rgba(0,200,115,0.08)"; border="var(--green)"; color="var(--green)"; }
              else if (isChosen) { bg="rgba(255,77,109,0.08)"; border="var(--red)"; color="var(--red)"; }
            }
            return (
              <button key={opt.id} onClick={() => handleAnswer(opt.id)} disabled={isResult}
                style={{background:bg,border:`1px solid ${border}`,color,cursor:isResult?"default":"pointer",
                  textAlign:"left",padding:"14px 16px",borderRadius:2,fontSize:14,lineHeight:1.6,
                  transition:"all .2s",display:"flex",gap:12,alignItems:"flex-start",fontFamily:"Rajdhani,sans-serif"}}
                onMouseEnter={e => { if(!isResult) e.currentTarget.style.borderColor=diffColor+"88"; }}
                onMouseLeave={e => { if(!isResult) e.currentTarget.style.borderColor="var(--border)"; }}>
                <span className="mono" style={{fontSize:12,color:isResult?(isCorrect?"var(--green)":isChosen?"var(--red)":"var(--text-dim)"):diffColor,flexShrink:0,marginTop:1}}>[{opt.id.toUpperCase()}]</span>
                <span>{opt.text}</span>
                {isResult && isCorrect && <span style={{marginLeft:"auto"}}>✓</span>}
                {isResult && isChosen && !isCorrect && <span style={{marginLeft:"auto"}}>✗</span>}
              </button>
            );
          })}
        </div>
        {isResult && (
          <div style={{animation:"fadeUp .4s ease forwards"}}>
            <div className="panel" style={{padding:"18px 20px",borderRadius:2,marginBottom:16,
              borderColor:chosen===step.correct?"var(--green-fade)":"var(--red-fade)",
              background:chosen===step.correct?"rgba(0,200,115,0.04)":"rgba(255,77,109,0.04)"}}>
              <div className="mono" style={{fontSize:10,color:"var(--text-dim)",letterSpacing:3,marginBottom:10}}>
                {chosen===step.correct?"▸ CORRECT — DEBRIEF":"▸ INCORRECT — DEBRIEF"}
              </div>
              <div style={{fontSize:13,lineHeight:1.7}}>{step.explanation}</div>
              <div style={{marginTop:12,display:"flex",justifyContent:"flex-end"}}>
                <span className="mono" style={{fontSize:12,color:chosen===step.correct?"var(--green)":"var(--amber)"}}>
                  +{chosen===step.correct?step.xp:Math.floor(step.xp*.2)} XP
                </span>
              </div>
            </div>
            <button className="btn-primary" onClick={handleNext}>
              {currentStep < scenario.steps.length-1 ? "NEXT OBJECTIVE ▶" : "COMPLETE MISSION ▶"}
            </button>
          </div>
        )}
      </div>
    );
  }

  // ── Debrief
  if (phase === "debrief") {
    const correct = answers.filter(a => a.correct).length;
    const total = scenario.steps.length;
    const accuracy = Math.round((correct / total) * 100);
    return (
      <div style={{animation:"fadeUp .4s ease forwards",maxWidth:680}}>
        <div className="orbitron" style={{fontSize:22,fontWeight:900,color:"var(--green)",letterSpacing:4,marginBottom:4}}>MISSION COMPLETE</div>
        <div className="mono" style={{fontSize:11,color:"var(--text-dim)",letterSpacing:3,marginBottom:28}}>OPERATION: {scenario.title.toUpperCase()}</div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12,marginBottom:24}}>
          {[
            {label:"ACCURACY",value:`${accuracy}%`,color:accuracy>=75?"var(--green)":accuracy>=50?"var(--amber)":"var(--red)"},
            {label:"XP EARNED",value:`+${xpGained}`,color:"var(--green)"},
            {label:"SCORE",value:`${correct}/${total}`,color:"var(--blue)"},
          ].map(s => (
            <div key={s.label} className="panel" style={{padding:"16px",textAlign:"center",borderRadius:2}}>
              <div className="orbitron" style={{fontSize:22,fontWeight:900,color:s.color}}>{s.value}</div>
              <div className="mono" style={{fontSize:9,color:"var(--text-dim)",marginTop:4,letterSpacing:2}}>{s.label}</div>
            </div>
          ))}
        </div>
        <div className="panel" style={{padding:"20px",borderRadius:2,marginBottom:20}}>
          <div className="mono" style={{fontSize:10,color:"var(--text-dim)",letterSpacing:3,marginBottom:14}}>▸ INTELLIGENCE REPORT</div>
          {(scenario.intel||[]).map((item,i) => (
            <div key={i} style={{display:"flex",gap:10,marginBottom:10}}>
              <span style={{color:"var(--green)",flexShrink:0}}>▸</span>
              <span style={{fontSize:13,lineHeight:1.6}}>{item}</span>
            </div>
          ))}
        </div>
        <div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
          <button className="btn-primary" onClick={() => onComplete(xpGained, accuracy)}>RETURN TO HQ</button>
          <button className="btn-primary" onClick={fetchScenario} style={{borderColor:"var(--blue)",color:"var(--blue)"}}>NEW MISSION ▶</button>
        </div>
      </div>
    );
  }

  return null;
}

// ── Key validation ────────────────────────────────────────────────────────────
// Anthropic API keys start with "sk-ant-" and are ~100+ chars. We allow a wide
// length range to stay forward-compatible with future key formats.
function validateKey(k) {
  if (!k || typeof k !== "string") return { ok: false, reason: "Key is empty." };
  const trimmed = k.trim();
  if (/\s/.test(trimmed)) return { ok: false, reason: "Key contains whitespace." };
  if (!trimmed.startsWith("sk-ant-")) return { ok: false, reason: "Key must start with 'sk-ant-'." };
  if (trimmed.length < 40) return { ok: false, reason: "Key is too short." };
  if (trimmed.length > 300) return { ok: false, reason: "Key is too long." };
  return { ok: true, key: trimmed };
}

// ── Key Gate ──────────────────────────────────────────────────────────────────
function KeyGate({ onSaved }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [showKey, setShowKey] = useState(false);

  function handleSubmit() {
    const result = validateKey(value);
    if (!result.ok) { setError(result.reason); return; }
    try {
      localStorage.setItem("SPECTER_API_KEY", result.key);
      onSaved();
    } catch(e) {
      setError("Could not save key (storage blocked): " + e.message);
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter") handleSubmit();
  }

  return (
    <div style={{maxWidth:560,margin:"0 auto",padding:"40px 20px",animation:"fadeUp .5s ease forwards"}}>
      <div className="orbitron" style={{fontSize:20,fontWeight:900,color:"var(--green)",letterSpacing:6,marginBottom:8}}>▸ CREDENTIAL REQUIRED</div>
      <div className="mono" style={{fontSize:11,color:"var(--text-dim)",letterSpacing:2,marginBottom:24}}>AUTH CHANNEL :: ANTHROPIC API</div>

      <div className="panel" style={{padding:"20px",borderRadius:2,marginBottom:20}}>
        <div style={{fontSize:13,lineHeight:1.7,color:"var(--text)",marginBottom:14}}>
          SPECTER uses the Anthropic API to generate live scenarios. Paste your API key below — it's stored only in your browser's local storage and sent only to <span style={{color:"var(--green)"}}>api.anthropic.com</span>.
        </div>
        <div className="mono" style={{fontSize:11,color:"var(--text-dim)",lineHeight:1.6}}>
          Don't have one? Get a key at{" "}
          <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noopener noreferrer" style={{color:"var(--blue)",textDecoration:"underline"}}>console.anthropic.com/settings/keys</a>
        </div>
      </div>

      <div style={{marginBottom:12}}>
        <div className="mono" style={{fontSize:10,color:"var(--text-dim)",letterSpacing:3,marginBottom:6}}>▸ API KEY</div>
        <input
          type={showKey ? "text" : "password"}
          value={value}
          onChange={e => { setValue(e.target.value); setError(""); }}
          onKeyDown={handleKeyDown}
          placeholder="sk-ant-..."
          autoFocus
          spellCheck={false}
          autoComplete="off"
          className="mono"
          style={{width:"100%",background:"rgba(0,255,100,0.03)",border:`1px solid ${error?"var(--red)":"var(--border-bright)"}`,color:"var(--green)",padding:"12px 14px",fontSize:13,letterSpacing:1,outline:"none",borderRadius:2,fontFamily:"'Share Tech Mono',monospace"}}
        />
        <label className="mono" style={{display:"inline-flex",alignItems:"center",gap:6,marginTop:8,fontSize:11,color:"var(--text-dim)",cursor:"pointer"}}>
          <input type="checkbox" checked={showKey} onChange={e => setShowKey(e.target.checked)} style={{accentColor:"#00c873"}} />
          SHOW KEY
        </label>
      </div>

      {error && (
        <div className="mono" style={{color:"var(--red)",fontSize:12,marginBottom:14,padding:"8px 12px",border:"1px solid var(--red-fade)",borderRadius:2,background:"rgba(255,77,109,0.05)"}}>
          ▸ {error}
        </div>
      )}

      <button
        className="btn-primary"
        onClick={handleSubmit}
        disabled={!value.trim()}
        style={{opacity:value.trim()?1:.4,cursor:value.trim()?"pointer":"not-allowed"}}
      >
        AUTHENTICATE ▶
      </button>

      <div className="mono" style={{fontSize:10,color:"var(--text-dim)",marginTop:24,lineHeight:1.7}}>
        ▸ Key is stored locally (localStorage). Never transmitted to any server other than Anthropic's.<br/>
        ▸ Clear anytime via CFG → RESET API KEY.
      </div>
    </div>
  );
}

// ── App ───────────────────────────────────────────────────────────────────────
const DEFAULT_STATS = { xp:0, level:1, missions:0, accuracy:0, streak:0 };

function loadStats() {
  try {
    const raw = localStorage.getItem("SPECTER_STATS");
    if (!raw) return DEFAULT_STATS;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_STATS, ...parsed };
  } catch(_) { return DEFAULT_STATS; }
}

export default function App() {
  const [booted, setBooted] = useState(() => sessionStorage.getItem("SPECTER_BOOTED") === "1");
  const [screen, setScreen] = useState("dashboard");
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedDiff, setSelectedDiff] = useState(null);
  const [stats, setStats] = useState(loadStats);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [hasKey, setHasKey] = useState(() => {
    const k = localStorage.getItem("SPECTER_API_KEY");
    return validateKey(k).ok;
  });

  // Persist stats whenever they change
  useEffect(() => {
    try { localStorage.setItem("SPECTER_STATS", JSON.stringify(stats)); } catch(_) {}
  }, [stats]);

  function handleMissionComplete(xpGained, accuracy) {
    setStats(prev => {
      const newXp = prev.xp + xpGained;
      const newMissions = prev.missions + 1;
      return {
        xp: newXp,
        level: Math.floor(newXp / 1000) + 1,
        missions: newMissions,
        accuracy: Math.round((prev.accuracy * prev.missions + accuracy) / newMissions),
        streak: accuracy >= 50 ? prev.streak + 1 : 0,
      };
    });
    setScreen("dashboard");
  }

  function handleBootComplete() {
    sessionStorage.setItem("SPECTER_BOOTED", "1");
    setBooted(true);
  }

  function resetApiKey() {
    if (window.confirm("Clear cached API key? You'll need to re-authenticate.")) {
      localStorage.removeItem("SPECTER_API_KEY");
      setSettingsOpen(false);
      setScreen("dashboard");
      setHasKey(false);
    }
  }

  function resetStats() {
    if (window.confirm("Reset all stats? This cannot be undone.")) {
      setStats(DEFAULT_STATS);
      setSettingsOpen(false);
    }
  }

  return (
    <>
      <style>{globalStyles}</style>
      {!booted && <BootScreen onComplete={handleBootComplete} />}
      <div style={{maxWidth:880,margin:"0 auto",padding:"24px 20px",position:"relative",zIndex:1,minHeight:"100vh",opacity:booted?1:0,transition:"opacity .5s ease"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",borderBottom:"1px solid var(--border)",paddingBottom:12,marginBottom:32,position:"relative"}}>
          <div style={{display:"flex",gap:6,alignItems:"center"}}>
            <div style={{width:6,height:6,background:hasKey?"var(--green)":"var(--amber)",borderRadius:"50%",boxShadow:`0 0 8px ${hasKey?"var(--green)":"var(--amber)"}`}} />
            <span className="mono" style={{fontSize:10,color:"var(--text-dim)",letterSpacing:3}}>SPECTER // {hasKey?"SECURE CHANNEL":"AWAITING AUTH"}</span>
          </div>
          <div style={{display:"flex",gap:16,alignItems:"center"}}>
            <div className="mono" style={{fontSize:10,color:"var(--text-dim)",letterSpacing:2}}>OPS: {stats.missions} | STREAK: {stats.streak} | LVL {stats.level}</div>
            {hasKey && <button onClick={() => setSettingsOpen(o => !o)} className="mono" style={{background:"none",border:"1px solid var(--border)",color:"var(--text-dim)",cursor:"pointer",padding:"4px 10px",fontSize:10,letterSpacing:2,borderRadius:2}}>⚙ CFG</button>}
          </div>
          {settingsOpen && (
            <div className="panel-bright" style={{position:"absolute",top:42,right:0,minWidth:220,padding:12,borderRadius:2,zIndex:10}}>
              <div className="mono" style={{fontSize:10,color:"var(--text-dim)",letterSpacing:2,marginBottom:10}}>▸ CONFIG</div>
              <button onClick={resetApiKey} className="mono" style={{display:"block",width:"100%",textAlign:"left",background:"none",border:"1px solid var(--border)",color:"var(--text)",cursor:"pointer",padding:"8px 10px",fontSize:11,marginBottom:6,borderRadius:2}}>RESET API KEY</button>
              <button onClick={resetStats} className="mono" style={{display:"block",width:"100%",textAlign:"left",background:"none",border:"1px solid var(--red-fade)",color:"var(--red)",cursor:"pointer",padding:"8px 10px",fontSize:11,borderRadius:2}}>RESET STATS</button>
            </div>
          )}
        </div>

        {!hasKey && <KeyGate onSaved={() => setHasKey(true)} />}

        {hasKey && screen === "dashboard" && (
          <Dashboard stats={stats} onSelectCategory={cat => { setSelectedCategory(cat); setScreen("select"); }} />
        )}
        {hasKey && screen === "select" && selectedCategory && (
          <DifficultySelect
            category={selectedCategory}
            onBack={() => setScreen("dashboard")}
            onStart={diff => { setSelectedDiff(diff); setScreen("mission"); }}
          />
        )}
        {hasKey && screen === "mission" && selectedCategory && selectedDiff !== null && (
          <ScenarioRunner
            key={`${selectedCategory.id}-${selectedDiff}-${Date.now()}`}
            category={selectedCategory}
            difficulty={selectedDiff}
            onComplete={handleMissionComplete}
            onBack={() => setScreen("dashboard")}
            onAuthFailed={() => { setHasKey(false); setScreen("dashboard"); }}
          />
        )}
      </div>
    </>
  );
}
