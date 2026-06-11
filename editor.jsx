// === Journey Management — editor.jsx ===
const { useState: uS, useEffect: uE, useRef: uR, useCallback: uC } = React;

const clone = (o) => JSON.parse(JSON.stringify(o));
let _nid = 100;
const nid = () => "n" + (++_nid);

// ---------- right inspector ----------
function Inspector({ tab, setTab, map, sel, setSel, updateNote, deleteNote, addAISuggestion, toast, onClose }) {
  const lt = sel.kind === "note" ? LANE_TYPES[sel.laneType] : null;
  return (
    <aside className="inspector">
      <div className="inspector__head">
        <h3>{tab==="props" ? "Properties" : tab==="comments" ? "Comments" : "AI assistant"}</h3>
        <div style={{display:"flex", alignItems:"center", gap:8}}>
          <div className="segmented" style={{padding:2}}>
            <button className={tab==="props"?"on":""} style={{padding:"5px 8px"}} title="Properties" onClick={()=>setTab("props")}><Ic name="settings" size={14}/></button>
            <button className={tab==="comments"?"on":""} style={{padding:"5px 8px"}} title="Comments" onClick={()=>setTab("comments")}><Ic name="comment" size={14}/></button>
            <button className={tab==="ai"?"on":""} style={{padding:"5px 8px"}} title="AI" onClick={()=>setTab("ai")}><Ic name="sparkle" size={14}/></button>
          </div>
          <button className="btn-icon" title="Hide panel" onClick={onClose}><Ic name="chevright" size={18}/></button>
        </div>
      </div>
      <div className="inspector__body">
        {tab==="props" && sel.kind==="note" && (
          <>
            <div className="insp-sec">
              <h4 style={{display:"flex",alignItems:"center",gap:8}}><span className="ic" style={{width:20,height:20,borderRadius:5,display:"inline-flex",alignItems:"center",justifyContent:"center",background:lt.bg,color:lt.color}}><Ic name={lt.icon} size={12}/></span>{lt.name}</h4>
              <div className="insp-field">
                <label>Content</label>
                <textarea rows={3} value={sel.text} onChange={e=>{setSel({...sel, text:e.target.value}); updateNote(sel.id, e.target.value);}}/>
              </div>
            </div>
            {sel.laneType==="pain" && (
              <div className="insp-sec">
                <h4>Severity</h4>
                <div className="swatches">
                  {[["High","#DC2626"],["Medium","#F59E0B"],["Low","#16A34A"]].map(([l,c])=>(
                    <span key={l} className="chip" style={{cursor:"pointer",background:c+"22",color:c,fontWeight:600}}>{l}</span>
                  ))}
                </div>
              </div>
            )}
            <div className="insp-sec">
              <h4>Linked insights</h4>
              <div className="ai-suggestion" style={{background:"var(--qp-gray-50)",borderColor:"var(--border-1)"}}>
                <div style={{display:"flex",alignItems:"center",gap:7,fontSize:12.5,color:"var(--fg-2)"}}><Ic name="link" size={14}/>Link a survey, verbatim or metric</div>
              </div>
            </div>
            <button className="btn btn-ghost btn-sm" style={{color:"var(--qp-danger)",justifyContent:"flex-start"}} onClick={()=>deleteNote(sel.id)}><Ic name="trash" size={14}/>Delete</button>
          </>
        )}
        {tab==="props" && sel.kind==="persona" && (
          <>
            <div className="insp-sec">
              <h4>Persona</h4>
              <div className="insp-field"><label>Name</label><input defaultValue={((map.personas||[])[map.activePersona||0]||{}).name||""}/></div>
              <div className="insp-field"><label>Segment / role</label><input defaultValue={((map.personas||[])[map.activePersona||0]||{}).role||""}/></div>
            </div>
            <div className="insp-sec">
              <h4>Scenario</h4>
              <div className="insp-field"><textarea rows={3} defaultValue="Maya is setting up the platform for a 40-person ops team after switching from spreadsheets."/></div>
            </div>
          </>
        )}
        {tab==="props" && sel.kind==="none" && (
          <>
            <div className="insp-sec">
              <h4>Map layers</h4>
              {map.lanes.map(l=>{ const t=LANE_TYPES[l.type]; return (
                <div className="insp-row" key={l.id}>
                  <label style={{display:"flex",alignItems:"center",gap:9}}><span className="ic" style={{width:22,height:22,borderRadius:6,display:"inline-flex",alignItems:"center",justifyContent:"center",background:t.bg,color:t.color}}><Ic name={t.icon} size={12}/></span>{t.name}</label>
                  <Ic name="eye" size={15}/>
                </div>
              );})}
            </div>
            <div className="insp-sec">
              <h4>Display</h4>
              <div className="insp-row"><label>Show sentiment curve</label><div className="switch on"/></div>
              <div className="insp-row"><label>Show linked metrics</label><div className="switch on"/></div>
              <div className="insp-row"><label>Color by stage</label><div className="switch on"/></div>
            </div>
            <div className="insp-sec">
              <h4>About this map</h4>
              <p style={{fontSize:12.5,color:"var(--fg-3)",lineHeight:1.5,margin:0}}>Select any cell, note, persona or stage to edit its properties here.</p>
            </div>
          </>
        )}

        {tab==="comments" && (
          <>
            {map.comments.map(c=> (
              <div className="comment" key={c.id}>
                <div className="avatar" style={{background:PEOPLE[c.by].color}}>{PEOPLE[c.by].initials}</div>
                <div className="body">
                  <div className="top"><span className="nm">{PEOPLE[c.by].name}</span><span className="t">{c.time} ago</span></div>
                  <div className="txt"><span className="at">@{c.at}</span> {c.text}</div>
                </div>
              </div>
            ))}
            <div className="comment" style={{border:0}}>
              <div className="avatar" style={{background:PEOPLE.alex.color}}>{PEOPLE.alex.initials}</div>
              <div className="body"><input style={{width:"100%",border:"1px solid var(--border-1)",borderRadius:8,padding:"8px 11px",font:"400 13px var(--font-sans)",outline:"none"}} placeholder="Add a comment…  @mention"/></div>
            </div>
          </>
        )}

        {tab==="ai" && (
          <>
            <div className="ai-panel">
              <h4><Ic name="sparkle" size={15}/>Improve this map</h4>
              <p style={{fontSize:12.5,color:"var(--fg-2)",margin:"0 0 12px",lineHeight:1.5}}>Based on the dip in sentiment at <strong>Onboarding</strong> and 12 linked verbatims.</p>
              {AI_SUGGESTIONS.l_pain.map((s,i)=>(
                <div className="ai-suggestion" key={i}>
                  <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:5,fontSize:11,fontWeight:600,color:"var(--qp-danger)"}}><Ic name="warn" size={12}/>Pain point</div>
                  {s}
                  <div className="act"><button className="add" onClick={()=>addAISuggestion("l_pain","s3",s)}><Ic name="plus" size={12}/> Add to map</button><button className="dis">Dismiss</button></div>
                </div>
              ))}
              {AI_SUGGESTIONS.l_opp.map((s,i)=>(
                <div className="ai-suggestion" key={"o"+i}>
                  <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:5,fontSize:11,fontWeight:600,color:"var(--qp-success)"}}><Ic name="bulb" size={12}/>Opportunity</div>
                  {s}
                  <div className="act"><button className="add" onClick={()=>addAISuggestion("l_opp","s3",s)}><Ic name="plus" size={12}/> Add to map</button><button className="dis">Dismiss</button></div>
                </div>
              ))}
            </div>
            <button className="btn btn-secondary btn-sm" style={{justifyContent:"center"}} onClick={()=>toast("Summarized 47 responses into 5 themes")}><Ic name="wand" size={14}/>Summarize linked survey data</button>
          </>
        )}
      </div>
    </aside>
  );
}

// ---------- live cursors overlay ----------
function Cursors({ cursors }) {
  return cursors.map(c => (
    <div className="cursor" key={c.id} style={{left:c.x, top:c.y}}>
      <Ic name="cursor" size={20} />
      <span className="lbl" style={{background:PEOPLE[c.who].color}}>{PEOPLE[c.who].name.split(" ")[0]}</span>
    </div>
  )).map((el,i)=> <span key={i} style={{color:PEOPLE[cursors[i].who].color}}>{el}</span>);
}

// ---------- rollup view (Insights / Opportunities / Solutions / Metrics tabs) ----------
function RollupView({ map, tab, onJump }) {
  const typeMap = { Insights:["thought","insight"], Opportunities:["opp"], Solutions:["solution"], Metrics:["metric"] };
  const types = typeMap[tab] || [];
  const stage = (id) => map.stages.find(s=>s.id===id) || {};
  const meta = {
    Insights:{icon:"quote",accent:"#7C3AED"}, Opportunities:{icon:"rocket",accent:"#16A34A"},
    Solutions:{icon:"bulb",accent:"#1B87E6"}, Metrics:{icon:"insights",accent:"#0F4682"},
  }[tab] || {icon:"grid",accent:"#1B87E6"};
  const items = [];
  map.lanes.filter(l=>types.includes(l.type)).forEach(l=>{
    map.stages.forEach(s=> (map.cells[`${l.id}:${s.id}`]||[]).forEach(note=> items.push({ ...note, type:l.type, stageId:s.id })));
  });
  return (
    <div className="rollup">
      <div className="rollup__head">
        <h2><span className="ic" style={{color:meta.accent}}><Ic name={meta.icon} size={20}/></span>{tab}<span className="ct">{items.length}</span></h2>
        <p>Rolled up from every stage of <strong>{map.name}</strong> — edit on the Journey tab.</p>
      </div>
      {items.length===0 ? (
        <div className="rollup__empty">
          <div className="art" style={{color:meta.accent}}><Ic name={meta.icon} size={30}/></div>
          <h3>No {tab.toLowerCase()} yet</h3>
          <p>{tab==="Solutions" ? "Turn opportunities into solutions and track them here." : "Add "+tab.toLowerCase()+" on the Journey map and they’ll collect here."}</p>
          <button className="btn btn-primary" onClick={onJump}><Ic name="map" size={15}/>Go to Journey</button>
        </div>
      ) : tab==="Metrics" ? (
        <div className="rollup__metrics">
          {items.map((it,i)=>(
            <div className="metric linked" key={i} style={{minWidth:168}}>
              <div className="lab">{it.label}</div>
              <div className="val">{it.val}</div>
              {it.dl && <div className={"dl "+it.dir}><Ic name={it.dir==="up"?"arrowup":"arrowdn"} size={11}/>{it.dl}</div>}
              <div className="src"><Ic name="link" size={10}/>{it.src||"Manual"}</div>
              <div className="rollup__stage"><span className="dot" style={{background:stage(it.stageId).color}}/>{stage(it.stageId).name}</div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rollup__list">
          {items.map((it,i)=>(
            <div className={"rollup__item "+it.type} key={i}>
              <div className="rollup__stage"><span className="dot" style={{background:stage(it.stageId).color}}/>{stage(it.stageId).name}</div>
              <div className="rollup__txt">{it.text}{it.author && <span className="rollup__src"> · {it.author}</span>}</div>
              <div className="rollup__tags">{(it.tags||[]).map(t=> <span key={t} className="chip" style={{fontSize:11}}>{t}</span>)}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------- main editor ----------
function Editor({ mapId, initial, go, onMenu }) {
  const [map, setMap] = uS(()=> clone(initial || SEED_MAP));
  const [name, setName] = uS(map.name);
  const [sel, setSel] = uS({kind:"none"});
  const [tab, setTab] = uS("props");
  const [tool, setTool] = uS("select");
  const [zoom, setZoom] = uS(1);
  const [showInspector, setShowInspector] = uS(true);
  const [cursors, setCursors] = uS(map.cursors);
  const [toastMsg, setToastMsg] = uS(null);
  const [laneMenu, setLaneMenu] = uS(null); // {x,y,index} | null
  const [mapTab, setMapTab] = uS("Journey");
  const [fav, setFav] = uS(false);
  const [settingsMenu, setSettingsMenu] = uS(false);
  const [shareOpen, setShareOpen] = uS(false);
  const [personaMenu, setPersonaMenu] = uS(null); // {x,y} | null
  const padRef = uR(null);

  const toast = (m) => { setToastMsg(m); setTimeout(()=>setToastMsg(null), 2400); };

  // animate collaborator cursors (random walk)
  uE(()=>{
    const iv = setInterval(()=>{
      setCursors(cs => cs.map(c => ({...c,
        x: Math.max(360, Math.min(1500, c.x + (Math.random()-.5)*120)),
        y: Math.max(180, Math.min(720, c.y + (Math.random()-.5)*90)),
      })));
    }, 1600);
    return ()=>clearInterval(iv);
  },[]);

  uE(()=>{ if(sel.kind!=="none" && tab!=="props") setTab("props"); /* eslint-disable-next-line */ },[sel.kind]);

  // ---- mutations ----
  const editStage = (id, val) => setMap(m=>{ const c=clone(m); const s=c.stages.find(x=>x.id===id); if(s) s.name=val; return c; });
  const addStage = () => setMap(m=>{ const c=clone(m); const colors=["#16A34A","#1B87E6","#7C3AED","#EA580C","#DB2777","#0D9488"]; const id="s"+nid(); c.stages.push({id, name:"New stage", color:colors[c.stages.length%colors.length], touchpoints:[]}); c.sentiment[id]=.5; return c; });
  const addTouchpoint = (sid) => setMap(m=>{ const c=clone(m); const s=c.stages.find(x=>x.id===sid); s.touchpoints.push("New touchpoint"); return c; });
  const addNote = (lane, sid) => {
    if(lane.type==="channel"||lane.type==="metric"){ toast("Use the inspector to configure "+LANE_TYPES[lane.type].name.toLowerCase()); }
    setMap(m=>{ const c=clone(m); const key=`${lane.id}:${sid}`; c.cells[key]=c.cells[key]||[];
      if(lane.type==="channel") c.cells[key].push({id:nid(), chans:[["globe","Channel"]]});
      else if(lane.type==="metric") c.cells[key].push({id:nid(), label:"CSAT", val:"—", dl:"", dir:"up", linked:false});
      else c.cells[key].push({id:nid(), text:"New "+LANE_TYPES[lane.type].name.toLowerCase().replace(/s$/,"")});
      return c; });
  };
  const addAISuggestion = (laneId, sid, text) => { setMap(m=>{ const c=clone(m); const key=`${laneId}:${sid}`; c.cells[key]=c.cells[key]||[]; c.cells[key].push({id:nid(), text, tags:["AI"]}); return c; }); toast("Added to map ✓"); };
  const updateNote = (selId, text) => setMap(m=>{ const c=clone(m); const [lid,sid,nidv]=selId.split(":"); const arr=c.cells[`${lid}:${sid}`]; const nt=arr&&arr.find(x=>x.id===nidv); if(nt) nt.text=text; return c; });
  const deleteNote = (selId) => { setMap(m=>{ const c=clone(m); const [lid,sid,nidv]=selId.split(":"); const k=`${lid}:${sid}`; if(c.cells[k]) c.cells[k]=c.cells[k].filter(x=>x.id!==nidv); return c; }); setSel({kind:"none"}); };
  const addLaneOfType = (type) => { const idx = (laneMenu && laneMenu.index != null) ? laneMenu.index : map.lanes.length; setLaneMenu(null); setMap(m=>{ const c=clone(m); c.lanes.splice(idx, 0, {id:"l"+nid(), type}); return c; }); toast(LANE_TYPES[type].name+" row added"); };
  const openLaneMenu = (index, el) => { const r = el.getBoundingClientRect(); setLaneMenu({ index, x: Math.min(r.left, window.innerWidth-240), y: Math.min(r.bottom+6, window.innerHeight-380) }); };

  // ---- personas ----
  const onPersona = (action, arg) => {
    if (action === "select") { setMap(m=>({ ...clone(m), activePersona: arg })); setPersonaMenu(null); }
    else if (action === "add") {
      const el = arg; const r = el.getBoundingClientRect();
      setPersonaMenu({ x: Math.min(r.left, window.innerWidth-260), y: r.bottom+6 });
    }
  };
  const addPersona = (preset) => {
    setMap(m=>{ const c=clone(m); c.personas=c.personas||[]; const colors=["#EA580C","#DB2777","#0D9488","#1B87E6","#7C3AED","#16A34A"];
      const p = preset || { name:"New persona", role:"Describe this customer", initials:"N" };
      c.personas.push({ id:"pa"+nid(), color:colors[c.personas.length%colors.length], ...p });
      c.activePersona = c.personas.length-1; return c; });
    setPersonaMenu(null); toast("Persona added");
  };

  // ---- sentiment drag ----
  const onSentDrag = (e, sid, H, pad) => {
    e.preventDefault();
    const laneEl = e.currentTarget.closest(".sentlane");
    const rect = laneEl.getBoundingClientRect();
    const move = (ev) => {
      const rel = (ev.clientY - rect.top) / rect.height;
      let v = 1 - (rel * H - pad) / (H - pad*2);
      v = Math.max(0.05, Math.min(1, v));
      setMap(m=>{ const c=clone(m); c.sentiment[sid]=v; return c; });
    };
    const up = () => { window.removeEventListener("mousemove",move); window.removeEventListener("mouseup",up); };
    window.addEventListener("mousemove",move); window.addEventListener("mouseup",up);
  };

  const tools = [
    {k:"select", ic:"cursor", tip:"Select", kbd:"V"},
    {k:"hand", ic:"hand", tip:"Pan", kbd:"H"},
    {k:"note", ic:"note", tip:"Sticky note", kbd:"S"},
    {k:"comment", ic:"comment", tip:"Comment", kbd:"C"},
    {k:"shape", ic:"shapes", tip:"Shape"},
    {k:"image", ic:"image", tip:"Image / media"},
  ];

  const ji = JOURNEY_INDEX[mapId] || {};
  const wsId = ji.wsId || "default";
  const wsName = ji.wsName || "Default";
  const boardId = ji.boardId || "b_life";
  const boardName = ji.boardName || "Customer Lifecycle";

  return (
    <div className="editor">
      {/* navy app bar (global nav only) */}
      <AppBar
        onProduct={onMenu}
        crumbs={[
          {label:"Workspaces", onClick:()=>go({view:"workspaces"})},
          {label:wsName, onClick:()=>go({view:"workspace", wsId})},
          {label:boardName, onClick:()=>go({view:"board", wsId, boardId})},
        ]}
      />

      {/* ===== map header section (name + actions) ===== */}
      <div className="maphead">
        <div className="maphead__row maphead__row--title">
          <span className="maphead__glyph"><Ic name="journeyglyph" size={22}/></span>
          <input className="maphead__name" value={name} onChange={e=>setName(e.target.value)} aria-label="Map name"/>
          <button className="maphead__pill" onClick={()=>{setShowInspector(true); setTab("props"); setSel({kind:"none"});}}><Ic name="info" size={15}/>Details</button>
          <button className={"maphead__icon"+(fav?" fav":"")} title="Favorite" onClick={()=>setFav(f=>!f)}><Ic name="star" size={18} fill={fav?"currentColor":"none"}/></button>
          <button className="maphead__icon" title="More"><Ic name="more" size={18}/></button>
          <div className="maphead__spacer"/>
          <div className="presence">
            {["alex","priya","mei"].map((p,i)=> <div key={p} className="avatar" style={{background:PEOPLE[p].color, marginLeft:i?-8:0}} title={PEOPLE[p].name+" \u2014 editing"}>{PEOPLE[p].initials}</div>)}
            <span className="more">+2</span>
          </div>
          <button className="maphead__icon" title="Version history"><Ic name="history" size={18}/></button>
          <button className="maphead__pill solid" onClick={()=>setShareOpen(true)}><Ic name="share" size={15}/>Share</button>
          <div style={{position:"relative"}}>
            <button className={"maphead__icon"+(settingsMenu?" on":"")} title="Settings" onClick={()=>setSettingsMenu(v=>!v)}><Ic name="settings" size={18}/></button>
            {settingsMenu && (
              <>
                <div style={{position:"fixed", inset:0, zIndex:79}} onClick={()=>setSettingsMenu(false)}/>
                <div className="menu" style={{right:0, top:42, left:"auto", minWidth:208}}>
                  <button onClick={()=>{setSettingsMenu(false); toast("Export — PDF / PNG / CSV");}}><span className="ic"><Ic name="download" size={16}/></span>Export…</button>
                  <button onClick={()=>{setSettingsMenu(false); toast("Map duplicated");}}><span className="ic"><Ic name="copy" size={16}/></span>Duplicate map</button>
                  <button onClick={()=>{setSettingsMenu(false); setShowInspector(true); setTab("props"); setSel({kind:"none"});}}><span className="ic"><Ic name="sliders" size={16}/></span>Map settings</button>
                  <div className="sep"/>
                  <button onClick={()=>{setSettingsMenu(false); toast("Moved to board");}}><span className="ic"><Ic name="board" size={16}/></span>Move to board…</button>
                  <button className="danger" onClick={()=>{setSettingsMenu(false); toast("Map deleted");}}><span className="ic"><Ic name="trash" size={16}/></span>Delete map</button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* persona add menu */}
      {personaMenu && (
        <>
          <div style={{position:"fixed", inset:0, zIndex:79}} onClick={()=>setPersonaMenu(null)}/>
          <div className="menu" style={{left:personaMenu.x, top:personaMenu.y, minWidth:236}}>
            <div className="mh">Add a persona</div>
            {[
              {name:"Devon — IT Approver", role:"IT & security · enterprise", initials:"D"},
              {name:"Lena — Daily User", role:"Analyst · end user", initials:"L"},
              {name:"Sofia — Procurement", role:"Finance · buyer", initials:"S"},
            ].map(p=> (
              <button key={p.name} onClick={()=>addPersona(p)}><span className="ic"><Ic name="people" size={16}/></span><span style={{display:"flex",flexDirection:"column",lineHeight:1.25}}><strong style={{fontWeight:600}}>{p.name}</strong><span style={{fontSize:11.5,color:"var(--fg-3)"}}>{p.role}</span></span></button>
            ))}
            <div className="sep"/>
            <button onClick={()=>addPersona(null)}><span className="ic"><Ic name="plus" size={16}/></span>Blank persona</button>
            <button onClick={()=>{setPersonaMenu(null); toast("Import from QuestionPro audience");}}><span className="ic"><Ic name="import" size={16}/></span>Import from audience</button>
          </div>
        </>
      )}

      {/* body */}
      <div className="ebody">
        {/* lane / row type picker popover */}
        {laneMenu && (
          <>
            <div style={{position:"fixed", inset:0, zIndex:79}} onClick={()=>setLaneMenu(null)}/>
            <div className="menu" style={{left:laneMenu.x, top:laneMenu.y}}>
              <div className="mh">Add a row</div>
              {LANE_MENU_ORDER.map(k=> { const t=LANE_TYPES[k]; return (
                <button key={k} onClick={()=>addLaneOfType(k)}><span className="ic" style={{color:t.color}}><Ic name={t.icon} size={16}/></span>{t.name}</button>
              );})}
            </div>
          </>
        )}

        {/* viewport */}
        <div className="viewport" onClick={()=>setSel({kind:"none"})} style={{cursor: tool==="hand"?"grab":"default"}}>
          {mapTab === "Journey" ? (
          <div className="canvas-pad" ref={padRef} style={{transform:`scale(${zoom})`}}>
            <div style={{position:"relative"}} onClick={e=>e.stopPropagation()}>
              <JourneyGrid map={map} sel={sel} setSel={setSel} addNote={addNote} addTouchpoint={addTouchpoint} addStage={addStage} addLane={(el)=>openLaneMenu(map.lanes.length, el)} editStage={editStage} onSentDrag={onSentDrag} onInsertLane={openLaneMenu} onPersona={onPersona}/>

              {/* sticky notes */}
              {map.stickies.map(s=> (
                <div key={s.id} className={"sticky "+s.color} style={{left:s.x, top:s.y}}>
                  {s.text}
                  <div className="who">— {s.who}</div>
                </div>
              ))}
              {/* comment pins */}
              {map.comments.map(c=> (
                <div key={c.id} className="cpin" style={{left:c.x, top:c.y}} onClick={(e)=>{e.stopPropagation(); setShowInspector(true); setTab("comments");}}>
                  <div className="bub">{c.n}</div>
                </div>
              ))}
              {/* live cursors */}
              {cursors.map(c=> (
                <div className="cursor" key={c.id} style={{left:c.x, top:c.y, color:PEOPLE[c.who].color}}>
                  <Ic name="cursor" size={20}/>
                  <span className="lbl" style={{background:PEOPLE[c.who].color}}>{PEOPLE[c.who].name.split(" ")[0]}</span>
                </div>
              ))}
            </div>
          </div>
          ) : (
            <RollupView map={map} tab={mapTab} onJump={()=>setMapTab("Journey")}/>
          )}

          {mapTab === "Journey" && <>
          {/* bottom-left: undo/redo + zoom */}
          <div className="ebar" onClick={e=>e.stopPropagation()}>
            <button title="Undo"><Ic name="undo" size={16}/></button>
            <button title="Redo"><Ic name="redo" size={16}/></button>
            <div className="sep"/>
            <button title="Fit to screen" onClick={()=>setZoom(1)}><Ic name="frame" size={16}/></button>
            <button onClick={()=>setZoom(z=>Math.max(.4, +(z-.1).toFixed(2)))}><Ic name="zoomout" size={16}/></button>
            <span className="zlvl" onClick={()=>setZoom(1)}>{Math.round(zoom*100)}%</span>
            <button onClick={()=>setZoom(z=>Math.min(2, +(z+.1).toFixed(2)))}><Ic name="zoomin" size={16}/></button>
          </div>

          {/* AI fab */}
          <button className="ai-fab" onClick={(e)=>{e.stopPropagation(); setShowInspector(true); setTab("ai");}}>
            <Ic name="sparkle" size={18} /><span>Ask AI</span>
          </button>
          </>}
        </div>

        {/* inspector */}
        {showInspector
          ? <Inspector tab={tab} setTab={setTab} map={map} sel={sel} setSel={setSel} updateNote={updateNote} deleteNote={deleteNote} addAISuggestion={addAISuggestion} toast={toast} onClose={()=>setShowInspector(false)}/>
          : <button className="inspector-reopen" title="Show panel" onClick={()=>setShowInspector(true)}><Ic name="chevleft" size={18}/></button>}
      </div>

      {toastMsg && <div className="toast"><Ic name="check" size={16}/>{toastMsg}</div>}
      <ShareModal open={shareOpen} onClose={()=>setShareOpen(false)} mapName={name} toast={toast}/>
    </div>
  );
}

Object.assign(window, { Editor, Inspector, RollupView });
