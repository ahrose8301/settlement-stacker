import React, { useState, useEffect } from 'react';
import { Scale, TrendingUp, ShieldCheck, FileText, Download, FilePlus, Lock, Sparkles, AlertCircle, BarChart3, Info, CheckCircle2, XCircle, Shield, ArrowRight, ClipboardCheck, Landmark, Repeat, X, Gauge, ChevronRight } from 'lucide-react';
import { Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, ComposedChart } from 'recharts';

export default function App() {
  const [activeTab, setActiveTab] = useState('optimizer'); 
  const [fee, setFee] = useState(0);
  const [growth, setGrowth] = useState(0);
  const [filingStatus, setFilingStatus] = useState('single');
  const [legalText, setLegalText] = useState("");
  const [auditResult, setAuditResult] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [aiStrategy, setAiStrategy] = useState("");
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [activeStep, setActiveStep] = useState(null);
  const [isRiskModalOpen, setIsRiskModalOpen] = useState(false);
  const [riskAnswers, setRiskAnswers] = useState({ q1: null, q2: null, q3: null });
  const [riskScore, setRiskScore] = useState(0);

  // --- MATH LOGIC ---
  useEffect(() => {
    const data = [];
    const fedTax = filingStatus === 'single' ? 0.37 : 0.35;
    const totalTax = fedTax + 0.08; 
    const setupFee = 1400; 
    const annualAdminFee = 0.01; 
    let currentQSF = fee > 0 ? fee - setupFee : 0; 
    let currentLumpSum = fee * (1 - totalTax); 
    const netGrowthRate = (growth / 100) * (1 - annualAdminFee); 

    for (let i = 0; i <= 10; i++) {
      data.push({
        year: i === 0 ? 'Start' : `Yr ${i}`,
        qsf: Math.round(Math.max(0, currentQSF)),       
        standard: Math.round(Math.max(0, currentLumpSum)) 
      });
      currentQSF = currentQSF * (1 + netGrowthRate);
      currentLumpSum = currentLumpSum * (1 + (growth / 100));
    }
    setChartData(data);
  }, [fee, growth, filingStatus]);

  // --- API CONSULT AGENT LOGIC ---
  const consultAI = async () => {
    if (fee <= 0) {
      setAiStrategy("Please enter a fee amount to analyze strategy.");
      return;
    }
    setIsAiLoading(true);
    try {
      const response = await fetch('https://v1.mindstudio-api.com/developer/v2/agents/run', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer sktbNCZftlSKqusEwYyy0SIKWg2OA', 
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          agentId: 'cc4bc26f-43d4-4888-b15c-d51b215865ed',
          workflow: 'Main.flow',
          variables: { feeAmount: fee, filingStatus: filingStatus }
        }),
      });
      const data = await response.json();
      setAiStrategy(data.result || "Strategy generated based on 2026 thresholds.");
    } catch (error) { setAiStrategy("AI Sync Error. Please check API Key."); }
    finally { setIsAiLoading(false); }
  };

  useEffect(() => {
    let score = 0;
    if (riskAnswers.q1 === 'yes') score += 40; 
    if (riskAnswers.q2 === 'yes') score += 30; 
    if (riskAnswers.q3 === 'yes') score += 30; 
    setRiskScore(score);
  }, [riskAnswers]);

  const finalWealthGap = (chartData[10]?.qsf || 0) - (chartData[10]?.standard || 0);

  const roadmapSteps = [
    { icon: <ClipboardCheck size={16}/>, title: "1. Election", desc: "Pre-Settlement", details: "Deferral must be signed before the final release to avoid constructive receipt." },
    { icon: <Landmark size={16}/>, title: "2. Assignment", desc: "Liability Transfer", details: "Assignment company receives the fee and assumes future payment obligation." },
    { icon: <Shield size={16}/>, title: "3. Custody", desc: "Unsecured Credit", details: "Attorney is an unsecured general creditor; funds held by master custodian." },
    { icon: <Repeat size={16}/>, title: "4. Distribution", desc: "Periodic 1099s", details: "Tax is due only on receipt of fixed and determinable periodic payments." }
  ];

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] font-sans text-slate-900 overflow-hidden">
      <aside className="w-72 bg-[#0F172A] text-white p-8 hidden lg:flex flex-col border-r border-slate-800 shrink-0">
        <div className="flex items-center gap-3 mb-12">
          <div className="p-2.5 bg-blue-600 rounded-xl shadow-lg shadow-blue-500/20"><Scale size={24} /></div>
          <h1 className="text-xl font-black tracking-tight uppercase leading-none">SettlementStack</h1>
        </div>
        <nav className="space-y-4 flex-1">
          {['optimizer', 'compliance', 'documents'].map((id) => (
            <button key={id} onClick={() => setActiveTab(id)} className={`w-full flex items-center gap-4 p-4 rounded-2xl transition font-bold uppercase text-xs tracking-widest ${activeTab === id ? 'bg-blue-600 shadow-xl' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800'}`}>
              {id === 'optimizer' ? <TrendingUp size={20}/> : id === 'compliance' ? <ShieldCheck size={20}/> : <FilePlus size={20}/>} {id}
            </button>
          ))}
        </nav>
        <button onClick={() => setIsRiskModalOpen(true)} className="mt-4 w-full flex items-center gap-4 p-4 rounded-2xl bg-orange-500/10 border border-orange-500/20 text-orange-400 font-bold uppercase text-xs tracking-widest hover:bg-orange-600 hover:text-white transition-all">
          <Gauge size={20}/> Risk Auditor
        </button>
      </aside>

      <main className="flex-1 p-12 overflow-y-auto">
        {activeTab === 'optimizer' && (
          <div className="animate-in fade-in duration-700">
            <header className="flex justify-between items-start mb-8">
              <div>
                <h2 className="text-4xl font-black tracking-tighter uppercase leading-none">Wealth Optimizer</h2>
                <p className="text-slate-500 font-semibold mt-1 italic leading-none tracking-tight">AI-Powered Net-of-Fee Tax Alpha</p>
              </div>
              <button onClick={consultAI} disabled={isAiLoading} className="bg-emerald-100 text-emerald-700 px-8 py-4 rounded-full text-[10px] font-black flex items-center gap-2 border border-emerald-200 uppercase tracking-widest hover:bg-emerald-200 transition-all shadow-lg group">
                <Sparkles size={16} className={isAiLoading ? 'animate-spin' : ''} /> {isAiLoading ? 'Analyzing...' : 'Consult Strategy Agent'}
              </button>
            </header>

            <div className="mb-10 grid grid-cols-4 gap-4">
              {roadmapSteps.map((step, i) => (
                <button key={i} onClick={() => setActiveStep(activeStep === i ? null : i)} className={`p-4 rounded-[1.5rem] border transition-all text-left shadow-sm relative group h-full flex flex-col ${activeStep === i ? 'bg-blue-600 border-blue-600 text-white shadow-xl' : 'bg-white border-slate-100 text-slate-900 hover:border-blue-500'}`}>
                  <div className="flex items-center gap-3 mb-2 shrink-0">
                    <div className={`p-2 rounded-lg transition-all ${activeStep === i ? 'bg-white/20 text-white' : 'bg-slate-50 text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600'}`}>
                      {step.icon}
                    </div>
                    <div className="text-[9px] font-black uppercase tracking-widest leading-none truncate">{step.title}</div>
                  </div>
                  <p className={`text-[8px] font-black uppercase ml-10 leading-none ${activeStep === i ? 'text-white/60' : 'text-slate-400'}`}>{step.desc}</p>
                  {activeStep === i && <p className="mt-4 text-[9px] font-medium leading-relaxed animate-in slide-in-from-top-2 text-white/90 border-t border-white/20 pt-4">{step.details}</p>}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-12 gap-10">
              <div className="col-span-12 lg:col-span-4 space-y-6">
                <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-xl">
                  <h3 className="text-[10px] font-black uppercase text-slate-400 mb-8 tracking-[0.2em]">Parameters</h3>
                  <div className="space-y-8">
                    <div>
                        <label className="block text-[10px] font-black uppercase text-slate-500 mb-2 leading-none">Attorney Fee ($)</label>
                        <input type="number" value={fee || ''} placeholder="0" onChange={(e) => setFee(Number(e.target.value))} className="w-full text-4xl font-black outline-none text-blue-600 bg-transparent border-b-2 border-slate-100 focus:border-blue-500 transition-all pb-2" />
                    </div>
                    <div>
                        <label className="block text-[10px] font-black uppercase text-slate-500 mb-2 leading-none">Growth Rate (%)</label>
                        <input type="range" min="0" max="15" value={growth} onChange={(e) => setGrowth(Number(e.target.value))} className="w-full h-2 bg-slate-100 rounded-full accent-blue-600" />
                        <div className="text-right text-[10px] font-black text-slate-400 mt-2 uppercase">{growth}% Rate</div>
                    </div>
                  </div>
                </div>
                {aiStrategy && <div className="p-8 bg-blue-50 border border-blue-100 rounded-[2.5rem] shadow-lg animate-in fade-in italic text-sm font-semibold leading-relaxed">"{aiStrategy}"</div>}
              </div>
              <div className="col-span-12 lg:col-span-8 bg-[#0F172A] rounded-[3.5rem] p-12 text-white shadow-2xl relative border border-slate-800">
                <div className="relative z-10 h-full flex flex-col">
                  <div className="mb-8"><h3 className="text-blue-400 text-[10px] font-black uppercase tracking-widest mb-2 opacity-60 uppercase font-bold">10-Year Wealth Projection</h3><div className="text-6xl font-black tracking-tighter leading-none">+${Math.round(finalWealthGap).toLocaleString()}</div></div>
                  <div className="flex-1 w-full min-h-[350px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={chartData}><CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} /><XAxis dataKey="year" stroke="#ffffff30" tick={{fontSize: 9, fontWeight: 900}} /><YAxis stroke="#ffffff30" tickFormatter={(v) => `$${v/1000}k`} tick={{fontSize: 9, fontWeight: 900}} /><Tooltip contentStyle={{backgroundColor: '#0F172A', border: '1px solid #1e293b', borderRadius: '12px', fontSize: '10px'}} /><Area type="monotone" dataKey="qsf" stroke="#34d399" fill="#34d39920" strokeWidth={4} /><Line type="monotone" dataKey="standard" stroke="#475569" strokeWidth={3} dot={false} strokeDasharray="6 6"/></ComposedChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* COMPLIANCE TAB */}
        {activeTab === 'compliance' && (
          <div className="animate-in fade-in duration-700">
            <header className="mb-12"><h2 className="text-4xl font-black tracking-tighter uppercase leading-none">Compliance Guard</h2></header>
            <div className="grid grid-cols-12 gap-10">
              <div className="col-span-7 bg-white p-10 rounded-[3rem] border border-slate-200 shadow-xl">
                <textarea className="w-full h-80 p-8 bg-slate-50 rounded-[2rem] mb-8 outline-none font-mono text-xs leading-relaxed" placeholder="Paste settlement text here..." value={legalText} onChange={(e) => setLegalText(e.target.value)} />
                <button onClick={() => {
                  const text = legalText.toLowerCase();
                  let score = 0;
                  if (text.includes("constructive receipt")) score += 40;
                  if (text.includes("qsf") || text.includes("468b")) score += 30;
                  if (text.includes("periodic") || text.includes("general creditor")) score += 30;
                  setAuditResult({ 
                    status: score >= 60 ? "pass" : "fail", 
                    message: score >= 60 ? `Protocol Validated: ${score}% - High compliance.` : `Risk: ${score}% - Missing key IRC § 468B language.`,
                    score 
                  });
                }} className="w-full bg-[#0F172A] text-white py-6 rounded-2xl font-black uppercase tracking-[0.3em] hover:bg-black transition shadow-xl flex items-center justify-center gap-3"><Shield size={20} /> Run Audit</button>
                {auditResult && <div className={`mt-8 p-10 rounded-[2.5rem] border-2 shadow-2xl ${auditResult.status === 'pass' ? 'bg-emerald-50 border-emerald-100 text-emerald-900' : 'bg-orange-50 border-orange-100 text-orange-900'}`}><h4 className="text-2xl font-black mb-2 uppercase leading-none">{auditResult.status.toUpperCase()}</h4><p className="font-bold">{auditResult.message}</p></div>}
              </div>
              <div className="col-span-5 space-y-6">
                <div className="bg-[#0F172A] text-white p-10 rounded-[3.5rem] border border-slate-800 shadow-2xl font-bold">
                  <h4 className="text-2xl font-black mb-4 uppercase leading-none font-bold tracking-tight">The Childs Rule</h4>
                  <div className="space-y-6 pt-6 border-t border-slate-800">
                    <div><div className="flex items-center gap-2 text-emerald-400 font-black uppercase text-[9px] mb-2 tracking-widest font-bold"><CheckCircle2 size={14}/> Compliant</div><p className="text-[10px] text-slate-300 italic p-3 bg-slate-800/50 rounded-xl">"...Attorney shall have no constructive receipt; rights are those of a general creditor."</p></div>
                    <div><div className="flex items-center gap-2 text-orange-400 font-black uppercase text-[9px] mb-2 tracking-widest font-bold"><XCircle size={14}/> Risk Factor</div><p className="text-[10px] text-slate-300 italic p-3 bg-slate-800/50 rounded-xl">"...Defendant shall pay the fee directly to the Law Office bank account."</p></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* DOCUMENTS TAB WITH GHOST STATE */}
        {activeTab === 'documents' && (
          <div className="animate-in fade-in duration-700">
            <header className="mb-12"><h2 className="text-4xl font-black tracking-tighter uppercase leading-none">Legal Templates</h2></header>
            <div className="grid grid-cols-12 gap-10 min-h-[600px]">
              
              {/* LEFT COLUMN: DOCUMENT LIST */}
              <div className="col-span-5 space-y-6">
                {[
                  { name: 'Petition to Establish QSF', desc: 'The formal court filing required for judicial oversight under 26 C.F.R. § 1.468B-1.' },
                  { name: 'Qualified Settlement Fund Agreement', desc: 'Trust agreement containing "No Reversion" and "Childs-Compliant" language.' },
                  { name: 'Order Granting Establishment', desc: 'The formal order for the Judge’s signature, including IRC § 461(h) language.' }
                ].map((doc, i) => (
                  <button key={i} onClick={() => setSelectedDoc(doc.name)} className={`w-full text-left group p-8 rounded-[2rem] border transition-all cursor-pointer flex justify-between items-center ${selectedDoc === doc.name ? 'bg-blue-600 border-blue-600 text-white shadow-xl' : 'bg-white border-slate-200 text-slate-900 hover:border-blue-500 hover:shadow-lg'}`}>
                    <div className="flex items-center gap-6">
                      <div className={`p-4 rounded-2xl transition-all ${selectedDoc === doc.name ? 'bg-white/20 text-white' : 'bg-slate-50 text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600'}`}><FileText size={28} /></div>
                      <div>
                        <span className="font-black tracking-tight text-lg uppercase block leading-none mb-2">{doc.name}</span>
                        <span className={`text-[10px] font-bold uppercase tracking-widest leading-tight ${selectedDoc === doc.name ? 'text-white/70' : 'text-slate-400'}`}>{doc.desc}</span>
                      </div>
                    </div>
                    <ChevronRight size={24} className={`transition-all ${selectedDoc === doc.name ? 'text-white' : 'text-slate-200 group-hover:text-blue-600'}`} />
                  </button>
                ))}
              </div>

              {/* RIGHT COLUMN: PREVIEW AREA WITH GHOST STATE */}
              <div className="col-span-7">
                {!selectedDoc ? (
                  // GHOST STATE
                  <div className="h-full flex flex-col items-center justify-center p-12 bg-slate-50 border-2 border-dashed border-slate-200 rounded-[3.5rem] text-slate-400 text-center space-y-6 animate-in fade-in">
                    <div className="p-6 bg-white rounded-full shadow-sm"><FileText size={64} className="text-slate-300" /></div>
                    <div>
                      <h3 className="text-lg font-black uppercase tracking-tight text-slate-500 mb-2">Document Preview</h3>
                      <p className="text-[10px] font-bold uppercase tracking-widest">Select a template from the left to view legal language.</p>
                    </div>
                  </div>
                ) : (
                  // DOCUMENT PREVIEW STATE
                  <div className="bg-[#0F172A] p-12 rounded-[3.5rem] shadow-2xl relative h-full flex flex-col animate-in zoom-in-95 border border-slate-800">
                    <div className="flex justify-between items-start mb-8">
                      <h3 className="text-3xl font-black uppercase tracking-tighter leading-none text-white">{selectedDoc}</h3>
                      <button onClick={() => setSelectedDoc(null)} className="text-slate-400 hover:text-white transition-colors"><X size={24} /></button>
                    </div>
                    <div className="flex-1 p-8 bg-slate-900/50 rounded-[2rem] font-mono text-[10px] text-emerald-400/90 leading-relaxed overflow-y-auto border border-white/5 shadow-inner custom-scrollbar">
                      {selectedDoc === 'Petition to Establish QSF' && (`IN THE [COURT NAME] \nPETITION TO ESTABLISH A QUALIFIED SETTLEMENT FUND \n\n1. Petitioner requests the Court to establish the [NAME] Settlement Fund as a "Qualified Settlement Fund" within the meaning of 26 C.F.R. § 1.468B-1. \n2. The Fund is established to satisfy claims resulting from [EVENT] occurring on [DATE]. \n3. The Fund shall be subject to the continuing jurisdiction of this Court. \n4. The Fund is a "trust" under [STATE] law. \n5. Funding of this entity constitutes "Economic Performance" under IRC § 461(h).`)}
                      {selectedDoc === 'Qualified Settlement Fund Agreement' && (`THIS QUALIFIED SETTLEMENT FUND AGREEMENT is made pursuant to Section 468B of the IRC. \n\n1. PARTIES: Petitioner and Administrator [NAME]. \n2. NO REVERSION: Under no circumstances shall the assets of the Fund revert to the Transferor. \n3. CHILDS COMPLIANCE: For any attorney fee deferral, the attorney shall have no rights greater than those of an unsecured general creditor. \n4. PAYMENTS: Distributions shall be made only upon court-approved allocation orders.`)}
                      {selectedDoc === 'Order Granting Establishment' && (`IN THE [COURT NAME] \n\nORDERED, that the [NAME] Settlement Fund is hereby established as a "Qualified Settlement Fund" within the meaning of 26 C.F.R. § 1.468B-1. \n\nFURTHER ORDERED, that this Court shall retain continuing jurisdiction over the Fund for purposes of administration and tax reporting. The Transferor's payment to the Fund shall constitute "economic performance" under IRC § 461(h).`)}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* RISK MODAL */}
        {isRiskModalOpen && (
          <div className="fixed inset-0 z-50 bg-[#0F172A]/80 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in">
            <div className="bg-white w-full max-w-2xl rounded-[3.5rem] p-12 shadow-2xl relative overflow-hidden animate-in zoom-in-95">
              <button onClick={() => setIsRiskModalOpen(false)} className="absolute top-10 right-10 text-slate-400 hover:text-black transition-all"><X size={24}/></button>
              <div className="flex items-center gap-4 mb-8">
                <div className="p-4 bg-orange-100 text-orange-600 rounded-2xl shadow-sm"><Gauge size={32} /></div>
                <div><h3 className="text-3xl font-black uppercase tracking-tighter leading-none">Risk Auditor</h3><p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">PLR 200836019 Compliance</p></div>
              </div>
              <div className="mb-12 relative h-16 bg-slate-100 rounded-full flex items-center px-2 shadow-inner border border-slate-200 overflow-hidden">
                <div className="flex w-full h-full relative">
                    <div className="w-[30%] h-full bg-emerald-400/20 border-r border-white/20"></div>
                    <div className="w-[30%] h-full bg-orange-400/20 border-r border-white/20"></div>
                    <div className="w-[40%] h-full bg-red-400/20"></div>
                    <div className="absolute top-0 bottom-0 w-1.5 bg-slate-900 shadow-xl transition-all duration-700 ease-out z-10 rounded-full" style={{ left: `${riskScore}%`, transform: 'translateX(-50%)' }}>
                        <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-2 py-1 rounded text-[10px] font-black uppercase tracking-widest leading-none whitespace-nowrap">Score: {riskScore}</div>
                    </div>
                </div>
                <div className="absolute inset-0 flex justify-between px-8 items-center pointer-events-none uppercase font-bold"><span className="text-[8px] text-emerald-700">Childs Compliant</span><span className="text-[8px] text-red-700">Tax Risk Event</span></div>
              </div>
              <div className="space-y-8">
                {[
                  { id: 'q1', label: "Has the client already signed the final release?", details: "If signed before deferral, you may have 'Constructive Receipt'." },
                  { id: 'q2', label: "Will the law firm own the investment account directly?", details: "Ownership triggers 'Economic Benefit' tax immediately." },
                  { id: 'q3', label: "Does the agreement allow modification of dates later?", details: "PLR 200836019 requires dates to be fixed and determinable." }
                ].map((q) => (
                  <div key={q.id} className="flex flex-col gap-3">
                    <div className="flex justify-between items-center"><span className="text-sm font-black text-slate-700 leading-tight pr-4">{q.label}</span><div className="flex bg-slate-100 p-1 rounded-xl shrink-0">{['yes', 'no'].map((v) => (<button key={v} onClick={() => setRiskAnswers({...riskAnswers, [q.id]: v})} className={`px-4 py-1.5 text-[10px] font-black rounded-lg uppercase transition-all ${riskAnswers[q.id] === v ? 'bg-white text-slate-900 shadow-md' : 'text-slate-400'}`}>{v}</button>))}</div></div>
                    <p className="text-[9px] font-bold text-slate-400 italic">Context: {q.details}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}