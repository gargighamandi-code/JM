// === Journey Management — editor-canvas.jsx ===
// Pure-ish rendering of the journey grid given map state + callbacks.

const EMO = (v) => v >= .75 ? "😍" : v >= .6 ? "🙂" : v >= .45 ? "😐" : v >= .3 ? "🙁" : "😣";

// ---- sentiment / emotion curve lane (spans all stage columns) ----
function SentimentLane({ stages, sentiment, onDrag }) {
  const n = stages.length;
  const H = 130, pad = 18;
  const xs = (i) => ((i + 0.5) / n) * 100;
  const ys = (v) => pad + (1 - v) * (H - pad * 2);
  const vals = stages.map(s => sentiment[s.id] ?? .5);
  const path = vals.map((v,i)=> `${i?"L":"M"} ${xs(i)} ${ys(v)}`).join(" ");
  const area = `${path} L ${xs(n-1)} ${H} L ${xs(0)} ${H} Z`;
  return (
    <div className="sentlane" style={{gridColumn:`2 / ${n+2}`, position:"relative", minHeight:H}}>
      <svg viewBox={`0 0 100 ${H}`} preserveAspectRatio="none" style={{height:H, width:"100%"}}>
        <defs>
          <linearGradient id="sg" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#1B87E6" stopOpacity=".16"/>
            <stop offset="100%" stopColor="#1B87E6" stopOpacity="0"/>
          </linearGradient>
        </defs>
        {[.25,.5,.75].map(g=> <line key={g} x1="0" x2="100" y1={ys(g)} y2={ys(g)} stroke="#EEF0F4" strokeWidth=".5" vectorEffect="non-scaling-stroke" strokeDasharray="2 3"/>)}
        <path d={area} fill="url(#sg)"/>
        <path d={path} fill="none" stroke="#1B87E6" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
      {vals.map((v,i)=> (
        <div key={i} className="sent-emoji" title="Drag to adjust sentiment"
          style={{ left:`${xs(i)}%`, top: ys(v)/H*100+"%" }}
          onMouseDown={(e)=>onDrag(e, stages[i].id, H, pad)}>
          {EMO(v)}
        </div>
      ))}
    </div>
  );
}

// ---- a single note card ----
function NoteCard({ note, type, selected, onSelect }) {
  const cls = { action:"action", thought:"thought", pain:"pain", opp:"opp" }[type] || "";
  return (
    <div className={`note ${cls}${selected?" sel":""}`} onClick={(e)=>{e.stopPropagation(); onSelect();}}>
      {type==="thought" && <Ic name="quote" size={13}/>}
      <div>{note.text}</div>
      {note.tags && <div className="tagrow">
        {note.tags.map(t=> <span key={t} className="chip" style={{fontSize:10.5, padding:"2px 7px", background:type==="pain"?"#fff":"rgba(255,255,255,.6)"}}>{t}</span>)}
      </div>}
      {note.author && <div className="meta"><Ic name="people" size={11}/>Verbatim · {note.author}</div>}
    </div>
  );
}

// ---- channel / touchpoint cell ----
function ChannelCell({ note }) {
  return (
    <div className="chanrow">
      {note.chans.map(([ic,lbl],i)=> <span key={lbl+i} className="chan"><Ic name={ic} size={13}/>{lbl}</span>)}
    </div>
  );
}

// ---- insert-row handle (appears on lane hover; spans full width) ----
function InsertHandle({ where, onInsert }) {
  return (
    <button className={"lane-insert "+where} title="Add row here"
      onClick={(e)=>{ e.stopPropagation(); onInsert(e.currentTarget); }}>
      <span className="li-btn"><Ic name="plus" size={14}/></span>
      <span className="li-line"/>
    </button>
  );
}

// ---- metric cell ----
function MetricCell({ note }) {
  return (
    <div className="metricwrap">
      <div className={"metric"+(note.linked?" linked":"")}>
        <div className="lab">{note.label}</div>
        <div className="val">{note.val}</div>
        <div className={"dl "+note.dir}><Ic name={note.dir==="up"?"arrowup":"arrowdn"} size={11}/>{note.dl}</div>
        {note.linked && <div className="src"><Ic name="link" size={10}/>{note.src}</div>}
      </div>
    </div>
  );
}

// ---- main canvas grid ----
function JourneyGrid({ map, sel, setSel, addNote, addTouchpoint, addStage, addLane, editStage, onSentDrag, onInsertLane, onPersona }) {
  const stages = map.stages;
  const n = stages.length;
  const gtc = `172px repeat(${n}, minmax(232px, 1fr)) 56px`;
  const personas = map.personas || [];
  const active = personas[map.activePersona || 0] || personas[0] || {initials:"?", name:"Add persona", role:""};

  const renderLabel = (lane, lt, i) => (
    <div className="lanelabel">
      {i === 0 && <InsertHandle where="top" onInsert={(el)=>onInsertLane(0, el)}/>}
      <div className="lh">
        <span className="ic" style={{background:lt.bg, color:lt.color}}><Ic name={lt.icon} size={15}/></span>
        <span className="nm">{lt.name}</span>
        <span className="grip"><Ic name="drag" size={14}/></span>
      </div>
      <div className="desc">{lt.desc}</div>
      <InsertHandle where="bottom" onInsert={(el)=>onInsertLane(i+1, el)}/>
    </div>
  );

  return (
    <div className="jmap" style={{gridTemplateColumns:gtc}}>
      {/* ---- header row ---- */}
      <div className="jmap__corner">
        <div className="persona-stack">
          {personas.map((p,i)=> (
            <button key={p.id} className={"persona-chip"+(i===(map.activePersona||0)?" on":"")} title={p.name}
              onClick={(e)=>{e.stopPropagation(); onPersona("select", i);}}>
              <span className="pic" style={{background:p.color}}>{p.initials}</span>
            </button>
          ))}
          <button className="persona-add" title="Add persona" onClick={(e)=>{e.stopPropagation(); onPersona("add", e.currentTarget);}}><Ic name="plus" size={15}/></button>
        </div>
        <div className="persona" onClick={(e)=>{e.stopPropagation(); setSel({kind:"persona"});}}>
          <div className="pic" style={{background:(active.color||"var(--qp-blue-100)"), color:"#fff"}}>{active.initials}</div>
          <div>
            <div className="nm">{active.name}</div>
            <div className="rl">{active.role}</div>
          </div>
        </div>
      </div>
      {stages.map((s)=> (
        <div className="stagehead" key={s.id}>
          <div className="bar" style={{background:s.color}}/>
          <div className="nm">
            <span className="editable" contentEditable suppressContentEditableWarning onClick={e=>e.stopPropagation()} onBlur={(e)=>editStage(s.id, e.target.textContent)}>{s.name}</span>
          </div>
          <div className="touchpoints">
            {s.touchpoints.map((tp,ti)=> <span key={tp+ti} className="tp">{tp}<span className="x"><Ic name="x" size={10}/></span></span>)}
            <button className="tp-add" onClick={(e)=>{e.stopPropagation(); addTouchpoint(s.id);}}><Ic name="plus" size={10}/></button>
          </div>
        </div>
      ))}
      <div className="stage-add">
        <button className="btn-icon" title="Add stage" onClick={(e)=>{e.stopPropagation(); addStage();}}><Ic name="plus" size={18}/></button>
      </div>

      {/* ---- lanes (in order; sentiment renders inline) ---- */}
      {map.lanes.map((lane, i) => {
        const lt = LANE_TYPES[lane.type];
        if (lane.type === "sentiment") {
          return (
            <React.Fragment key={lane.id}>
              {renderLabel(lane, lt, i)}
              <SentimentLane stages={stages} sentiment={map.sentiment} onDrag={onSentDrag}/>
              <div className="cell" style={{background:"var(--qp-gray-50)", borderBottom:"1px solid var(--border-1)"}}/>
            </React.Fragment>
          );
        }
        return (
          <React.Fragment key={lane.id}>
            {renderLabel(lane, lt, i)}
            {stages.map(s => {
              const key = `${lane.id}:${s.id}`;
              const notes = map.cells[key] || [];
              return (
                <div className="cell" key={key}>
                  {notes.map(note => {
                    if (lane.type==="channel" || lane.type==="touchpoint") return <ChannelCell key={note.id} note={note}/>;
                    if (lane.type==="metric")  return <MetricCell key={note.id} note={note}/>;
                    const id = `${key}:${note.id}`;
                    return <NoteCard key={note.id} note={note} type={lane.type} selected={sel.kind==="note"&&sel.id===id}
                      onSelect={()=>setSel({kind:"note", id, laneType:lane.type, text:note.text})}/>;
                  })}
                  <button className="cell-addcard" title={"Add "+lt.name.toLowerCase().replace(/s$/,"")} onClick={(e)=>{e.stopPropagation(); addNote(lane, s.id);}}>
                    <Ic name="plus" size={15}/>
                  </button>
                </div>
              );
            })}
            <div className="cell" style={{background:"var(--qp-gray-50)"}}/>
          </React.Fragment>
        );
      })}

      {/* ---- add-lane row ---- */}
      <div className="lane-add">
        <button className="btn btn-ghost btn-sm" onClick={(e)=>{e.stopPropagation(); addLane(e.currentTarget);}}><Ic name="plus" size={15}/>Add row</button>
      </div>
    </div>
  );
}

Object.assign(window, { JourneyGrid, SentimentLane, NoteCard, EMO, InsertHandle });
