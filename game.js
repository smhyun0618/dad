
const KEY = "world_stage_save_v1";

const GENRES = [
  "Rock", "Alternative Rock", "Indie Rock", "Pop",
  "Synth Pop", "Hip-Hop", "R&B", "Jazz", "EDM",
  "Metal", "Classical", "Funk", "Soul", "Folk",
  "Experimental", "Fusion"
];

const POSITIONS = ["보컬", "기타", "베이스", "드럼", "키보드", "작곡가"];

const CANDIDATES = [
  { name:"Alex", position:"보컬", skill:83, creativity:75 },
  { name:"Mia", position:"보컬", skill:76, creativity:92 },
  { name:"Noah", position:"기타", skill:88, creativity:79 },
  { name:"Leo", position:"기타", skill:75, creativity:91 },
  { name:"Ethan", position:"베이스", skill:81, creativity:76 },
  { name:"Oliver", position:"드럼", skill:90, creativity:68 },
  { name:"Luna", position:"키보드", skill:79, creativity:88 },
  { name:"Sofia", position:"작곡가", skill:72, creativity:95 },
  { name:"Daniel", position:"드럼", skill:77, creativity:82 },
  { name:"Emma", position:"베이스", skill:84, creativity:80 }
];

let state = null;
let currentTab = "dashboard";
let toastTimer;

function initialState() {
  return {
    band: "",
    label: "INDEPENDENT",
    day: 1,
    money: 50000000,
    fans: 100,
    fame: 1,
    reputation: 10,
    members: [],
    songs: [],
    albums: [],
    history: [],
    totalStreams: 0,
    totalShows: 0,
    genre: "Rock",
    mood: "자유로운",
    created: false
  };
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, c => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;",
    '"':"&quot;", "'":"&#39;"
  }[c]));
}

function formatMoney(value) {
  return "₩ " + Math.floor(value).toLocaleString("ko-KR");
}

function compact(value) {
  if (value >= 100000000) return (value / 100000000).toFixed(1) + "억";
  if (value >= 10000) return (value / 10000).toFixed(1) + "만";
  return Math.floor(value).toLocaleString("ko-KR");
}

function saveGame() {
  if (!state) return;
  localStorage.setItem(KEY, JSON.stringify(state));
  notify("게임이 저장되었습니다.");
}

function loadGame() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY));
    if (data && data.band && data.created) return data;
  } catch (e) {}
  return null;
}

function notify(message) {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2300);
}

function updateTop() {
  document.getElementById("day-label").textContent = "DAY " + state.day;
  document.getElementById("money-label").textContent = formatMoney(state.money);
  document.getElementById("label-band").textContent =
    state.band.toUpperCase() || "UNSIGNED";
}

function showModal(content) {
  document.getElementById("modal-root").innerHTML =
    `<div class="modal-bg" onclick="if(event.target===this)closeModal()">
      <div class="modal">${content}</div>
    </div>`;
}

function closeModal() {
  document.getElementById("modal-root").innerHTML = "";
}

function startGame() {
  state = initialState();

  showModal(`
    <div class="eyebrow">WORLD STAGE / NEW GAME</div>
    <h1>당신의 음악은 어디까지 갈 수 있을까?</h1>
    <p class="muted">아무것도 없는 작은 연습실에서 세계 무대로 향하는 여정을 시작합니다.</p>
    <div class="field">
      <label>밴드 이름</label>
      <input id="new-band" maxlength="24" placeholder="밴드 이름을 입력하세요">
    </div>
    <div class="field">
      <label>레이블 이름</label>
      <input id="new-label" maxlength="24" placeholder="직접 운영할 레이블 이름" value="INDEPENDENT">
    </div>
    <div class="field">
      <label>초기 음악 방향 (나중에 변경 가능)</label>
      <select id="new-genre">
        ${GENRES.map(g => `<option>${g}</option>`).join("")}
      </select>
    </div>
    <div class="modal-actions">
      <button class="button" onclick="createBand()">밴드 결성하기</button>
    </div>
  `);
}

function createBand() {
  const band = document.getElementById("new-band").value.trim();
  const label = document.getElementById("new-label").value.trim();
  const genre = document.getElementById("new-genre").value;

  if (!band) {
    notify("밴드 이름을 입력해 주세요.");
    return;
  }

  state.band = band;
  state.label = label || "INDEPENDENT";
  state.genre = genre;
  state.created = true;

  state.members.push({
    name: "You",
    position: "리더",
    skill: 70,
    creativity: 80,
    morale: 90,
    wage: 0,
    player: true
  });

  state.history.push("DAY 1 — " + band + " 결성");

  closeModal();
  updateTop();
  showTab("dashboard");
  saveSilently();
  notify("밴드가 결성되었습니다!");
}

function saveSilently() {
  localStorage.setItem(KEY, JSON.stringify(state));
}

function showTab(tab) {
  if (!state) return;

  currentTab = tab;

  document.querySelectorAll(".nav[data-tab]").forEach(button => {
    button.classList.toggle("active", button.dataset.tab === tab);
  });

  const pages = {
    dashboard: renderDashboard,
    band: renderBand,
    studio: renderStudio,
    albums: renderAlbums,
    concert: renderConcert,
    market: renderMarket
  };

  pages[tab]();
  updateTop();
}

function pageHeader(kicker, title, subtitle) {
  return `
    <div class="page-header">
      <div>
        <div class="eyebrow">${kicker}</div>
        <h1>${title}</h1>
        <p class="muted">${subtitle}</p>
      </div>
    </div>
  `;
}

function renderDashboard() {
  const recent = state.history.slice(-5).reverse();

  document.getElementById("game-content").innerHTML = `
    ${pageHeader("MANAGEMENT OVERVIEW", "대시보드", "당신의 밴드가 세계 무대로 향하고 있습니다.")}

    <section class="hero">
      <div class="eyebrow">YOUR JOURNEY STARTS HERE</div>
      <h2>${escapeHTML(state.band)}</h2>
      <p>${escapeHTML(state.label)} · ${escapeHTML(state.genre)} · DAY ${state.day}</p>
      <p>작은 시작이 거대한 역사가 될 수 있습니다.</p>
      <button class="button" onclick="showTab('studio')">음악 제작하기 →</button>
    </section>

    <div class="grid">
      <div class="panel">
        <div class="stat-label">보유 자금</div>
        <div class="stat-value accent">${compact(state.money)}</div>
        <div class="stat-foot">현재 운영 자금</div>
      </div>
      <div class="panel">
        <div class="stat-label">총 팬 수</div>
        <div class="stat-value">${compact(state.fans)}</div>
        <div class="stat-foot">누적 팬덤</div>
      </div>
      <div class="panel">
        <div class="stat-label">인지도</div>
        <div class="stat-value blue">${state.fame.toFixed(1)}</div>
        <div class="stat-foot">100 기준</div>
      </div>
      <div class="panel">
        <div class="stat-label">누적 스트리밍</div>
        <div class="stat-value">${compact(state.totalStreams)}</div>
        <div class="stat-foot">전체 음원 재생 수</div>
      </div>
    </div>

    <div class="grid two">
      <section class="panel">
        <h2>밴드 현황</h2>
        <p class="muted">현재 멤버 ${state.members.length}명</p>
        ${state.members.map(memberHTML).join("")}
        <button class="button secondary small" onclick="showTab('band')">멤버 관리 →</button>
      </section>

      <section class="panel">
        <h2>최근 활동</h2>
        ${recent.length ? recent.map(item =>
          `<p class="muted">• ${escapeHTML(item)}</p>`
        ).join("") : `<div class="empty">아직 활동 기록이 없습니다.</div>`}
        <div style="margin-top:20px">
          <button class="button secondary small" onclick="advanceDay()">하루 진행하기</button>
        </div>
      </section>
    </div>

    <section class="panel">
      <h2>성장 목표</h2>
      <p class="muted">다음 목표: 첫 번째 음반 발매</p>
      <div class="progress"><span style="width:${Math.min(100, state.albums.length * 25)}%"></span></div>
      <p class="stat-foot">${state.albums.length} / 4장 발매</p>
    </section>
  `;
}

function memberHTML(m) {
  return `
    <div class="member">
      <div class="avatar">${escapeHTML(m.name.slice(0,1).toUpperCase())}</div>
      <div class="member-info">
        <strong>${escapeHTML(m.name)} ${m.player ? '<span class="badge">LEADER</span>' : ""}</strong>
        <small>${escapeHTML(m.position)} · 실력 ${m.skill} · 창의력 ${m.creativity}</small>
        <div class="bar"><span style="width:${m.skill}%"></span></div>
      </div>
    </div>
  `;
}

function renderBand() {
  document.getElementById("game-content").innerHTML = `
    ${pageHeader("BAND MANAGEMENT", "밴드 관리", "멤버를 영입하고 밴드의 정체성을 만들어 보세요.")}

    <div class="grid two">
      <section class="panel">
        <h2>밴드 정보</h2>
        <div class="field">
          <label>밴드 이름</label>
          <input id="band-name" value="${escapeHTML(state.band)}" maxlength="24">
        </div>
        <div class="field">
          <label>레이블 이름</label>
          <input id="label-name" value="${escapeHTML(state.label)}" maxlength="24">
        </div>
        <button class="button" onclick="updateBand()">정보 수정</button>
      </section>
      <section class="panel">
        <h2>밴드 통계</h2>
        <p>멤버 수: <strong>${state.members.length}명</strong></p>
        <p>누적 공연: <strong>${state.totalShows}회</strong></p>
        <p>누적 팬: <strong>${compact(state.fans)}명</strong></p>
        <p>평판: <strong>${state.reputation}/100</strong></p>
      </section>
    </div>

    <section class="panel">
      <div class="page-header">
        <div>
          <h2>현재 멤버</h2>
          <p class="muted">멤버마다 실력과 창의력이 다릅니다.</p>
        </div>
        <button class="button small" onclick="openRecruit()">멤버 모집 +</button>
      </div>
      ${state.members.map(memberHTML).join("")}
    </section>
  `;
}

function updateBand() {
  const band = document.getElementById("band-name").value.trim();
  const label = document.getElementById("label-name").value.trim();

  if (!band || !label) return notify("이름을 입력해 주세요.");

  state.band = band;
  state.label = label;
  saveSilently();
  updateTop();
  renderBand();
  notify("밴드 정보가 수정되었습니다.");
}

function openRecruit() {
  const candidates = CANDIDATES.filter(c =>
    !state.members.some(m => m.name === c.name)
  );

  showModal(`
    <div class="eyebrow">RECRUITMENT</div>
    <h2>새로운 멤버 모집</h2>
    <p class="muted">영입 비용과 일일 급여가 발생합니다.</p>
    ${candidates.length ? candidates.map((c,i) => `
      <div class="member">
        <div class="avatar">${c.name[0]}</div>
        <div class="member-info">
          <strong>${c.name}</strong>
          <small>${c.position} · 실력 ${c.skill} · 창의력 ${c.creativity}</small>
          <small>영입 비용 ₩ 1,000,000 · 일일 급여 ₩ 100,000</small>
        </div>
        <button class="button small" onclick="recruit(${CANDIDATES.indexOf(c)})">영입</button>
      </div>
    `).join("") : `<div class="empty">모든 후보를 영입했습니다.</div>`}
    <div class="modal-actions">
      <button class="button secondary" onclick="closeModal()">닫기</button>
    </div>
  `);
}

function recruit(index) {
  const c = CANDIDATES[index];
  if (!c) return;

  if (state.members.some(m => m.name === c.name)) {
    return notify("이미 영입한 멤버입니다.");
  }

  if (state.members.length >= 6) return notify("멤버는 최대 6명까지 가능합니다.");
  if (state.money < 1000000) return notify("영입 자금이 부족합니다.");

  state.money -= 1000000;
  state.members.push({
    ...c,
    morale: 85,
    wage: 100000,
    player: false
  });

  state.history.push("새 멤버 " + c.name + " 영입");
  saveSilently();
  closeModal();
  renderBand();
  updateTop();
  notify(c.name + " 영입 완료!");
}

function renderStudio() {
  document.getElementById("game-content").innerHTML = `
    ${pageHeader("RECORDING STUDIO", "음악 제작", "당신만의 음악을 만들고 새로운 음악적 정체성을 발견하세요.")}

    <div class="grid two">
      <section class="panel">
        <div class="eyebrow">CREATE YOUR MUSIC</div>
        <h2>새로운 곡 제작</h2>
        <div class="field">
          <label>곡 제목</label>
          <input id="song-title" maxlength="35" placeholder="곡 제목을 입력하세요">
        </div>
        <div class="field">
          <label>음악 장르</label>
          <select id="song-genre">
            ${GENRES.map(g => `<option ${g === state.genre ? "selected" : ""}>${g}</option>`).join("")}
          </select>
        </div>
        <div class="field">
          <label>음악 분위기</label>
          <select id="song-mood">
            ${["자유로운","감성적인","밝은","어두운","몽환적인","강렬한","차분한","실험적인","웅장한","우울한"].map(x => `<option>${x}</option>`).join("")}
          </select>
        </div>
        <div class="field">
          <label>템포</label>
          <select id="song-tempo">
            <option value="slow">느림</option>
            <option value="medium" selected>보통</option>
            <option value="fast">빠름</option>
          </select>
        </div>
        <div class="field">
          <label>음악적 방향</label>
          <select id="song-direction">
            <option value="commercial">대중적인 구성</option>
            <option value="artistic">예술적인 구성</option>
            <option value="experimental">실험적인 구성</option>
          </select>
        </div>
        <button class="button" onclick="createSong()">곡 제작 시작 · ₩ 2,000,000</button>
      </section>

      <section class="panel">
        <h2>스튜디오 현황</h2>
        <div class="stat-value accent">${state.songs.length}</div>
        <div class="stat-label">제작 완료 곡</div>
        <hr style="border-color:var(--border);margin:22px 0">
        <h3>음악적 정체성</h3>
        <p class="muted">현재 대표 장르: ${escapeHTML(state.genre)}</p>
        <p class="muted">장르는 언제든 바꿀 수 있습니다. 여러 장르를 실험해 보세요.</p>
        <button class="button secondary small" onclick="showTab('market')">음악 시장 확인 →</button>
        <hr style="border-color:var(--border);margin:22px 0">
        <h3>제작 비용</h3>
        <p>곡 제작: ₩ 2,000,000</p>
        <p>앨범 발매: ₩ 5,000,000</p>
        <p class="muted">곡의 완성도는 멤버들의 실력과 창의력에 영향을 받습니다.</p>
      </section>
    </div>

    <section class="panel">
      <h2>미발매 곡</h2>
      ${state.songs.length ? state.songs.map((s,i) => `
        <div class="member">
          <div class="avatar">♫</div>
          <div class="member-info">
            <strong>${escapeHTML(s.title)}</strong>
            <small>${escapeHTML(s.genre)} · ${escapeHTML(s.mood)} · 완성도 ${s.quality}</small>
          </div>
          <button class="button small" onclick="releaseAlbum(${i})">앨범 발매</button>
        </div>
      `).join("") : `<div class="empty">아직 제작한 곡이 없습니다.</div>`}
    </section>
  `;
}

function createSong() {
  const title = document.getElementById("song-title").value.trim();
  const genre = document.getElementById("song-genre").value;
  const mood = document.getElementById("song-mood").value;
  const tempo = document.getElementById("song-tempo").value;
  const direction = document.getElementById("song-direction").value;

  if (!title) return notify("곡 제목을 입력해 주세요.");
  if (state.money < 2000000) return notify("제작 자금이 부족합니다.");

  const skill = state.members.reduce((a,m) => a + m.skill, 0) / state.members.length;
  const creativity = state.members.reduce((a,m) => a + m.creativity, 0) / state.members.length;

  let bonus = direction === "artistic" ? 5 :
              direction === "experimental" ? 3 : 0;

  const quality = Math.min(100, Math.max(1,
    Math.round(skill * 0.55 + creativity * 0.35 + bonus + Math.random() * 12 - 5)
  ));

  state.money -= 2000000;
  state.genre = genre;

  state.songs.push({
    title, genre, mood, tempo, direction,
    quality,
    day: state.day
  });

  state.history.push("곡 제작 완료: " + title);
  saveSilently();
  updateTop();
  renderStudio();
  notify("새로운 곡이 완성되었습니다!");
}

function releaseAlbum(index) {
  const song = state.songs[index];
  if (!song) return;

  if (state.money < 5000000) return notify("앨범 발매 자금이 부족합니다.");

  const streams = Math.floor(
    (state.fans * 8 + state.fame * 2000) *
    (song.quality / 60) *
    (0.8 + Math.random() * 0.5)
  );

  const revenue = streams * 4;
  const newFans = Math.max(10, Math.floor(streams * (song.quality / 100) * 0.08));

  state.money -= 5000000;
  state.money += revenue;
  state.fans += newFans;
  state.fame = Math.min(100, state.fame + song.quality / 40);
  state.totalStreams += streams;

  state.albums.push({
    ...song,
    streams,
    revenue,
    fans: newFans
  });

  state.songs.splice(index, 1);
  state.history.push("앨범 발매: " + song.title + " / " + compact(streams) + " 스트리밍");

  saveSilently();
  updateTop();

  showModal(`
    <div class="eyebrow">ALBUM RELEASE</div>
    <h1>${escapeHTML(song.title)}</h1>
    <p class="muted">${escapeHTML(song.genre)} · ${escapeHTML(song.mood)}</p>
    <div class="grid two">
      <div class="panel"><div class="stat-label">완성도</div><div class="stat-value accent">${song.quality}</div></div>
      <div class="panel"><div class="stat-label">스트리밍</div><div class="stat-value">${compact(streams)}</div></div>
      <div class="panel"><div class="stat-label">신규 팬</div><div class="stat-value blue">+${compact(newFans)}</div></div>
      <div class="panel"><div class="stat-label">수익</div><div class="stat-value accent">${compact(revenue)}</div></div>
    </div>
    <p class="muted">첫 발매의 결과입니다. 다음 음악으로 더 큰 성공에 도전하세요.</p>
    <button class="button" onclick="closeModal();showTab('albums')">확인</button>
  `);
}

function renderAlbums() {
  document.getElementById("game-content").innerHTML = `
    ${pageHeader("DISCOGRAPHY", "음반 관리", "발매한 음반과 음악의 성과를 확인하세요.")}
    <div class="grid">
      <div class="panel"><div class="stat-label">발매 음반</div><div class="stat-value">${state.albums.length}</div></div>
      <div class="panel"><div class="stat-label">누적 재생</div><div class="stat-value">${compact(state.totalStreams)}</div></div>
      <div class="panel"><div class="stat-label">누적 수익</div><div class="stat-value accent">${compact(state.albums.reduce((a,b)=>a+b.revenue,0))}</div></div>
      <div class="panel"><div class="stat-label">현재 팬덤</div><div class="stat-value">${compact(state.fans)}</div></div>
    </div>
    ${state.albums.length ? `<div class="grid three">
      ${state.albums.map(a => `
        <div class="album">
          <div class="album-cover">${escapeHTML(a.title)}</div>
          <div class="album-info">
            <strong>${escapeHTML(a.title)}</strong>
            <p class="muted">${escapeHTML(a.genre)} · ${escapeHTML(a.mood)}</p>
            <span class="badge">QUALITY ${a.quality}</span>
            <p>재생 ${compact(a.streams)}</p>
            <p class="accent">수익 ${formatMoney(a.revenue)}</p>
          </div>
        </div>
      `).join("")}
    </div>` : `<div class="empty">아직 발매한 음반이 없습니다.<br><br>스튜디오에서 첫 곡을 만들어 보세요.</div>`}
  `;
}

function renderConcert() {
  document.getElementById("game-content").innerHTML = `
    ${pageHeader("LIVE PERFORMANCE", "공연 및 투어", "무대에서 팬들을 만나고 밴드의 이름을 알려보세요.")}
    <div class="grid three">
      ${[
        {name:"소규모 라이브 하우스", cost:500000, capacity:100, price:15000, level:1},
        {name:"중형 공연장", cost:3000000, capacity:1000, price:30000, level:15},
        {name:"대형 음악 페스티벌", cost:15000000, capacity:10000, price:50000, level:40}
      ].map((v,i)=>`
        <div class="panel">
          <div class="eyebrow">VENUE 0${i+1}</div>
          <h2>${v.name}</h2>
          <p class="muted">수용 인원 ${v.capacity.toLocaleString()}명</p>
          <p>개최 비용 ${formatMoney(v.cost)}</p>
          <p>티켓 가격 ${formatMoney(v.price)}</p>
          <p class="muted">필요 인지도 ${v.level}</p>
          <button class="button" ${state.fame < v.level || state.money < v.cost ? "disabled" : ""} onclick="hostConcert(${i})">공연 개최</button>
        </div>
      `).join("")}
    </div>
    <section class="panel">
      <h2>공연 기록</h2>
      <p>누적 공연 횟수: ${state.totalShows}회</p>
      <p class="muted">공연 규모가 커질수록 더 많은 팬을 만날 수 있습니다.</p>
    </section>
  `;
}

function hostConcert(index) {
  const venues = [
    {name:"소규모 라이브 하우스", cost:500000, capacity:100, price:15000, level:1},
    {name:"중형 공연장", cost:3000000, capacity:1000, price:30000, level:15},
    {name:"대형 음악 페스티벌", cost:15000000, capacity:10000, price:50000, level:40}
  ];

  const v = venues[index];
  if (!v || state.money < v.cost || state.fame < v.level) {
    return notify("공연 조건이 충족되지 않았습니다.");
  }

  const attendance = Math.min(v.capacity,
    Math.floor(state.fans * (0.25 + Math.random() * 0.25) + state.fame * 8)
  );

  const revenue = attendance * v.price;
  const profit = revenue - v.cost;
  const newFans = Math.floor(attendance * (0.15 + Math.random() * 0.2));

  state.money += profit;
  state.fans += newFans;
  state.fame = Math.min(100, state.fame + 0.5 + index * 1.5);
  state.reputation = Math.min(100, state.reputation + 1 + index);
  state.totalShows++;
  state.history.push(v.name + " 공연 개최 / 관객 " + attendance + "명");

  saveSilently();
  updateTop();

  showModal(`
    <div class="eyebrow">LIVE PERFORMANCE REPORT</div>
    <h2>${v.name}</h2>
    <div class="stat-value accent">${attendance.toLocaleString()}명</div>
    <p class="muted">공연 관객 수</p>
    <div class="panel">
      <p>티켓 매출: ${formatMoney(revenue)}</p>
      <p>공연 비용: ${formatMoney(v.cost)}</p>
      <p class="${profit >= 0 ? "accent" : "red"}">순손익: ${formatMoney(profit)}</p>
      <p>신규 팬: +${compact(newFans)}</p>
    </div>
    <p>공연을 성공적으로 마쳤습니다.</p>
    <button class="button" onclick="closeModal();showTab('concert')">확인</button>
  `);
}

function renderMarket() {
  const genres = GENRES.map(g => ({
    name:g,
    interest: Math.floor(30 + Math.random() * 70)
  })).sort((a,b)=>b.interest-a.interest);

  document.getElementById("game-content").innerHTML = `
    ${pageHeader("GLOBAL MUSIC INDUSTRY", "음악 시장", "다양한 장르와 음악 산업의 흐름을 살펴보세요.")}

    <section class="panel">
      <h2>현재 음악 시장</h2>
      <p class="muted">시장 관심도는 참고용 시뮬레이션 수치입니다.</p>
      ${genres.slice(0,10).map(g=>`
        <div style="margin:17px 0">
          <div style="display:flex;justify-content:space-between">
            <strong>${g.name}</strong>
            <span class="muted">${g.interest}/100</span>
          </div>
          <div class="bar"><span style="width:${g.interest}%"></span></div>
        </div>
      `).join("")}
    </section>

    <section class="panel">
      <h2>음악적 방향 변경</h2>
      <p class="muted">음악 장르에는 제한이 없습니다. 새로운 장르에 도전할 수 있습니다.</p>
      <div class="field">
        <label>대표 장르</label>
        <select id="market-genre">
          ${GENRES.map(g=>`<option ${g===state.genre?"selected":""}>${g}</option>`).join("")}
        </select>
      </div>
      <button class="button" onclick="changeGenre()">음악 방향 변경</button>
    </section>
  `;
}

function changeGenre() {
  state.genre = document.getElementById("market-genre").value;
  state.history.push("음악적 방향 변경: " + state.genre);
  saveSilently();
  notify("새로운 음악 방향이 설정되었습니다.");
  renderMarket();
}

function advanceDay() {
  const wages = state.members.reduce((sum,m)=>sum + (m.wage || 0),0);
  const expenses = 50000 + wages;

  state.money -= expenses;
  state.day++;

  const passiveRevenue = Math.floor(state.totalStreams * 0.00005);
  state.money += passiveRevenue;

  if (state.money < 0) {
    state.money = 0;
  }

  state.history.push(
    "DAY " + state.day + " / 운영비 " + formatMoney(expenses) +
    " / 스트리밍 수익 " + formatMoney(passiveRevenue)
  );

  saveSilently();
  updateTop();
  showTab(currentTab);
  notify("하루가 지났습니다. 운영비가 정산되었습니다.");
}

function resetGame() {
  showModal(`
    <div class="eyebrow">NEW CAREER</div>
    <h2>새로운 밴드를 시작할까요?</h2>
    <p class="muted">기존 저장 데이터가 삭제됩니다.</p>
    <div class="modal-actions">
      <button class="button danger" onclick="localStorage.removeItem(KEY);location.reload()">새 게임</button>
      <button class="button secondary" onclick="closeModal()">취소</button>
    </div>
  `);
}

function init() {
  state = loadGame();

  if (!state) {
    startGame();
  } else {
    showTab("dashboard");
  }

  updateTop();
}

window.addEventListener("beforeunload", saveSilently);

init();
