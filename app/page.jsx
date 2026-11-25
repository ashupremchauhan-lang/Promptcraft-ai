"use client";
import { useMemo, useState, useEffect } from "react";

const techniques = [
 {id:"zero",name:"Zero-Shot",label:"No examples",icon:"✦",desc:"Give a clear instruction with no examples. Best for familiar, direct tasks."},
 {id:"one",name:"One-Shot",label:"One example",icon:"◉",desc:"Show one input/output example so the model can follow the pattern."},
 {id:"few",name:"Few-Shot",label:"2–3 examples",icon:"▤",desc:"Provide a small set of examples for consistent results on nuanced tasks."},
 {id:"chain",name:"Step-by-Step",label:"Structured task",icon:"⌁",desc:"Break complex work into stages and request a concise approach summary."},
 {id:"role",name:"Role-Based",label:"Expert perspective",icon:"♙",desc:"Assign a useful role, expertise, audience, and objective."},
 {id:"context",name:"Context-Based",label:"Background + goals",icon:"◎",desc:"Add background, audience, purpose, constraints, and desired format."}
];
const examples = [
 "Explain air pollution and its major causes in simple language for a high-school student.",
 "Create a 7-day beginner study plan for learning Python, with 45 minutes of practice daily.",
 "Write a professional email requesting an internship opportunity in data analytics.",
 "Compare solar and wind energy in a table for a college assignment."
];

function inlineMarkdown(text) {
 const parts=text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
 return parts.map((part,index)=>{
  if(part.startsWith("**")&&part.endsWith("**"))return <strong key={index}>{part.slice(2,-2)}</strong>;
  if(part.startsWith("*")&&part.endsWith("*"))return <em key={index}>{part.slice(1,-1)}</em>;
  return part;
 });
}
function MarkdownContent({content}) {
 const lines=String(content||"").replace(/\r/g,"").split("\n");
 return <div className="markdown-content">{lines.map((line,index)=>{
  const value=line.trim();
  if(!value)return <div className="md-spacer" key={index}/>;
  if(/^###\s+/.test(value))return <h3 key={index}>{inlineMarkdown(value.replace(/^###\s+/,""))}</h3>;
  if(/^##\s+/.test(value))return <h2 key={index}>{inlineMarkdown(value.replace(/^##\s+/,""))}</h2>;
  if(/^#\s+/.test(value))return <h1 key={index}>{inlineMarkdown(value.replace(/^#\s+/,""))}</h1>;
  if(/^[-*]\s+/.test(value))return <ul key={index}><li>{inlineMarkdown(value.replace(/^[-*]\s+/,""))}</li></ul>;
  if(/^\d+[.)]\s+/.test(value))return <ol key={index}><li>{inlineMarkdown(value.replace(/^\d+[.)]\s+/,""))}</li></ol>;
  if(/^>\s?/.test(value))return <blockquote key={index}>{inlineMarkdown(value.replace(/^>\s?/,""))}</blockquote>;
  if(/^---+$/.test(value))return <hr key={index}/>;
  return <p key={index}>{inlineMarkdown(value)}</p>;
 })}</div>;
}

export default function Home() {
 const [technique,setTechnique] = useState("context");
 const [prompt,setPrompt] = useState("");
 const [optimized,setOptimized] = useState("");
 const [answer,setAnswer] = useState("");
 const [busy,setBusy] = useState("");
 const [error,setError] = useState("");
 const [notice,setNotice] = useState("");
 const [dark,setDark] = useState(false);
 const [editOptimized,setEditOptimized] = useState(false);
 useEffect(()=>{if(localStorage.getItem("promptcraft-theme")==="dark")setDark(true);},[]);
 useEffect(()=>{localStorage.setItem("promptcraft-theme",dark?"dark":"light");},[dark]);
 const selected = useMemo(()=>techniques.find(x=>x.id===technique),[technique]);
 async function request(path, payload, kind) {
  setBusy(kind); setError(""); setNotice("");
  try {
   const response = await fetch(path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
   const data = await response.json();
   if(!response.ok) throw new Error(data.error || "Request failed. Please try again.");
   if(kind==="optimize"){setOptimized(data.optimizedPrompt || "");setEditOptimized(false);setAnswer("");setNotice("Prompt improved using "+(data.model || "Gemini")+".");}
   else {setAnswer(data.response || "");setNotice("Response generated using "+(data.model || "Gemini")+".");}
  } catch(e) { setError(e.message || "Something went wrong. Please try again."); }
  finally {setBusy("");}
 }
 async function copy(value){try{await navigator.clipboard.writeText(value);setNotice("Copied to clipboard.");}catch{setError("Clipboard access was blocked by your browser.");}}
 return <main className={dark?"app-shell dark":"app-shell"}>
  <header className="topbar"><a className="brand" href="#"><span className="brand-mark">✳</span> promptcraft<span className="brand-ai">AI</span></a><nav><a href="#lab">Prompt Lab</a><a href="#techniques">Techniques</a><a href="#how">How it works</a></nav><div className="header-tools"><button className="theme-toggle" onClick={()=>setDark(v=>!v)}>{dark?"☀ Light mode":"☾ Dark mode"}</button><span className="top-pill"><i/> Gemini powered</span></div></header>
  <section className="hero">
   <div className="hero-copy"><div className="eyebrow"><span/> INTERACTIVE LEARNING LAB</div><h1>Better prompts.<br/><em>Better possibilities.</em></h1><p>Learn the art of prompt engineering by experimenting. Choose a technique, refine your prompt, and see how thoughtful instructions shape AI responses.</p><div className="hero-actions"><a className="primary-link" href="#lab">Start experimenting <span>↗</span></a><a className="text-link" href="#techniques">Explore techniques ↓</a></div><div className="hero-proof"><span className="avatars">✦ ◉ ◎</span><span>6 practical techniques</span><b>·</b><span>Live AI playground</span></div></div>
   <div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="floating-card card-top"><small>YOUR IDEA</small><strong>What if we...</strong></div><div className="spark-core">✳</div><div className="floating-card card-bottom"><small>BETTER OUTPUT</small><strong>Clarity meets creativity.</strong><span className="mini-bars"><i/><i/><i/><i/><i/></span></div><span className="art-dot dot-a"/><span className="art-dot dot-b"/></div>
  </section>
  <section className="metrics"><div><strong>06</strong><span>Prompting techniques</span></div><div><strong>01</strong><span>Interactive playground</span></div><div><strong>∞</strong><span>Ways to experiment</span></div><div><strong>AI</strong><span>Powered by Gemini</span></div></section>
  <section className="section" id="techniques"><div className="section-heading"><div><div className="eyebrow">THE TOOLKIT</div><h2>Six ways to shape a prompt</h2></div><p>Each technique gives an AI model a different kind of guidance. Select one in the lab to put it into practice.</p></div><div className="tech-grid">{techniques.map((t,i)=><button key={t.id} className="tech-card" onClick={()=>{setTechnique(t.id);document.getElementById("lab")?.scrollIntoView({behavior:"smooth"});}}><span className="tech-number">0{i+1}</span><span className="tech-icon">{t.icon}</span><h3>{t.name}</h3><span className="tech-label">{t.label}</span><p>{t.desc}</p><span className="tech-arrow">↗</span></button>)}</div></section>
  <section className="lab-section" id="lab"><div className="section-heading"><div><div className="eyebrow">YOUR WORKSPACE</div><h2>The prompt playground</h2></div><p>Start with your own idea or choose an example. Then optimize it and generate a response.</p></div>
   <div className="workspace"><aside className="side-panel"><div className="panel-label">01 / SELECT A TECHNIQUE</div><div className="tech-list">{techniques.map(t=><button key={t.id} className={technique===t.id?"tech-option active":"tech-option"} onClick={()=>{setTechnique(t.id);setOptimized("");setAnswer("");}}><span>{t.icon}</span><span><b>{t.name}</b><small>{t.label}</small></span><i>{technique===t.id?"●":"○"}</i></button>)}</div><div className="side-note"><span>✦</span><p><b>Prompt tip</b><br/>Be specific about the task, audience, format, and constraints.</p></div></aside>
   <div className="work-area"><div className="work-header"><div><span className="step-tag">ACTIVE TECHNIQUE</span><h3>{selected.name} Prompting</h3><p>{selected.desc}</p></div><span className="active-chip"><i/>{selected.label}</span></div>
    <label className="field-label" htmlFor="prompt">YOUR ORIGINAL PROMPT <span>Required</span></label><textarea id="prompt" value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="Type an idea or task you want the AI to help with..." maxLength={12000}/>
    <div className="examples-row"><span>TRY AN EXAMPLE</span>{examples.map((e,i)=><button key={i} onClick={()=>setPrompt(e)}>0{i+1}</button>)}</div>
    <div className="action-row"><span>{prompt.length.toLocaleString()} / 12,000 characters</span><button className="button-primary" disabled={!prompt.trim()||!!busy} onClick={()=>request("/api/optimize",{prompt,technique},"optimize")}>{busy==="optimize"?"Improving prompt…":"✦  Optimize prompt"}</button></div>
    {error&&<div className="alert error"><b>Something went wrong</b><span>{error}</span></div>}{notice&&<div className="alert success">{notice}</div>}
    {optimized&&<div className="result-card"><div className="result-head"><div><span className="step-tag">02 / OPTIMIZED PROMPT</span><h4>Your improved prompt</h4></div><div className="result-tools"><button className="copy-button" onClick={()=>copy(optimized)}>Copy ↗</button><button className="copy-button" onClick={()=>setEditOptimized(v=>!v)}>{editOptimized?"Preview":"Edit prompt"}</button></div></div>{editOptimized?<textarea className="optimized-text" value={optimized} onChange={e=>setOptimized(e.target.value)}/>:<div className="formatted-output"><MarkdownContent content={optimized}/></div>}<div className="generate-row"><span>Review or edit the prompt before generating.</span><button className="button-dark" disabled={!!busy||!optimized.trim()} onClick={()=>request("/api/generate",{prompt:optimized},"generate")}>{busy==="generate"?"Generating…":"Generate AI response →"}</button></div></div>}
    {answer&&<div className="answer-card"><div className="result-head"><div><span className="step-tag">03 / MODEL OUTPUT</span><h4>AI response</h4></div><button className="copy-button" onClick={()=>copy(answer)}>Copy ↗</button></div><div className="answer-text"><MarkdownContent content={answer}/></div></div>}
   </div></div>
  </section>
  <section className="how-section" id="how"><div className="eyebrow">A SIMPLE WORKFLOW</div><h2>From rough idea to refined result.</h2><div className="how-grid"><div><span>01</span><h3>Choose a technique</h3><p>Select the prompting approach that best fits your task.</p></div><div><span>02</span><h3>Write your prompt</h3><p>Describe what you want the AI to accomplish.</p></div><div><span>03</span><h3>Optimize & generate</h3><p>Improve the instructions, then generate and review the response.</p></div></div></section>
  <footer><a className="brand" href="#"><span className="brand-mark">✳</span> promptcraft<span className="brand-ai">AI</span></a><span>Learn prompting by doing. Built for curious minds.</span><span>© 2026 PromptCraft AI</span></footer>
 </main>;
}
