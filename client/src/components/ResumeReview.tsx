import { useRef, useState } from "react";
import { FileText, Upload, X, Check, Sparkles, Download, Trash2, ShieldCheck, AlertCircle, LoaderCircle, FileSearch, Target } from "lucide-react";
import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import mammoth from "mammoth";
import { analyzeResume, type ResumeAnalysis } from "../lib/resumeAnalyzer";
import { roles } from "../data";
GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
const MAX_BYTES = 10 * 1024 * 1024;
async function extractText(file: File): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase();
  if (ext === "txt") return file.text();
  if (ext === "docx") {
    const result = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
    return result.value;
  }
  if (ext === "pdf") {
    const pdf = await getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
    const pages = await Promise.all(Array.from({ length: pdf.numPages }, async (_, i) => {
      const page = await pdf.getPage(i + 1);
      const content = await page.getTextContent();
      return content.items.map(item => "str" in item ? item.str : "").join(" ");
    }));
    return pages.join("\n");
  }
  throw new Error("Please choose a PDF, DOCX, or TXT file.");
}
function formatSize(bytes: number) { return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes/1024))} KB` : `${(bytes/1024/1024).toFixed(1)} MB`; }
export default function ResumeReview({
  onClose,
  availableRoles = roles,
}: {
  onClose: () => void;
  availableRoles?: { title: string }[];
}) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [role, setRole] = useState(availableRoles[0]?.title ?? roles[0].title);
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("");
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"overview"|"text">("overview");
  const choose = async (selected?: File) => {
    setError(""); setAnalysis(null); setText("");
    if (!selected) return;
    if (!/\.(pdf|docx|txt)$/i.test(selected.name)) { setFile(null); setError("That file type is not supported. Choose a PDF, DOCX, or TXT resume."); return; }
    if (selected.size > MAX_BYTES) { setFile(null); setError("This file is over 10 MB. Choose a smaller resume file."); return; }
    setFile(selected); setLoading(true);
    try {
      const extracted = await extractText(selected);
      if (extracted.trim().length < 30) throw new Error("Very little text could be read. If this is a scanned PDF, try an accessible text-based PDF or upload a DOCX/TXT version.");
      setText(extracted);
      setAnalysis(analyzeResume(extracted, role));
    } catch (e) { setFile(null); setError(e instanceof Error ? e.message : "We couldn't read this file. Try a text-based PDF, DOCX, or TXT."); }
    finally { setLoading(false); }
  };
  const selectRole = (next: string) => { setRole(next); if (text) setAnalysis(analyzeResume(text,next)); };
  const reset = () => { setFile(null); setText(""); setAnalysis(null); setError(""); if(input.current) input.current.value=""; };
  const download = () => {
    if (!analysis || !file) return;
    const body = [`Resume review — ${file.name}`, `Role: ${role}`, `ATS-style estimate: ${analysis.score}/100`, `\nThis is a heuristic estimate, not an actual ATS result or hiring decision.`, `\nSCORE BREAKDOWN`, ...analysis.breakdown.map(b=>`${b.label}: ${b.score}/${b.max} — ${b.detail}`), `\nSTRENGTHS`, ...analysis.strengths.map(x=>`• ${x}`), `\nSUGGESTED IMPROVEMENTS (verify accuracy; never add untrue claims)`, ...analysis.improvements.map(x=>`• ${x}`)].join("\n");
    const url = URL.createObjectURL(new Blob([body],{type:"text/plain"})); const a=document.createElement("a"); a.href=url; a.download=`${file.name.replace(/\.[^.]+$/,"" )}-review.txt`;a.click();URL.revokeObjectURL(url);
  };
  return <div className="resume-overlay" onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}><section className="resume-dialog" role="dialog" aria-modal="true" aria-labelledby="resume-title"><header className="resume-modal-head"><span className="resume-icon"><FileSearch size={17}/></span><div><div className="resume-kicker">HIRESENSE · RESUME REVIEW</div><h2 id="resume-title">A clearer look at your resume</h2></div><button className="resume-close" onClick={onClose} aria-label="Close resume review"><X size={19}/></button></header><div className="resume-content"><div className="resume-intro"><p>Upload your resume to get an explainable, role-aware review and practical next steps.</p><label className="resume-role-select"><Target size={14}/><span>Review for</span><select value={role} onChange={e=>selectRole(e.target.value)}>{availableRoles.map(r=><option key={r.title}>{r.title}</option>)}</select></label></div>
    {!analysis&&!loading&&<button className={`resume-dropzone ${dragging?"dragging":""}`} onClick={()=>input.current?.click()} onDragOver={e=>{e.preventDefault();setDragging(true);}} onDragLeave={()=>setDragging(false)} onDrop={e=>{e.preventDefault();setDragging(false);void choose(e.dataTransfer.files[0]);}}><span className="upload-round"><Upload size={19}/></span><b>Drop your resume here</b><span>or <u>browse files</u> on your device</span><small>PDF, DOCX or TXT · up to 10 MB</small></button>}
    <input ref={input} className="visually-hidden" type="file" accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" onChange={e=>void choose(e.target.files?.[0])}/>
    {error&&<div className="resume-error"><AlertCircle size={15}/><span>{error}</span></div>}
    {loading&&<div className="resume-processing"><LoaderCircle className="resume-spin" size={22}/><b>Reading your resume locally…</b><span>Your file stays in this browser. No upload to a server.</span></div>}
    {file&&analysis&&<><div className="resume-file-row"><span className="resume-file-icon"><FileText size={16}/></span><span><b>{file.name}</b><small>{formatSize(file.size)} · read locally in your browser</small></span><button onClick={reset} aria-label="Remove uploaded resume" title="Remove file"><Trash2 size={15}/></button></div><div className="resume-result-tabs"><button className={tab==="overview"?"selected":""} onClick={()=>setTab("overview")}>Review summary</button><button className={tab==="text"?"selected":""} onClick={()=>setTab("text")}>Extracted text</button><button className="download-report" onClick={download}><Download size={14}/> Download summary</button></div>
    {tab==="overview"?<><div className="ats-result"><div className="ats-score-ring"><div><b>{analysis.score}</b><span>ESTIMATE</span></div></div><div className="ats-summary"><span className="ats-label"><Sparkles size={13}/> ATS-STYLE ESTIMATE</span><h3>{analysis.score>=80?"Strong foundations":analysis.score>=60?"A good base to build on":"A few ways to improve"}</h3><p>A transparent checklist score—not a real employer ATS score, hiring prediction, or guarantee.</p></div><div className="ats-role-tag">{role}</div></div><div className="resume-breakdown"><div className="resume-section-head"><b>Score breakdown</b><span>{analysis.wordCount} words scanned</span></div>{analysis.breakdown.map((b,i)=><div className="resume-break-row" key={b.label}><span className="break-num">0{i+1}</span><span className="break-label"><b>{b.label}</b><small>{b.detail}</small></span><div className="break-track"><i style={{width:`${Math.round(b.score/b.max*100)}%`}}/></div><strong>{b.score}<small>/{b.max}</small></strong></div>)}</div><div className="resume-insight-grid"><section className="resume-insight strengths-insight"><h4><Check size={14}/> What’s working</h4>{analysis.strengths.map(s=><p key={s}><span>✓</span>{s}</p>)}</section><section className="resume-insight improvements-insight"><h4><Sparkles size={14}/> Highest-impact next steps</h4>{analysis.improvements.map((s,i)=><p key={s}><span>{i+1}</span>{s}</p>)}</section></div><div className="keyword-review"><b>Role keywords found</b><div className="keyword-pills">{analysis.keywordMatches.length?analysis.keywordMatches.map(k=><span className="keyword-hit" key={k}><Check size={10}/>{k}</span>):<small>No terms found yet</small>}{analysis.missingKeywords.slice(0,6).map(k=><span className="keyword-missing" key={k}>{k}</span>)}</div><small>Only include missing terms if they accurately describe your experience.</small></div></>:<pre className="resume-extracted-text">{text}</pre>}</>}
    </div><footer className="resume-privacy"><ShieldCheck size={14}/><span><b>Private by design:</b> analysis runs in your browser. We do not upload or store your resume. Removing it clears this review.</span><button onClick={onClose}>Close</button></footer></section></div>;
}
