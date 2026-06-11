// === Journey Management — creation.jsx ===
const { useState: useStateC } = React;

function TplThumb({ grad, lanes }) {
  return (
    <svg className="mini" viewBox="0 0 260 120" preserveAspectRatio="xMidYMid slice">
      <rect width="260" height="120" fill="#fff"/>
      <rect x="0" y="0" width="260" height="26" fill={grad ? undefined : "#1B3380"} />
      <defs><linearGradient id={"g"+grad} x1="0" x2="1"><stop offset="0" stopColor="#1B3380"/><stop offset="1" stopColor="#1B87E6"/></linearGradient></defs>
      {[0,1,2,3].map(i=> <rect key={i} x={10+i*62} y={7} width={54} height={12} rx={6} fill={["#16A34A","#1B87E6","#7C3AED","#EA580C"][i]} opacity=".9"/>)}
      {Array.from({length:lanes||5}).map((_,r)=> (
        <g key={r}>
          <rect x={0} y={34+r*15} width={260} height={14} fill={r%2?"#F7F8FA":"#fff"}/>
          {[0,1,2,3].map(i=> <rect key={i} x={10+i*62} y={37+r*15} width={48} height={8} rx={2} fill={["#EAF4FD","#FEE2E2","#DCFCE7","#F7F8FA"][r%4]}/>)}
        </g>
      ))}
    </svg>
  );
}

function CreateModal({ board, onClose, onCreate }) {
  const [tab, setTab] = useStateC("template");
  const [cat, setCat] = useStateC("all");
  const [sel, setSel] = useStateC("t1");
  const [name, setName] = useStateC("");
  const [prompt, setPrompt] = useStateC("");
  const [gen, setGen] = useStateC(false);

  const visible = TEMPLATES.filter(t => cat==="all" || t.cat===cat);
  const selTpl = TEMPLATES.find(t=>t.id===sel);

  const promptChips = [
    "B2B SaaS free-trial to paid conversion",
    "Patient journey for a telehealth visit",
    "Retail returns & exchange experience",
    "Employee first 90 days onboarding",
  ];

  const doCreate = (mode) => {
    onCreate({ mode, name: name || (mode==="template" ? selTpl.name : mode==="ai" ? "AI journey draft" : "Untitled journey"), board });
  };
  const doGenerate = () => {
    setGen(true);
    setTimeout(()=> onCreate({ mode:"ai", name: name || "AI journey draft", board, prompt }), 1600);
  };

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={e=>e.stopPropagation()}>
        <div className="modal__head">
          <div>
            <h2>Create a journey map</h2>
            <div className="sub">{board ? <>in <strong style={{color:"var(--fg-2)"}}>{board.name}</strong></> : "Choose how you'd like to start"}</div>
          </div>
          <button className="btn-icon" onClick={onClose}><Ic name="x" size={18}/></button>
        </div>
        <div className="modal__tabs">
          <button className={tab==="template"?"on":""} onClick={()=>setTab("template")}><Ic name="template" size={16}/>Templates</button>
          <button className={tab==="blank"?"on":""} onClick={()=>setTab("blank")}><Ic name="blank" size={16}/>Blank canvas</button>
          <button className={tab==="ai"?"on":""} onClick={()=>setTab("ai")}><Ic name="sparkle" size={16}/>Generate with AI</button>
        </div>

        <div className="modal__body">
          {tab==="template" && (
            <div className="tpl-layout">
              <div className="tpl-cats">
                {TPL_CATS.map(c=> (
                  <button key={c.id} className={cat===c.id?"on":""} onClick={()=>setCat(c.id)}>
                    <Ic name={c.icon} size={15}/>{c.name}
                    {c.id!=="all" && <span className="c">{TEMPLATES.filter(t=>t.cat===c.id).length}</span>}
                  </button>
                ))}
              </div>
              <div className="tpl-grid">
                {visible.map(t=> (
                  <div key={t.id} className={"tpl-card"+(sel===t.id?" sel":"")} onClick={()=>setSel(t.id)}>
                    <div className="thumb"><TplThumb grad={t.grad} lanes={t.lanes}/></div>
                    <div className="b">
                      <h4>{t.name}</h4>
                      <p>{t.desc}</p>
                      <div className="tags">
                        {t.tags.map(tag=> <span key={tag} className="chip" style={{fontSize:11, padding:"2px 8px"}}>{tag}</span>)}
                        <span className="chip" style={{fontSize:11, padding:"2px 8px", background:"transparent", color:"var(--fg-3)"}}>{t.lanes} lanes</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab==="blank" && (
            <div style={{maxWidth:520, margin:"8px auto", textAlign:"center"}}>
              <div style={{height:170, borderRadius:14, border:"1px solid var(--border-1)", overflow:"hidden", marginBottom:20}}>
                <TplThumb lanes={3}/>
              </div>
              <h3 style={{fontSize:18, fontWeight:600, margin:"0 0 8px"}}>Start from a blank canvas</h3>
              <p style={{fontSize:14, color:"var(--fg-3)", lineHeight:1.55, margin:"0 0 20px"}}>
                A clean grid with one stage and a sentiment lane. Add stages, lanes and notes as you go — perfect for live workshops.
              </p>
              <div className="field" style={{textAlign:"left"}}>
                <label>Map name</label>
                <input placeholder="e.g. Checkout experience — current state" value={name} onChange={e=>setName(e.target.value)}/>
              </div>
            </div>
          )}

          {tab==="ai" && (
            <div style={{maxWidth:580, margin:"0 auto"}}>
              <div className="ai-box">
                <div style={{display:"flex", alignItems:"center", gap:8, marginBottom:12, fontWeight:600, color:"var(--qp-blue-dark)"}}>
                  <Ic name="sparkle" size={18}/> Describe the journey you want to map
                </div>
                <textarea placeholder="e.g. The journey of a first-time customer onboarding onto our B2B analytics platform, from sign-up through to their first shared report…" value={prompt} onChange={e=>setPrompt(e.target.value)} />
                <div className="ai-chips">
                  {promptChips.map(c=> <button key={c} className="ai-chip" onClick={()=>setPrompt(c)}>{c}</button>)}
                </div>
              </div>
              <p style={{fontSize:12.5, color:"var(--fg-3)", marginTop:14, display:"flex", alignItems:"center", gap:7}}>
                <Ic name="bulb" size={15}/> AI drafts stages, sentiment, actions, pain points & opportunities. You stay in control — edit anything after.
              </p>
              <div className="field" style={{marginTop:14}}>
                <label>Map name <span style={{fontWeight:400, color:"var(--fg-4)"}}>(optional)</span></label>
                <input placeholder="Auto-named from your prompt" value={name} onChange={e=>setName(e.target.value)}/>
              </div>
            </div>
          )}
        </div>

        <div className="modal__foot">
          <span style={{fontSize:12.5, color:"var(--fg-3)", display:"flex", alignItems:"center", gap:7}}>
            <Ic name="people" size={15}/> Collaborators from {board ? board.name : "this board"} get access automatically
          </span>
          <div style={{display:"flex", gap:10}}>
            <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
            {tab==="template" && <button className="btn btn-primary" onClick={()=>doCreate("template")}>Use this template<Ic name="chevright" size={15}/></button>}
            {tab==="blank" && <button className="btn btn-primary" onClick={()=>doCreate("blank")}>Create blank map<Ic name="chevright" size={15}/></button>}
            {tab==="ai" && <button className="btn btn-primary" disabled={!prompt||gen} onClick={doGenerate}>{gen ? <><span className="spinner"/>Generating…</> : <><Ic name="sparkle" size={15}/>Generate map</>}</button>}
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { CreateModal, TplThumb });
