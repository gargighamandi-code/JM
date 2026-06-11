// === Journey Management — share.jsx (Google-style share modal) ===
const { useState: uSh } = React;

// extra contacts for the people search (beyond active collaborators)
const SHARE_CONTACTS = [
  { key: "sam" },
  { name: "Jordan Blake", email: "jordan@acme.com", initials: "JB", color: "#0D9488" },
  { name: "Riya Nair",    email: "riya@acme.com",   initials: "RN", color: "#0EA5E9" },
  { name: "Tom Fisher",   email: "tom@partner.io",  initials: "TF", color: "#EA580C" },
  { name: "Hana Kim",     email: "hana@acme.com",   initials: "HK", color: "#9333EA" },
];
const personEmail = (name) => name.split(" ")[0].toLowerCase() + "@acme.com";
const resolve = (c) => c.key ? { ...PEOPLE[c.key], email: personEmail(PEOPLE[c.key].name) } : c;

const ROLES = ["Editor", "Commenter", "Viewer"];

// ---- per-row role picker ----
function RolePicker({ value, onChange, onRemove, locked }) {
  const [open, setOpen] = uSh(false);
  if (locked) return <span className="role-locked">{value}</span>;
  return (
    <div className="role-wrap">
      <button className="role-btn" onClick={()=>setOpen(o=>!o)}>{value}<Ic name="chevdown" size={15}/></button>
      {open && (
        <>
          <div className="role-scrim" onClick={()=>setOpen(false)}/>
          <div className="role-menu">
            {ROLES.map(r => (
              <button key={r} className={r===value?"on":""} onClick={()=>{onChange(r); setOpen(false);}}>
                <span className="ck">{r===value && <Ic name="check" size={15}/>}</span>{r}
              </button>
            ))}
            {onRemove && <><div className="sep"/><button className="danger" onClick={()=>{onRemove(); setOpen(false);}}><span className="ck"/>Remove access</button></>}
          </div>
        </>
      )}
    </div>
  );
}

function ShareModal({ open, onClose, mapName, toast }) {
  const [access, setAccess] = uSh(() => ([
    { id: "alex",  ...resolve({key:"alex"}),  role: "Owner" },
    { id: "priya", ...resolve({key:"priya"}), role: "Editor" },
    { id: "mei",   ...resolve({key:"mei"}),   role: "Commenter" },
    { id: "diego", ...resolve({key:"diego"}), role: "Viewer" },
  ]));
  const [query, setQuery] = uSh("");
  const [pending, setPending] = uSh([]);      // people staged to invite
  const [newRole, setNewRole] = uSh("Editor");
  const [scope, setScope] = uSh("restricted"); // restricted | anyone
  const [linkRole, setLinkRole] = uSh("Viewer");
  const [notify, setNotify] = uSh(true);
  const [copied, setCopied] = uSh(false);

  if (!open) return null;

  const takenEmails = new Set([...access, ...pending].map(p=>p.email));
  const suggestions = SHARE_CONTACTS.map(resolve).filter(c =>
    !takenEmails.has(c.email) &&
    (query.trim()==="" ? false : (c.name.toLowerCase().includes(query.toLowerCase()) || c.email.toLowerCase().includes(query.toLowerCase())))
  );
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(query.trim());

  const stage = (person) => { setPending(p=>[...p, person]); setQuery(""); };
  const stageEmail = () => {
    const e = query.trim(); if(!emailValid || takenEmails.has(e)) return;
    stage({ name: e.split("@")[0], email: e, initials: e.slice(0,2).toUpperCase(), color: "#6B768C" });
  };
  const unstage = (email) => setPending(p=>p.filter(x=>x.email!==email));
  const sendInvites = () => {
    setAccess(a => [...a, ...pending.map(p=>({ id:p.email, ...p, role:newRole }))]);
    toast && toast(pending.length+" "+(pending.length===1?"person":"people")+" invited as "+newRole);
    setPending([]);
  };
  const setRole = (id, role) => setAccess(a => a.map(x=>x.id===id?{...x, role}:x));
  const remove = (id) => setAccess(a => a.filter(x=>x.id!==id));
  const copyLink = () => { setCopied(true); toast && toast("Link copied to clipboard"); setTimeout(()=>setCopied(false), 1800); };

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal share-modal" onClick={e=>e.stopPropagation()}>
        <div className="share__head">
          <h2>Share “{mapName}”</h2>
          <button className="btn-icon" onClick={onClose}><Ic name="x" size={18}/></button>
        </div>

        {/* add people */}
        <div className="share__add">
          <div className="share__inputwrap">
            {pending.map(p => (
              <span className="share__chip" key={p.email}>
                <span className="avatar" style={{background:p.color, width:20, height:20, fontSize:9, border:0}}>{p.initials}</span>
                {p.name}
                <button onClick={()=>unstage(p.email)}><Ic name="x" size={12}/></button>
              </span>
            ))}
            <input value={query} onChange={e=>setQuery(e.target.value)} placeholder={pending.length?"":"Add people by name or email"}
              onKeyDown={e=>{ if(e.key==="Enter") stageEmail(); }}/>
          </div>
          {pending.length>0 && <RolePicker value={newRole} onChange={setNewRole}/>}
        </div>

        {/* suggestions dropdown */}
        {(suggestions.length>0 || (emailValid && !takenEmails.has(query.trim()))) && (
          <div className="share__sugg">
            {suggestions.map(c => (
              <button key={c.email} className="share__sugg-item" onClick={()=>stage(c)}>
                <span className="avatar" style={{background:c.color, border:0}}>{c.initials}</span>
                <span className="meta"><span className="nm">{c.name}</span><span className="em">{c.email}</span></span>
              </button>
            ))}
            {emailValid && !takenEmails.has(query.trim()) && suggestions.length===0 && (
              <button className="share__sugg-item" onClick={stageEmail}>
                <span className="avatar" style={{background:"var(--qp-gray-300)", border:0}}><Ic name="mail" size={14}/></span>
                <span className="meta"><span className="nm">Invite “{query.trim()}”</span><span className="em">Send an email invitation</span></span>
              </button>
            )}
          </div>
        )}

        {pending.length>0 ? (
          <div className="share__notify">
            <label className="share__check" onClick={()=>setNotify(n=>!n)}>
              <span className={"checkbox"+(notify?" on":"")}>{notify && <Ic name="check" size={13}/>}</span>
              Notify people
            </label>
          </div>
        ) : (
          <>
            {/* people with access */}
            <div className="share__sec-label">People with access</div>
            <div className="share-acc">
              {access.map(p => (
                <div className="share-acc__row" key={p.id}>
                  <span className="avatar" style={{background:p.color, border:0}}>{p.initials}</span>
                  <div className="meta">
                    <div className="nm">{p.name}{p.role==="Owner" && <span className="you"> (you)</span>}</div>
                    <div className="em">{p.email}</div>
                  </div>
                  <RolePicker value={p.role} locked={p.role==="Owner"} onChange={(r)=>setRole(p.id, r)} onRemove={()=>remove(p.id)}/>
                </div>
              ))}
            </div>

            {/* general access */}
            <div className="share__sec-label">General access</div>
            <div className="share__general">
              <span className={"ga-ic "+scope}>{scope==="anyone" ? <Ic name="globe" size={20}/> : <Ic name="lock" size={20}/>}</span>
              <div className="ga-body">
                <ScopePicker scope={scope} setScope={setScope}/>
                <div className="ga-desc">{scope==="anyone" ? "Anyone on the internet with the link can "+linkRole.toLowerCase() : "Only people with access can open"}</div>
              </div>
              {scope==="anyone" && <RolePicker value={linkRole} onChange={setLinkRole}/>}
            </div>
          </>
        )}

        {/* footer */}
        <div className="share__foot">
          <button className="btn btn-secondary" onClick={copyLink}><Ic name={copied?"check":"link"} size={16}/>{copied?"Copied":"Copy link"}</button>
          {pending.length>0
            ? <div style={{display:"flex", gap:10}}><button className="btn btn-ghost" onClick={()=>setPending([])}>Cancel</button><button className="btn btn-primary" onClick={sendInvites}>Send</button></div>
            : <button className="btn btn-primary" onClick={onClose}>Done</button>}
        </div>
      </div>
    </div>
  );
}

// general-access scope dropdown
function ScopePicker({ scope, setScope }) {
  const [open, setOpen] = uSh(false);
  const label = scope==="anyone" ? "Anyone with the link" : "Restricted";
  return (
    <div className="role-wrap">
      <button className="ga-scope" onClick={()=>setOpen(o=>!o)}>{label}<Ic name="chevdown" size={15}/></button>
      {open && (
        <>
          <div className="role-scrim" onClick={()=>setOpen(false)}/>
          <div className="role-menu" style={{minWidth:230}}>
            <button className={scope==="restricted"?"on":""} onClick={()=>{setScope("restricted"); setOpen(false);}}><span className="ck">{scope==="restricted" && <Ic name="check" size={15}/>}</span>Restricted</button>
            <button className={scope==="anyone"?"on":""} onClick={()=>{setScope("anyone"); setOpen(false);}}><span className="ck">{scope==="anyone" && <Ic name="check" size={15}/>}</span>Anyone with the link</button>
          </div>
        </>
      )}
    </div>
  );
}

Object.assign(window, { ShareModal });
