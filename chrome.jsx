// === Journey Management — chrome.jsx (app bar, icon rail, nav drawer) ===

function AppBar({ crumbs = [], onProduct, right, title }) {
  return (
    <header className="appbar">
      <div className="appbar__product" onClick={onProduct}>
        <img src="assets/questionpro-logo-white.svg" alt="" style={{display:"none"}}/>
        <img src="assets/questionpro-cube-color.png" alt="QuestionPro"/>
        <span className="pname">Journey Management</span>
        <span className="caret"><Ic name="chevdown" size={18}/></span>
      </div>
      <div className="appbar__crumbs">
        {crumbs.map((c,i)=> (
          <React.Fragment key={i}>
            {i>0 && <span className="sep"><Ic name="chevright" size={15}/></span>}
            {c.node ? c.node : c.onClick ? <a onClick={c.onClick}>{c.label}</a> : <span className="cur">{c.label}</span>}
          </React.Fragment>
        ))}
      </div>
      {title && <><span className="appbar__titlesep"><Ic name="chevright" size={15}/></span><div className="appbar__title">{title}</div></>}
      <div className="appbar__spacer"/>
      <div className="appbar__right">
        {right}
        <button className="appbar__icon" title="Help"><Ic name="help" size={18}/></button>
        <div className="appbar__avatar" title="Alex Morgan"><Ic name="smile" size={22}/></div>
      </div>
    </header>
  );
}

function IconRail({ active = "map", onMenu, go }) {
  const items = NAV.flatMap(g=>g.items);
  return (
    <aside className="rail">
      <button className="rail__btn" onClick={onMenu}><Ic name="menu" size={20}/><span className="tip">Menu</span></button>
      <div className="rail__sep"/>
      {NAV.map((g,gi)=> (
        <React.Fragment key={g.group}>
          {gi>0 && <div className="rail__sep"/>}
          {g.items.map(it=> (
            <button key={it.id} className={"rail__btn"+(it.id===active?" on":"")} onClick={()=>it.id==="map"&&go({view:"workspaces"})}>
              <Ic name={it.icon} size={20}/><span className="tip">{it.name}</span>
            </button>
          ))}
        </React.Fragment>
      ))}
      <div className="rail__spacer"/>
      {NAV_FOOTER.map(it=> (
        <button key={it.id} className="rail__btn"><Ic name={it.icon} size={20}/><span className="tip">{it.name}</span></button>
      ))}
    </aside>
  );
}

function NavDrawer({ open, onClose, active = "map", go }) {
  if (!open) return null;
  return (
    <>
      <div className="drawer-scrim" onClick={onClose}/>
      <nav className="drawer">
        <div className="drawer__head">
          <img src="assets/questionpro-cube-color.png" alt="QuestionPro"/>
          <span className="pname">Journey Management</span>
          <span className="caret"><Ic name="chevdown" size={16}/></span>
        </div>
        <div className="drawer__close"><button onClick={onClose}><Ic name="x" size={20}/></button></div>
        <div className="drawer__nav">
          {NAV.map(g=> (
            <div key={g.group}>
              <div className="drawer__lbl">{g.group}</div>
              {g.items.map(it=> (
                <div key={it.id} className={"drawer__item"+(it.id===active?" on":"")} onClick={()=>{ onClose(); if(it.id==="map") go({view:"workspaces"}); }}>
                  <Ic name={it.icon} size={19}/>{it.name}
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="drawer__foot">
          {NAV_FOOTER.map(it=> (
            <div key={it.id} className="drawer__item"><Ic name={it.icon} size={19}/>{it.name}</div>
          ))}
        </div>
      </nav>
    </>
  );
}

Object.assign(window, { AppBar, IconRail, NavDrawer });
