(() => {
"use strict";
// Bind to the document that exists when the script starts, so a test can run several instances.
const document = globalThis.document;

/* ------------------------------ data ------------------------------ */
const PLATFORMS = [
  {id:"macos",   name:"macOS"},
  {id:"windows", name:"Windows"},
  {id:"linux",   name:"Linux"},
  {id:"ios",     name:"iOS"},
  {id:"android", name:"Android"}
];

const ICON = {
  gauge:'<path d="M4 18a8 8 0 1 1 16 0"/><path d="m12 14 4-4"/><circle cx="12" cy="14" r="1.4"/>',
  term:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 10 3 2.5L7 15"/><path d="M13 15h4"/>',
  docker:'<rect x="3" y="12" width="18" height="7" rx="1.5"/><rect x="6" y="8" width="4" height="4"/><rect x="11" y="8" width="4" height="4"/><rect x="11" y="4" width="4" height="4"/>',
  folder:'<path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h4l2 2.5h7A1.5 1.5 0 0 1 19 10v7.5A1.5 1.5 0 0 1 17.5 19h-13A1.5 1.5 0 0 1 3 17.5z"/>',
  code:'<path d="m8 7-5 5 5 5"/><path d="m16 7 5 5-5 5"/><path d="m13.5 5-3 14"/>',
  key:'<circle cx="8" cy="12" r="4"/><path d="M12 12h9"/><path d="M17 12v3.5"/><path d="M20 12v2.5"/>',
  sync:'<path d="M20 12a8 8 0 0 1-13.7 5.6"/><path d="M4 12a8 8 0 0 1 13.7-5.6"/><path d="M4 7v5h5"/><path d="M20 17v-5h-5"/>',
  server:'<rect x="3" y="4" width="18" height="7" rx="1.5"/><rect x="3" y="13" width="18" height="7" rx="1.5"/><path d="M7 7.5h.01M7 16.5h.01"/>',
  dots:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>'
};

const VIEWS = [
  {id:"overview", name:"Overview", icon:"gauge"},
  {id:"terminal", name:"Terminal", icon:"term"},
  {id:"docker",   name:"Docker",   icon:"docker"},
  {id:"files",    name:"Files",    icon:"folder"},
  {id:"snippets", name:"Snippets", icon:"code"},
  {id:"keys",     name:"Keys",     icon:"key"},
  {id:"sync",     name:"Sync",     icon:"sync"}
];

const HOSTS = [
  {id:"web-01", tag:"Production", role:"Web", user:"deploy", addr:"10.0.4.11", port:22, state:"ok",
   os:"Debian 12 (bookworm)", kernel:"6.1.0-21-amd64", uptime:"42 d 6 h", cores:8, load:[0.42,0.55,0.61],
   mem:{used:5.4,total:16}, disk:{used:118,total:400}, temp:41, users:["deploy","alex"],
   ips:["10.0.4.11","2001:db8:4::11"], auth:"ed25519 · Secure Enclave", jump:null,
   containers:[
     {name:"caddy", image:"caddy:2.8", state:"running", up:"12 days", ports:"80, 443"},
     {name:"web", image:"ghcr.io/example/web:1.14", state:"running", up:"3 days", ports:"8080"},
     {name:"redis", image:"redis:7.2-alpine", state:"running", up:"12 days", ports:"6379"}
   ]},
  {id:"api-02", tag:"Production", role:"API", user:"deploy", addr:"10.0.4.12", port:22, state:"ok",
   os:"Ubuntu 24.04 LTS", kernel:"6.8.0-41-generic", uptime:"11 d 2 h", cores:4, load:[1.12,0.94,0.88],
   mem:{used:6.9,total:8}, disk:{used:61,total:200}, temp:47, users:["deploy"],
   ips:["10.0.4.12"], auth:"ed25519-sk · YubiKey", jump:"skerry.example.com",
   containers:[
     {name:"api", image:"ghcr.io/example/api:2.3.1", state:"running", up:"2 days", ports:"9000"},
     {name:"worker", image:"ghcr.io/example/api:2.3.1", state:"running", up:"2 days", ports:"—"},
     {name:"migrate", image:"ghcr.io/example/api:2.3.1", state:"stopped", up:"—", ports:"—"}
   ]},
  {id:"db-01", tag:"Production", role:"Database", user:"postgres", addr:"10.0.4.20", port:22, state:"warn",
   os:"Debian 12 (bookworm)", kernel:"6.1.0-21-amd64", uptime:"96 d 14 h", cores:16, load:[3.42,2.98,2.61],
   mem:{used:52.1,total:64}, disk:{used:1740,total:1900}, temp:58, users:["postgres"],
   ips:["10.0.4.20"], auth:"ed25519 · file", jump:null,
   containers:[{name:"pgbackrest", image:"pgbackrest:2.51", state:"running", up:"96 days", ports:"—"}]},
  {id:"nas", tag:"Homelab", role:"Storage", user:"root", addr:"192.168.1.10", port:22, state:"ok",
   os:"TrueNAS SCALE 24.04", kernel:"6.6.32-production", uptime:"210 d 3 h", cores:6, load:[0.28,0.31,0.35],
   mem:{used:21.4,total:32}, disk:{used:9800,total:24000}, temp:36, users:["root"],
   ips:["192.168.1.10"], auth:"ed25519 · Secure Enclave", jump:null,
   containers:[
     {name:"syncthing", image:"syncthing:1.27", state:"running", up:"48 days", ports:"8384"},
     {name:"restic", image:"restic/restic:0.16", state:"stopped", up:"—", ports:"—"}
   ]},
  {id:"plex", tag:"Homelab", role:"Media", user:"alex", addr:"192.168.1.24", port:22, state:"ok",
   os:"Ubuntu 24.04 LTS", kernel:"6.8.0-41-generic", uptime:"18 d 22 h", cores:8, load:[2.10,1.86,1.44],
   mem:{used:12.2,total:32}, disk:{used:310,total:500}, temp:63, users:["alex"],
   ips:["192.168.1.24"], auth:"ed25519 · file", jump:null,
   containers:[
     {name:"plex", image:"plexinc/pms-docker:1.41", state:"running", up:"18 days", ports:"32400"},
     {name:"tautulli", image:"tautulli:2.14", state:"running", up:"18 days", ports:"8181"}
   ]},
  {id:"pve", tag:"Homelab", role:"Proxmox", user:"root", addr:"192.168.1.5", port:22, state:"ok",
   os:"Proxmox VE 8.2", kernel:"6.8.4-3-pve", uptime:"64 d 9 h", cores:12, load:[1.44,1.51,1.60],
   mem:{used:44.8,total:96}, disk:{used:420,total:1000}, temp:52, users:["root"],
   ips:["192.168.1.5"], auth:"ed25519 · Secure Enclave", jump:null,
   containers:[{name:"lxc/108-docker", image:"debian-12-standard", state:"running", up:"64 days", ports:"—"}]},
  {id:"client-north", tag:"Clients", role:"Application", user:"ops", addr:"north.example.net", port:2222, state:"off",
   os:"Rocky Linux 9.4", kernel:"5.14.0-427.el9", uptime:"—", cores:4, load:[0,0,0],
   mem:{used:0,total:16}, disk:{used:0,total:250}, temp:0, users:[],
   ips:["203.0.113.44"], auth:"ed25519-cert · CA example-ca", jump:"skerry.example.com",
   containers:[]}
];

const FS = {
  "/":            [d("etc"), d("home"), d("srv"), d("var"), f("swapfile","2.0 G","-rw-------","4 mar")],
  "/etc":         [d("nginx"), d("ssh"), f("os-release","386 B","-rw-r--r--","18 jun"), f("hosts","221 B","-rw-r--r--","2 May")],
  "/etc/ssh":     [f("sshd_config","3.4 kB","-rw-r--r--","9 aug"), f("ssh_host_ed25519_key","411 B","-rw-------","2 jan")],
  "/etc/nginx":   [d("sites-enabled"), f("nginx.conf","1.5 kB","-rw-r--r--","14 jul")],
  "/home":        [d("deploy")],
  "/home/deploy": [d(".ssh"), f(".bashrc","3.7 kB","-rw-r--r--","12 apr"), f("deploy.log","884 kB","-rw-r--r--","today")],
  "/home/deploy/.ssh":[f("authorized_keys","1.1 kB","-rw-------","6 aug"), f("known_hosts","4.2 kB","-rw-r--r--","6 aug")],
  "/srv":         [d("backup"), d("www"), f("docker-compose.yml","2.8 kB","-rw-r--r--","today"), f(".env","512 B","-rw-------","3 aug")],
  "/srv/www":     [d("assets"), f("index.html","6.4 kB","-rw-r--r--","yesterday"), f("robots.txt","62 B","-rw-r--r--","1 feb")],
  "/srv/backup":  [f("db-2026-08-19.sql.zst","1.4 G","-rw-------","03:15"), f("db-2026-08-18.sql.zst","1.4 G","-rw-------","yesterday")],
  "/var":         [d("log"), d("lib")],
  "/var/log":     [f("syslog","12 MB","-rw-r-----","now"), f("auth.log","2.1 MB","-rw-r-----","now"), f("nginx","—","drwxr-xr-x","today")]
};
function d(name){ return {name, type:"dir", size:"—", perm:"drwxr-xr-x", mtime:"today"}; }
function f(name,size,perm,mtime){ return {name, type:"file", size, perm, mtime}; }

const SNIPPETS = [
  {name:"Restart a service in the stack", cmd:"docker compose -f {{stack}}/docker-compose.yml restart {{service}}",
   vars:{stack:"/srv", service:"web"}, tag:"Docker"},
  {name:"Latest log for a unit", cmd:"journalctl -u {{service}} -n 60 --no-pager",
   vars:{service:"nginx"}, tag:"systemd"},
  {name:"Largest directories", cmd:"du -sh {{path}}/* | sort -h | tail -10",
   vars:{path:"/srv"}, tag:"Linux"},
  {name:"Expiring certificates", cmd:"openssl x509 -enddate -noout -in {{file}}",
   vars:{file:"/etc/ssl/example.com.pem"}, tag:"Security"},
  {name:"Packages to update", cmd:"apt update -qq && apt list --upgradable",
   vars:{}, tag:"Linux"}
];

const KEYS = [
  {name:"id_ed25519", type:"Ed25519", store:"Secure Enclave", fp:"SHA256:9wU2Xk4pQmC0Ib9dTfR2sNvE7hK1LzYq3aP8oGm5J4c", note:"Face ID required for every signature", state:"ok"},
  {name:"yubikey-5c", type:"ecdsa-sk", store:"PKCS#11 · YubiKey 5C", fp:"SHA256:2Fh8ZqL5nX1vB6cD0eR9tYu3IoP7aS4dG2jK8mN1qWe", note:"Requires touch", state:"ok"},
  {name:"deploy-ci", type:"Ed25519 + certificate", store:"File · ~/.ssh", fp:"SHA256:Lm3Qw9Zx1Cv7Bn5As8Df2Gh4Jk6Op0Ty9Ui3Re5Wq2", note:"Signed by example-ca, expires in 21 days", state:"warn"},
  {name:"old-rsa", type:"RSA 4096", store:"File · ~/.ssh", fp:"SHA256:Xz0Pl9Ok8Ij7Uh6Yg5Tf4Rd3Es2Wa1Qb0Nc9Mv8Lk7", note:"Disabled — RSA-SHA1 is rejected by the client", state:"crit"}
];

const PROVIDERS = [
  {id:"folder", n:"Synced folder", s:"~/Library/Mobile Documents"},
  {id:"icloud", n:"iCloud Drive", s:"Via a synced folder"},
  {id:"dropbox", n:"Dropbox", s:"OAuth2 + PKCE"},
  {id:"gdrive", n:"Google Drive", s:"appDataFolder"},
  {id:"onedrive", n:"OneDrive", s:"Graph, app folder"},
  {id:"webdav", n:"WebDAV", s:"HTTPS only"},
  {id:"git", n:"Git", s:"Your own remote"},
  {id:"syncthing", n:"Syncthing", s:"Folder on the device"}
];

/* ------------------------------ state ------------------------------ */
const state = {
  platform:"macos",
  hostId:"web-01",
  view:"overview",
  tabs:["web-01","db-01"],
  filter:"",
  path:"/srv",
  provider:"folder",
  syncLine:"Last synced 09:41 · 7 hosts, 5 snippets · no conflicts",
  term:{},
  history:[],
  histIdx:-1
};

const host = () => HOSTS.find(h => h.id === state.hostId) || HOSTS[0];
const isPhone = () => state.platform === "ios" || state.platform === "android";
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const pct = (a,b) => b ? Math.min(100, Math.round(a/b*100)) : 0;
const level = p => p >= 88 ? "crit" : p >= 70 ? "warn" : "ok";
const gb = n => n >= 1000 ? (n/1000).toFixed(1) + " TB" : n + " GB";

function hist(seed, n, base){
  const out = []; let x = seed * 9301;
  for (let i = 0; i < n; i++){
    x = (x * 9301 + 49297) % 233280;
    out.push(Math.max(0.02, base * (0.55 + (x/233280) * 0.9)));
  }
  return out;
}
function spark(vals, cls){
  const w = 100, h = 34, max = Math.max(...vals) * 1.3 || 1;
  const pts = vals.map((v,i) => [i/(vals.length-1)*w, h - 1 - (v/max)*(h-5)]);
  const line = pts.map(p => p[0].toFixed(1)+","+p[1].toFixed(1)).join(" ");
  const last = pts[pts.length-1];
  return `<svg class="spark ${cls}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
    <polygon points="0,${h} ${line} ${w},${h}" fill="currentColor" opacity=".13"></polygon>
    <polyline points="${line}" fill="none" stroke="currentColor" stroke-width="1.5" vector-effect="non-scaling-stroke"></polyline>
    <line x1="${last[0]}" y1="${last[1]}" x2="${last[0]}" y2="${last[1]}" stroke="currentColor" stroke-width="4.5"
      stroke-linecap="round" vector-effect="non-scaling-stroke"></line>
  </svg>`;
}
function svg(icon){ return `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[icon]}</svg>`; }
function statePill(h){
  if (h.state === "off") return '<span class="pill neutral">Disconnected</span>';
  if (h.state === "warn") return '<span class="pill warn">Disk almost full</span>';
  return '<span class="pill ok">Connected</span>';
}

/* ------------------------------ chrome per platform ------------------------------ */
function renderChrome(){
  const el = document.getElementById("chrome");
  const h = host();
  const title = `${h.user}@${h.id} — Skerry`;
  if (state.platform === "macos"){
    el.innerHTML = `<div class="dots"><i></i><i></i><i></i></div><div class="title" style="margin:0 auto">${esc(title)}</div>`;
  } else if (state.platform === "windows"){
    el.innerHTML = `<div class="title">Skerry</div><div class="dim">${esc(h.id)}</div>
      <div class="caption"><span>&#9472;</span><span>&#9723;</span><span>&#10005;</span></div>`;
  } else if (state.platform === "linux"){
    el.innerHTML = `<div class="title" style="margin:0 auto 0 4px">Skerry</div>
      <div class="dim">${esc(h.id)}</div><div class="gnome-btn">&#10005;</div>`;
  } else {
    el.innerHTML = "";
  }
  el.style.display = isPhone() ? "none" : "flex";
  document.getElementById("statusbar")?.remove();
  if (isPhone()){
    const bar = document.createElement("div");
    bar.id = "statusbar"; bar.className = "statusbar";
    bar.innerHTML = state.platform === "ios"
      ? `<span>09:41</span><span class="mono">5G &nbsp;&#9679;&#9679;&#9679; &nbsp;82 %</span>`
      : `<span>09:41</span><span class="mono">LTE &nbsp;&#9679;&#9679; &nbsp;82 %</span>`;
    el.parentNode.insertBefore(bar, el);
  }
}

/* ------------------------------ rail, host list, tabs ------------------------------ */
function renderRail(){
  document.getElementById("rail").innerHTML = VIEWS.map(v =>
    `<button data-act="view" data-id="${v.id}" aria-pressed="${state.view === v.id}" title="${v.name}">
       ${svg(v.icon)}<span>${v.name}</span></button>`).join("");
}

function hostRows(){
  const q = state.filter.trim().toLowerCase();
  const shown = HOSTS.filter(h => !q || (h.id + h.tag + h.role + h.addr).toLowerCase().includes(q));
  if (!shown.length) return `<div class="empty">No host matches “${esc(state.filter)}”.</div>`;
  let out = "", tag = null;
  for (const h of shown){
    if (h.tag !== tag){ tag = h.tag; out += `<div class="grouplabel">${esc(tag)}</div>`; }
    out += `<button class="hostrow" data-act="host" data-id="${h.id}" aria-current="${h.id === state.hostId}">
      <span class="dot ${h.state === "ok" ? "" : h.state}"></span>
      <span><span class="hostname">${esc(h.id)}</span><br><span class="hostmeta">${esc(h.user)}@${esc(h.addr)}</span></span>
    </button>`;
  }
  return out;
}
function renderHostList(){ document.getElementById("hostlist").innerHTML = hostRows(); }

function renderTabs(){
  const el = document.getElementById("tabs");
  el.innerHTML = state.tabs.map(id => {
    const h = HOSTS.find(x => x.id === id); if (!h) return "";
    return `<div class="tab" aria-current="${id === state.hostId}">
      <span class="dot ${h.state === "ok" ? "" : h.state}"></span>
      <button data-act="host" data-id="${id}">${esc(h.id)}</button>
      <button class="x" data-act="close" data-id="${id}" aria-label="Close ${esc(h.id)}">&#10005;</button>
    </div>`;
  }).join("") + `<button class="newtab" data-act="newtab" aria-label="New session">+</button>`;
}

function renderBottomNav(){
  const items = [
    {id:"hosts", name:"Hosts", icon:"server"},
    {id:"overview", name:"Overview", icon:"gauge"},
    {id:"terminal", name:"Terminal", icon:"term"},
    {id:"docker", name:"Docker", icon:"docker"},
    {id:"more", name:"More", icon:"dots"}
  ];
  const active = ["files","snippets","keys","sync"].includes(state.view) ? "more" : state.view;
  document.getElementById("bottomnav").innerHTML = items.map(i =>
    `<button data-act="view" data-id="${i.id}" aria-pressed="${active === i.id}">${svg(i.icon)}<span>${i.name}</span></button>`).join("");
}

/* ------------------------------ views ------------------------------ */
function viewOverview(h){
  if (h.state === "off"){
    return head(h) + `<div class="section"><div class="card note">
      The session is closed. Skerry keeps the host in the list and reconnects through the jump host
      <span class="mono">${esc(h.jump || "—")}</span> when you choose <strong>Connect</strong>.</div></div>`;
  }
  const memP = pct(h.mem.used, h.mem.total), diskP = pct(h.disk.used, h.disk.total);
  const loadP = Math.min(100, Math.round(h.load[0]/h.cores*100));
  const cpuSeries = hist(h.id.length + h.cores, 24, h.load[0]);
  const running = h.containers.filter(c => c.state === "running").length;
  return head(h) + `
  <div class="section">
    <div class="grid tiles">
      <div class="card tile ${level(loadP)}"><span class="stripe"></span>
        <span class="label">Load</span>
        <span class="value">${h.load[0].toFixed(2)}<small>/ ${h.cores} cores</small></span>
        ${spark(cpuSeries, level(loadP))}
        <span class="foot">1m ${h.load[0].toFixed(2)} · 5m ${h.load[1].toFixed(2)} · 15m ${h.load[2].toFixed(2)}</span>
      </div>
      <div class="card tile ${level(memP)}"><span class="stripe"></span>
        <span class="label">Memory</span>
        <span class="value">${memP} <small>%</small></span>
        <div class="meter ${level(memP)}"><i style="width:${memP}%"></i></div>
        <span class="foot">${h.mem.used} of ${h.mem.total} GB</span>
      </div>
      <div class="card tile ${level(diskP)}"><span class="stripe"></span>
        <span class="label">Disk /</span>
        <span class="value">${diskP} <small>%</small></span>
        <div class="meter ${level(diskP)}"><i style="width:${diskP}%"></i></div>
        <span class="foot">${gb(h.disk.used)} of ${gb(h.disk.total)}</span>
      </div>
      <div class="card tile ${h.temp >= 60 ? "warn" : "ok"}"><span class="stripe"></span>
        <span class="label">Temperature</span>
        <span class="value">${h.temp} <small>°C</small></span>
        ${spark(hist(h.temp, 24, h.temp), h.temp >= 60 ? "warn" : "ok")}
        <span class="foot">package sensor · coretemp</span>
      </div>
    </div>
  </div>
  <div class="section">
    <div class="sechead"><h3>System</h3><span class="dim mono" style="font-size:12px">one SSH command, no agent</span></div>
    <div class="card grid facts">
      ${fact("Operating system", h.os)}${fact("Kernel", h.kernel)}${fact("Uptime", h.uptime)}
      ${fact("IP addresses", h.ips.join("  "))}${fact("Signed in", h.users.join(", ") || "—")}
      ${fact("Authentication", h.auth)}${fact("Jump host", h.jump || "none")}${fact("Port forwarding", "8080 → 127.0.0.1:9000")}
    </div>
  </div>
  <div class="section">
    <div class="sechead"><h3>Docker · ${running} of ${h.containers.length} running</h3>
      <button class="btn tiny" data-act="view" data-id="docker">Open Docker</button></div>
    ${containerTable(h, 3)}
  </div>`;
}

function fact(k, v){ return `<div class="fact"><div class="k">${k}</div><div class="v">${esc(v)}</div></div>`; }

function head(h){
  return `<div class="viewhead">
    <div>
      <h2>${esc(h.id)}</h2>
      <div class="subline">${esc(h.user)}@${esc(h.addr)}:${h.port}</div>
      <div style="display:flex; gap:6px; margin-top:8px; flex-wrap:wrap">
        ${statePill(h)}<span class="tagchip">${esc(h.tag)}</span><span class="tagchip">${esc(h.role)}</span>
      </div>
    </div>
    <div class="actions">
      <button class="btn" data-act="view" data-id="files">Files</button>
      <button class="btn primary" data-act="view" data-id="terminal">Terminal</button>
    </div>
  </div>`;
}

function containerTable(h, limit){
  const rows = (limit ? h.containers.slice(0, limit) : h.containers);
  if (!rows.length) return `<div class="card empty">No containers on this host.</div>`;
  return `<div class="card tablewrap"><table>
    <thead><tr><th>Container</th><th>Image</th><th>Uptime</th><th>Ports</th><th></th></tr></thead>
    <tbody>${rows.map(c => `<tr>
      <td><span class="nameCell"><span class="dot ${c.state === "running" ? "" : "off"}"></span>${esc(c.name)}</span></td>
      <td class="mono dim">${esc(c.image)}</td>
      <td class="mono">${esc(c.up)}</td>
      <td class="mono dim">${esc(c.ports)}</td>
      <td><span class="rowactions">
        <button class="btn tiny" data-act="logs" data-id="${esc(c.name)}">Logs</button>
        <button class="btn tiny" data-act="restart" data-id="${esc(c.name)}">Restart</button>
      </span></td></tr>`).join("")}</tbody></table></div>`;
}

function viewDocker(h){
  const running = h.containers.filter(c => c.state === "running").length;
  return `<div class="viewhead"><div><h2>Docker</h2>
      <div class="subline">${esc(h.id)} · ${running} of ${h.containers.length} running</div></div>
      <div class="actions"><button class="btn" data-act="compose">docker compose up -d</button></div></div>
    <div class="section">${containerTable(h, 0)}</div>
    <div class="section"><div class="sechead"><h3>Images</h3></div>
      <div class="card tablewrap"><table>
        <thead><tr><th>Image</th><th>Tag</th><th>Size</th><th>Created</th></tr></thead>
        <tbody>
          <tr><td class="mono">ghcr.io/example/web</td><td class="mono">1.14</td><td class="mono">184 MB</td><td class="dim">3 days ago</td></tr>
          <tr><td class="mono">caddy</td><td class="mono">2.8</td><td class="mono">48 MB</td><td class="dim">2 weeks ago</td></tr>
          <tr><td class="mono">redis</td><td class="mono">7.2-alpine</td><td class="mono">41 MB</td><td class="dim">1 month ago</td></tr>
        </tbody></table></div></div>`;
}

function viewFiles(h){
  const entries = FS[state.path] || [];
  const parts = state.path.split("/").filter(Boolean);
  let acc = "";
  const crumbs = [`<button data-act="cd" data-id="/">/</button>`].concat(parts.map((p, i) => {
    acc += "/" + p;
    return `${i ? "<span>/</span>" : ""}<button data-act="cd" data-id="${esc(acc)}">${esc(p)}</button>`;
  })).join("");
  return `<div class="viewhead"><div><h2>Files</h2>
      <div class="subline">SFTP · ${esc(h.user)}@${esc(h.addr)}</div></div>
      <div class="actions">
        <button class="btn" data-act="mkdir">New folder</button>
        <button class="btn" data-act="zip">Zip selection</button>
        <button class="btn primary" data-act="upload">Upload</button>
      </div></div>
    <div class="crumbs">${crumbs}</div>
    <div class="section" style="padding-top:14px">
      ${entries.length ? `<div class="card tablewrap"><table>
        <thead><tr><th>Name</th><th>Size</th><th>Permissions</th><th>Modified</th></tr></thead>
        <tbody>${entries.map(e => `<tr>
          <td><span class="nameCell">
            ${e.type === "dir"
              ? `<button data-act="cd" data-id="${esc(state.path === "/" ? "/" + e.name : state.path + "/" + e.name)}"
                   style="display:flex; align-items:center; gap:8px; color:var(--accent); font-weight:500">
                   <svg viewBox="0 0 24 24" style="width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:1.6">${ICON.folder}</svg>${esc(e.name)}</button>`
              : `<span style="padding-left:24px">${esc(e.name)}</span>`}
          </span></td>
          <td class="mono">${esc(e.size)}</td><td class="mono dim">${esc(e.perm)}</td><td class="dim">${esc(e.mtime)}</td>
        </tr>`).join("")}</tbody></table></div>`
      : `<div class="card empty">The directory is empty.</div>`}
    </div>`;
}

function viewSnippets(){
  return `<div class="viewhead"><div><h2>Snippets</h2>
      <div class="subline">Variables in {{braces}} are filled in before running</div></div>
      <div class="actions"><button class="btn" data-act="newsnippet">New snippet</button></div></div>
    <div class="section"><div class="grid snips">
      ${SNIPPETS.map((s,i) => `<div class="card snip">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px">
          <h4>${esc(s.name)}</h4><span class="tagchip">${esc(s.tag)}</span>
        </div>
        <code>${esc(s.cmd).replace(/\{\{([^}]+)\}\}/g, "<em>{{$1}}</em>")}</code>
        <div class="actions">
          <button class="btn tiny primary" data-act="run" data-id="${i}">Run</button>
          <button class="btn tiny" data-act="edit" data-id="${i}">Edit</button>
        </div>
      </div>`).join("")}
    </div></div>`;
}

function viewKeys(){
  return `<div class="viewhead"><div><h2>Keys</h2>
      <div class="subline">Private keys never leave the device unencrypted</div></div>
      <div class="actions">
        <button class="btn" data-act="deploy">Deploy to host</button>
        <button class="btn primary" data-act="genkey">Generate Ed25519</button>
      </div></div>
    <div class="section"><div class="card keylist">
      ${KEYS.map(k => `<div class="keyitem">
        <span class="dot ${k.state === "ok" ? "" : k.state}"></span>
        <span style="flex:1; min-width:180px">
          <span style="font-weight:600">${esc(k.name)}</span>
          <span class="tagchip" style="margin-left:8px">${esc(k.type)}</span>
          <div class="fp">${esc(k.fp)}</div>
        </span>
        <span class="dim" style="font-size:12.5px; min-width:150px">${esc(k.store)}<br>${esc(k.note)}</span>
      </div>`).join("")}
    </div></div>
    <div class="section">
      <div class="sechead"><h3>Host keys</h3></div>
      <div class="card note">Every host is verified against <span class="mono">known_hosts</span> (TOFU).
        If a fingerprint changes, Skerry refuses to connect and shows both fingerprints side by side.</div>
    </div>`;
}

function viewSync(){
  return `<div class="viewhead"><div><h2>Sync</h2>
      <div class="subline">No sign-in, no server — just an encrypted file</div></div>
      <div class="actions"><button class="btn primary" data-act="syncnow">Sync now</button></div></div>
    <div class="section">
      <div class="sechead"><h3>Transport</h3></div>
      <div class="grid provgrid">
        ${PROVIDERS.map(p => `<button class="card prov" data-act="prov" data-id="${p.id}"
          aria-pressed="${state.provider === p.id}">
          <span class="n">${esc(p.n)}</span><span class="s">${esc(p.s)}</span></button>`).join("")}
      </div>
    </div>
    <div class="section">
      <div class="sechead"><h3>Encryption</h3></div>
      <div class="card grid facts">
        ${fact("Cipher", "AES-256-GCM")}${fact("Key derivation", "PBKDF2-HMAC-SHA256")}
        ${fact("Passphrase", "Stored in Keychain")}${fact("Merging", "Last-write-wins + tombstones")}
      </div>
      <div class="card note" id="syncline">${esc(state.syncLine)}</div>
    </div>`;
}

function viewMore(){
  const items = [{id:"files",n:"Files"},{id:"snippets",n:"Snippets"},{id:"keys",n:"Keys"},{id:"sync",n:"Sync"}];
  return `<div class="viewhead"><div><h2>More</h2><div class="subline">${esc(host().id)}</div></div></div>
    <div class="section"><div class="card keylist">
      ${items.map(i => `<button class="keyitem" data-act="view" data-id="${i.id}" style="width:100%; text-align:left">
        <span style="flex:1; font-weight:500">${i.n}</span><span class="dim">&rsaquo;</span></button>`).join("")}
    </div></div>`;
}

function viewHostsMobile(){
  return `<div class="viewhead" style="padding-bottom:6px"><div><h2>Hosts</h2>
      <div class="subline">${HOSTS.length} hosts · 3 tags</div></div></div>
    <div class="section" style="padding-top:0">
      <div class="search" style="margin-bottom:6px">
        <svg viewBox="0 0 24 24" aria-hidden="true" style="width:14px;height:14px;stroke:var(--ink-3);fill:none;stroke-width:1.8"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>
        <input id="hostsearch-m" type="search" placeholder="Search host or tag" value="${esc(state.filter)}" aria-label="Search host or tag">
      </div>
      <div class="card" id="mhosts" style="padding:6px">${hostRows()}</div>
    </div>`;
}

/* ------------------------------ terminal ------------------------------ */
function termInit(h){
  if (state.term[h.id]) return;
  if (h.state === "off"){
    state.term[h.id] = [
      `<span class="d">$ ssh ${h.user}@${h.addr} -p ${h.port}</span>`,
      `<span class="e">ssh: connect to host ${h.addr} port ${h.port}: Connection refused</span>`,
      `<span class="d">Skerry keeps the tab and reconnects when the host answers.</span>`,
      ""
    ];
    return;
  }
  state.term[h.id] = [
    `<span class="d">$ ssh ${h.user}@${h.addr} -p ${h.port}</span>`,
    `<span class="d">Host key verified against known_hosts (ed25519, SHA256:9wU2Xk…J4c)</span>`,
    h.jump ? `<span class="d">Jumping via ${h.jump}</span>` : "",
    `Welcome to ${h.os} (${h.kernel})`,
    `Last login: today 09:41 from 192.168.1.42`,
    `<span class="d">Type <b>help</b> for the commands this prototype answers.</span>`,
    ""
  ].filter(Boolean);
}
function prompt(h){
  return `<span class="u">${esc(h.user)}@${esc(h.id)}</span>:<span class="p">${esc(state.path)}</span>$`;
}
function push(h, ...lines){ state.term[h.id].push(...lines); }

function runCommand(raw){
  const h = host();
  const cmd = raw.trim();
  push(h, `${prompt(h)} ${esc(cmd)}`);
  if (!cmd) return;
  if (h.state === "off"){
    push(h, `<span class="e">No connection to ${esc(h.addr)} — the command did not run.</span>`, "");
    return;
  }
  state.history.push(cmd); state.histIdx = state.history.length;
  const [bin, ...args] = cmd.split(/\s+/);
  const out = [];
  const memP = pct(h.mem.used, h.mem.total), diskP = pct(h.disk.used, h.disk.total);

  switch (bin){
    case "help":
      out.push("The prototype answers:",
        "  uname -a   uptime   whoami   pwd   ls   cd   df -h   free -h",
        "  ip a       docker ps   docker logs &lt;name&gt;   docker restart &lt;name&gt;",
        "  cat /etc/os-release        sensors        clear        exit");
      break;
    case "uname":
      out.push(args.includes("-a")
        ? `Linux ${h.id} ${h.kernel} #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux`
        : "Linux");
      break;
    case "uptime":
      out.push(` 09:41:12 up ${h.uptime.replace("d","days,").replace("h","hours")},  ${h.users.length} users,  load average: ${h.load.map(l => l.toFixed(2)).join(", ")}`);
      break;
    case "whoami": out.push(esc(h.user)); break;
    case "pwd": out.push(esc(state.path)); break;
    case "hostname": out.push(esc(h.id)); break;
    case "ls": {
      const entries = FS[state.path] || [];
      out.push(entries.length
        ? entries.map(e => e.type === "dir" ? `<b>${esc(e.name)}/</b>` : esc(e.name)).join("  ")
        : "");
      break;
    }
    case "cd": {
      const target = args[0] || "/";
      const next = target.startsWith("/") ? target
        : (state.path === "/" ? "" : state.path) + "/" + target;
      const clean = next.replace(/\/+$/, "") || "/";
      if (FS[clean]) state.path = clean;
      else out.push(`<span class="e">bash: cd: ${esc(target)}: No such file or directory</span>`);
      break;
    }
    case "df":
      out.push("Filesystem      Size  Used  Avail Use% Mounted on",
        `/dev/sda1        ${String(gb(h.disk.total)).padStart(6)}  ${String(gb(h.disk.used)).padStart(6)}  ${String(gb(h.disk.total - h.disk.used)).padStart(6)} ${String(diskP + "%").padStart(4)} /`);
      if (diskP >= 88) out.push(`<span class="e">warning: less than 10% left on /</span>`);
      break;
    case "free":
      out.push("               total        used        free",
        `Mem:        ${String(h.mem.total + "G").padStart(8)} ${String(h.mem.used + "G").padStart(13)} ${String((h.mem.total - h.mem.used).toFixed(1) + "G").padStart(13)}`,
        `Swap:            2.0G          0.0G          2.0G`,
        `<span class="d">${memP}% of memory in use</span>`);
      break;
    case "sensors":
      out.push("coretemp-isa-0000", `Package id 0:  +${h.temp}.0°C  (high = +82.0°C, crit = +100.0°C)`);
      break;
    case "ip":
      h.ips.forEach((ipAddr, i) => out.push(`${i + 2}: ${i === 0 ? "eth0" : "eth0:1"}    inet ${ipAddr}/24 scope global`));
      break;
    case "cat":
      if (args[0] === "/etc/os-release")
        out.push(`PRETTY_NAME="${h.os}"`, `ID=${h.os.toLowerCase().split(" ")[0]}`, `HOME_URL="https://www.debian.org/"`);
      else out.push(`<span class="e">cat: ${esc(args[0] || "")}: No such file or directory</span>`);
      break;
    case "docker": {
      const sub = args[0];
      if (sub === "ps"){
        out.push("NAMES                IMAGE                           STATUS          PORTS");
        h.containers.filter(c => c.state === "running" || args.includes("-a")).forEach(c =>
          out.push(`${esc(c.name.padEnd(20))} ${esc(c.image.padEnd(31))} ${esc((c.state === "running" ? "Up " + c.up : "Exited").padEnd(15))} ${esc(c.ports)}`));
      } else if (sub === "logs"){
        dockerLogs(h, args[1] || (h.containers[0] && h.containers[0].name)).forEach(l => out.push(l));
      } else if (sub === "restart"){
        out.push(esc(args[1] || ""), `<span class="d">container restarted in 1.8 s</span>`);
      } else if (sub === "compose"){
        out.push(`<span class="d">[+] Running ${h.containers.length}/${h.containers.length}</span>`,
          ...h.containers.map(c => ` &#10003; Container ${c.name}  Started`));
      } else out.push(`<span class="e">docker: unknown command "${esc(sub || "")}"</span>`);
      break;
    }
    case "clear": state.term[h.id] = []; return;
    case "exit":
      out.push(`<span class="d">Connection to ${h.addr} closed. Skerry keeps the tab.</span>`);
      break;
    default:
      out.push(`<span class="e">bash: ${esc(bin)}: command not found</span>`);
  }
  push(h, ...out, "");
}

function dockerLogs(h, name){
  const c = h.containers.find(x => x.name === name);
  if (!c) return [`<span class="e">Error: No such container: ${esc(name || "")}</span>`];
  return [
    `<span class="d">— last 6 lines from ${esc(c.name)} —</span>`,
    `09:38:55 INFO  started from ${esc(c.image)}`,
    `09:39:02 INFO  listening on ${esc(c.ports === "—" ? "unix-socket" : c.ports)}`,
    `09:40:11 INFO  GET /healthz 200 1.2ms`,
    `09:40:41 INFO  GET /healthz 200 1.1ms`,
    `09:41:00 WARN  slow query: 412 ms`,
    `09:41:11 INFO  GET /healthz 200 1.3ms`
  ];
}

function viewTerminal(h){
  termInit(h);
  const keys = ["Esc","Tab","Ctrl","Alt","&#8592;","&#8595;","&#8593;","&#8594;","|","~","/","F1","F5","F12"];
  return `<div class="termbar">
      <span class="dot ${h.state === "ok" ? "" : h.state}"></span>
      <span class="mono">${esc(h.user)}@${esc(h.addr)}:${h.port}</span>
      <span class="dim">· ed25519 · xterm-256color · ${h.jump ? "via " + esc(h.jump) : "direct"}</span>
    </div>
    <div class="term" id="term" data-act="focusterm">
      ${state.term[h.id].map(l => `<div class="term-line">${l}</div>`).join("")}
      <div class="term-line term-input-row"><span class="term-prompt">${prompt(h)}</span>
        <input class="term-input" id="terminput" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Terminal input">
      </div>
    </div>
    ${isPhone() ? `<div class="keyrow">${keys.map(k => `<button data-act="key" data-id="${k}">${k}</button>`).join("")}</div>` : ""}`;
}

/* ------------------------------ rendering ------------------------------ */
function renderPane(){
  const pane = document.getElementById("pane");
  const h = host();
  const flush = state.view === "terminal";
  pane.className = "pane" + (flush ? " flush" : "");
  let html;
  switch (state.view){
    case "terminal": html = viewTerminal(h); break;
    case "docker":   html = viewDocker(h); break;
    case "files":    html = viewFiles(h); break;
    case "snippets": html = viewSnippets(); break;
    case "keys":     html = viewKeys(); break;
    case "sync":     html = viewSync(); break;
    case "more":     html = viewMore(); break;
    case "hosts":    html = viewHostsMobile(); break;
    default:         html = viewOverview(h);
  }
  if (isPhone() && !["terminal","hosts"].includes(state.view)){
    html = `<div class="appbar"><button class="back" data-act="view" data-id="hosts">&lsaquo; Hosts</button>
      <h2>${esc(h.id)}</h2></div>` + html;
  }
  pane.innerHTML = html;
  if (state.view === "terminal"){
    const term = document.getElementById("term");
    term.scrollTop = term.scrollHeight;
  }
}

function render(){
  document.getElementById("stage").dataset.platform = state.platform;
  document.getElementById("switch").innerHTML = PLATFORMS.map(p =>
    `<button data-act="platform" data-id="${p.id}" aria-pressed="${state.platform === p.id}">${p.name}</button>`).join("");
  renderChrome(); renderRail(); renderHostList(); renderTabs(); renderBottomNav(); renderPane();
}

function focusTerm(){
  const i = document.getElementById("terminput");
  if (i) i.focus({preventScroll:true});
}
function openTerminal(){ state.view = "terminal"; render(); focusTerm(); }

/* ------------------------------ events ------------------------------ */
document.addEventListener("click", e => {
  const t = e.target.closest("[data-act]");
  if (!t) return;
  const id = t.dataset.id;
  const h = host();
  switch (t.dataset.act){
    case "platform":
      state.platform = id;
      if (isPhone() && state.view === "overview") state.view = "hosts";
      if (!isPhone() && state.view === "hosts") state.view = "overview";
      render();
      break;
    case "view":
      state.view = id;
      render();
      if (id === "terminal") focusTerm();
      break;
    case "host":
      state.hostId = id;
      if (!state.tabs.includes(id)) state.tabs.push(id);
      if (isPhone() && state.view === "hosts") state.view = "overview";
      render();
      break;
    case "close": {
      state.tabs = state.tabs.filter(x => x !== id);
      if (state.hostId === id && state.tabs.length) state.hostId = state.tabs[0];
      render();
      break;
    }
    case "newtab": {
      const next = HOSTS.find(x => !state.tabs.includes(x.id));
      if (next){ state.tabs.push(next.id); state.hostId = next.id; render(); }
      break;
    }
    case "cd": state.path = id; render(); break;
    case "logs": termInit(h); push(h, `${prompt(h)} docker logs --tail 6 ${esc(id)}`, ...dockerLogs(h, id), ""); openTerminal(); break;
    case "restart": termInit(h); push(h, `${prompt(h)} docker restart ${esc(id)}`, esc(id), `<span class="d">container restarted in 1.8 s</span>`, ""); openTerminal(); break;
    case "compose": termInit(h); runCommand("docker compose up -d"); openTerminal(); break;
    case "run": {
      const s = SNIPPETS[Number(id)];
      let cmd = s.cmd;
      for (const [k, v] of Object.entries(s.vars)) cmd = cmd.replace("{{" + k + "}}", v);
      termInit(h); runCommand(cmd); openTerminal();
      break;
    }
    case "prov":
      state.provider = id;
      state.syncLine = `Transport switched to ${PROVIDERS.find(p => p.id === id).n} · the payload is still encrypted on the device`;
      render();
      break;
    case "syncnow": {
      state.syncLine = "Syncing … reading remote file, merging, writing back";
      render();
      setTimeout(() => {
        const now = new Date();
        const t2 = String(now.getHours()).padStart(2,"0") + ":" + String(now.getMinutes()).padStart(2,"0");
        state.syncLine = `Synced ${t2} · 7 hosts, 5 snippets · 0 conflicts, 1 tombstone pruned`;
        if (state.view === "sync") render();
      }, 900);
      break;
    }
    case "key": {
      const i = document.getElementById("terminput");
      if (!i) break;
      const label = t.textContent.trim();
      const caret = i.selectionStart ?? i.value.length;
      if (label === "↑" || label === "↓"){
        if (!state.history.length) break;
        state.histIdx = label === "↑"
          ? Math.max(0, state.histIdx - 1)
          : Math.min(state.history.length, state.histIdx + 1);
        i.value = state.history[state.histIdx] || "";
      } else if (label === "←" || label === "→"){
        const next = label === "←" ? Math.max(0, caret - 1) : Math.min(i.value.length, caret + 1);
        i.focus(); i.setSelectionRange(next, next); break;
      } else if (label === "Esc"){
        i.value = "";
      } else if (label === "Tab"){
        i.value += "\t";
      } else if (label === "Ctrl" || label === "Alt"){
        i.value += label === "Ctrl" ? "^" : "⎇";
      } else {
        i.value += label;
      }
      i.focus();
      break;
    }
    case "focusterm": focusTerm(); break;
    case "mkdir": case "upload": case "zip": case "newsnippet": case "edit":
    case "deploy": case "genkey":
      flash(t);
      break;
  }
});

function flash(btn){
  const old = btn.textContent;
  btn.textContent = "Prototype — not connected";
  btn.disabled = true;
  setTimeout(() => { btn.textContent = old; btn.disabled = false; }, 1100);
}

document.addEventListener("input", e => {
  if (e.target.id === "hostsearch" || e.target.id === "hostsearch-m"){
    state.filter = e.target.value;
    if (e.target.id === "hostsearch") renderHostList();
    else {
      const box = document.getElementById("mhosts");
      if (box) box.innerHTML = hostRows();
    }
  }
});

document.addEventListener("keydown", e => {
  if (e.target.id !== "terminput") return;
  if (e.key === "Enter"){
    runCommand(e.target.value);
    e.target.value = "";
    render();
    focusTerm();
  } else if (e.key === "ArrowUp"){
    e.preventDefault();
    if (!state.history.length) return;
    state.histIdx = Math.max(0, state.histIdx - 1);
    e.target.value = state.history[state.histIdx] || "";
  } else if (e.key === "ArrowDown"){
    e.preventDefault();
    state.histIdx = Math.min(state.history.length, state.histIdx + 1);
    e.target.value = state.history[state.histIdx] || "";
  }
});

render();
})();
