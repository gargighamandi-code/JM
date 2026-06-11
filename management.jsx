// === Journey Management — management.jsx (workspaces, boards, board detail) ===
const { useState } = React;

// ---------- mini journey thumbnail ----------
function MiniThumb({ sentiment = [.4,.6,.4,.7] }) {
  const w = 252, h = 118, n = sentiment.length;
  const colW = (w - 16) / n;
  const ys = (v) => 70 - v * 42;
  const pts = sentiment.map((v,i) => `${8 + colW*(i+0.5)},${ys(v)+30}`);
  const path = pts.map((pt,i)=> (i?"L":"M")+pt).join(" ");
  const cols = ["#16A34A","#1B87E6","#7C3AED","#EA580C","#DB2777"];
  return (
    <svg className="mini" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid slice" style={{width:"100%",height:"100%"}}>
      <rect width={w} height={h} fill="#fff"/>
      {sentiment.map((v,i)=>(<rect key={i} x={8+colW*i+3} y={10} width={colW-6} height={10} rx={5} fill={cols[i%cols.length]} opacity=".85"/>))}
      {sentiment.map((v,i)=> i>0 && <line key={i} x1={8+colW*i} y1={26} x2={8+colW*i} y2={h-10} stroke="#EEF0F4"/>)}
      <path d={path} fill="none" stroke="#1B87E6" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
      {pts.map((pt,i)=>{ const [x,y]=pt.split(","); return <circle key={i} cx={x} cy={y} r="3" fill="#fff" stroke="#1B87E6" strokeWidth="1.8"/>; })}
      {[88,102].map((y,r)=> sentiment.map((v,i)=> (<rect key={r+"-"+i} x={8+colW*i+4} y={y} width={colW-8} height={r===0?10:6} rx={2} fill={r===0?"#EAF4FD":"#F7F8FA"}/>)))}
    </svg>
  );
}

// ---------- My Workspaces (landing) ----------
function WorkspacesList({ go, onMenu, onNewWorkspace }) {
  return (
    <div className="jm-app">
      <AppBar crumbs={[{label:"Workspaces"}]} onProduct={onMenu}/>
      <div className="jm-main">
        <div className="jm-scroll">
          <div className="wsx">
            <div className="wsx__head">
              <h1>My Workspaces</h1>
              <button className="btn btn-primary" onClick={onNewWorkspace}><Ic name="plus" size={16}/>New workspace</button>
            </div>
            {WORKSPACES.map(ws => (
              <div className="ws-row" key={ws.id} onClick={()=>go({view:"workspace", wsId:ws.id})}>
                <div>
                  <div className="ws-row__name">{ws.name}</div>
                  <div className="ws-row__date">{ws.date}</div>
                </div>
                <div className="ws-row__stats">
                  <div className="ws-stat"><div className="n">{ws.journeys}</div><div className="l"><Ic name="map" size={15}/>Journeys</div></div>
                  <div className="ws-stat"><div className="n">{ws.personas}</div><div className="l"><Ic name="people" size={15}/>Personas</div></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------- Workspace → boards (with nested journeys) ----------
function WorkspaceBoards({ wsId, go, onMenu, onNew }) {
  const ws = WORKSPACES.find(w=>w.id===wsId) || WORKSPACES[0];
  const boards = BOARDS_BY_WS[wsId] || [];
  const STAT = [
    { k:"maps", icon:"map" }, { k:"personas", icon:"people" },
    { k:"opportunities", icon:"rocket" }, { k:"solutions", icon:"bulb" }, { k:"actions", icon:"bolt" },
  ];
  return (
    <div className="jm-app">
      <AppBar onProduct={onMenu} crumbs={[{label:"Workspaces", onClick:()=>go({view:"workspaces"})},{label:ws.name}]}/>
      <div className="jm-main">
        <IconRail active="map" onMenu={onMenu} go={go}/>
        <div className="jm-scroll" style={{display:"flex", flexDirection:"column"}}>
          <div className="wbx" style={{flex:1}}>
            <div className="wbx__title">{ws.name}</div>
            <button className="btn btn-primary" style={{marginBottom:24}} onClick={()=>onNew(null)}><Ic name="plus" size={16}/>New Board</button>

            {boards.length === 0 && (
              <div className="board-empty">
                <div className="art"><Ic name="board" size={34}/></div>
                <h3>No boards yet</h3>
                <p>Boards group related journey maps. Create your first board to get started.</p>
                <button className="btn btn-primary" onClick={()=>onNew(null)}><Ic name="plus" size={16}/>New Board</button>
              </div>
            )}

            {boards.map(b => (
              <div className="board-row" key={b.id} style={{borderLeftColor:b.color}}>
                <div className="board-row__info">
                  <div className="board-row__name">
                    <h3 onClick={()=>go({view:"board", wsId, boardId:b.id})}>{b.name}</h3>
                    <span className="kebab"><Ic name="kebab" size={18}/></span>
                  </div>
                  <div className="board-stats">
                    {STAT.map(s=> { const v=b.stats[s.k]; return (
                      <span className="board-stat" key={s.k}><Ic name={s.icon} size={16}/><span className={v?"":"z"}>{v}</span></span>
                    );})}
                  </div>
                  <button className="btn-outline" onClick={()=>onNew(b)}><Ic name="plus" size={15}/>New Journey</button>
                </div>
                <div className="board-row__maps">
                  {b.journeys.map(j => {
                    const owner = PEOPLE[(j.members && j.members[0]) || b.members[0]];
                    return (
                    <div className="jcard" key={j.id} onClick={()=>go({view:"editor", mapId:j.id})}>
                      <div className="jcard__thumb">
                        <MiniThumb sentiment={j.sentiment}/>
                        <div className="jcard__open"><span className="btn btn-primary btn-sm"><Ic name="map" size={14}/>Open</span></div>
                      </div>
                      <div className="jcard__b">
                        <h4>{j.name}</h4>
                        <div className="jcard__foot">
                          <span className="u">{j.updated}</span>
                          <span className="owner"><span className="avatar" style={{background:owner.color}}>{owner.initials}</span>{owner.name.split(" ")[0]}</span>
                        </div>
                      </div>
                    </div>
                  );})}
                  {b.more > 0 && <div className="board-row__more" onClick={()=>go({view:"board", wsId, boardId:b.id})}>And {b.more} more</div>}
                </div>
              </div>
            ))}
          </div>
          <div className="jm-footer">QuestionPro Customer Experience<a>#Journey Management V-2.0</a></div>
        </div>
      </div>
    </div>
  );
}

// ---------- Board detail (all maps in a board) ----------
function BoardDetail({ wsId, boardId, go, onMenu, onNew }) {
  const ws = WORKSPACES.find(w=>w.id===wsId) || WORKSPACES[0];
  const board = (BOARDS_BY_WS[wsId]||[]).find(b=>b.id===boardId) || (BOARDS_BY_WS[wsId]||[])[0];
  const [view, setView] = useState("grid");
  // expand journeys to fill the "and N more"
  const extra = ["Win-back outreach","Quarterly business review","Expansion & upsell","Advocacy & referral","Health-score check-in"];
  const allJourneys = [
    ...board.journeys.map(j=>({ ...j, owner: (j.members && j.members[0]) || board.members[0] })),
    ...extra.slice(0, board.more).map((nm,i)=>({
      id: board.journeys[i%board.journeys.length].id, name: nm, updated: ["5d ago","1w ago","2w ago","3w ago","1mo ago"][i]||"1mo ago",
      sentiment: [[.5,.6,.45,.7],[.6,.5,.55,.75],[.4,.55,.6,.7],[.65,.7,.6,.8],[.5,.45,.6,.72]][i%5],
      owner: board.members[i%board.members.length],
    })),
  ];
  return (
    <div className="jm-app">
      <AppBar onProduct={onMenu} crumbs={[
        {label:"Workspaces", onClick:()=>go({view:"workspaces"})},
        {label:ws.name, onClick:()=>go({view:"workspace", wsId})},
        {label:board.name},
      ]}/>
      <div className="jm-main">
        <IconRail active="map" onMenu={onMenu} go={go}/>
        <div className="jm-scroll">
          <div className="wbx">
            <div style={{display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:18}}>
              <div className="board-row__name"><h3 style={{fontSize:28}}>{board.name}</h3></div>
              <button className="btn btn-primary" onClick={()=>onNew(board)}><Ic name="plus" size={16}/>New Journey</button>
            </div>
            <div className="board-stats" style={{marginBottom:24}}>
              {[["maps","map","journeys"],["personas","people","personas"],["opportunities","rocket","opportunities"],["solutions","bulb","solutions"],["actions","bolt","actions"]].map(([k,ic,lbl])=> (
                <span className="board-stat" key={k} style={{fontSize:14}}><Ic name={ic} size={16}/>{board.stats[k]} {lbl}</span>
              ))}
            </div>
            <div className="grid-maps">
              {allJourneys.map((j,idx) => { const owner=PEOPLE[j.owner]; return (
                <div className="map-card" key={idx} onClick={()=>go({view:"editor", mapId:j.id})}>
                  <div className="map-thumb">
                    <MiniThumb sentiment={j.sentiment}/>
                    <div className="map-card__open"><button className="btn btn-primary btn-sm"><Ic name="map" size={14}/>Open map</button></div>
                  </div>
                  <div className="map-card__body">
                    <div className="top"><h3 style={{color:"var(--qp-blue)"}}>{j.name}</h3><button className="btn-icon" onClick={(e)=>e.stopPropagation()}><Ic name="kebab" size={16}/></button></div>
                    <div className="meta"><Ic name="clock" size={13}/><span>Updated {j.updated}</span><span className="owner" style={{marginLeft:"auto"}}><span className="avatar" style={{background:owner.color}}>{owner.initials}</span>{owner.name.split(" ")[0]}</span></div>
                  </div>
                </div>
              );})}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { MiniThumb, WorkspacesList, WorkspaceBoards, BoardDetail });
