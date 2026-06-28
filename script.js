const levels = [
  { cardBg: "assets/order_card1.png", guest: "Parnassius apollo", targets: [{ id: "plant_borracina", src: "assets/plant_borracina.png", name: "Borracina bianca", hint: "Foglie carnose verde pallido." }, { id: "plant_cardo", src: "assets/plant_cardo.png", name: "Cardo viola", hint: "Fiore tubolare viola con spine." }, { id: "env_roccia", src: "assets/env_roccia.png", name: "Roccia calcarea", hint: "Roccia grigia porosa." }] },
  { cardBg: "assets/order_card2.png", guest: "Rosalia alpina", targets: [{ id: "plant_fungo", src: "assets/plant_fungo.png", name: "Fungo a mensola", hint: "Struttura a strati sul legno." }, { id: "plant_carota", src: "assets/plant_carota.png", name: "Carota selvatica", hint: "Infiorescenza bianca a ombrello." }, { id: "env_legno", src: "assets/env_legno.png", name: "Legno di faggio", hint: "Tronco in decomposizione." }] },
  { cardBg: "assets/order_card3.png", guest: "Phengaris arion", targets: [{ id: "plant_timo", src: "assets/plant_timo.png", name: "Timo selvatico", hint: "Piccoli fiori rosa-violacei." }, { id: "plant_origano", src: "assets/plant_origano.png", name: "Origano selvatico", hint: "Fiori a grappolo su steli eretti." }, { id: "env_zolla", src: "assets/env_zolla.png", name: "Zolla con formiche", hint: "Terra scura con formiche rosse." }] },
  { cardBg: "assets/order_card4.png", guest: "Bombus distinguendus", targets: [{ id: "plant_trifoglio", src: "assets/plant_trifoglio.png", name: "Trifoglio rosso", hint: "Fiore sferico rosso su tre foglie." }, { id: "plant_ginestrino", src: "assets/plant_ginestrino.png", name: "Ginestrino", hint: "Fiori gialli a forma di pantofola." }, { id: "env_erba", src: "assets/env_erba.png", name: "Nido in erba", hint: "Intreccio di erba secca." }] }
];

const distractors = Array.from({ length: 16 }, (_, i) => ({ id: `sc${i + 1}`, src: `assets/sc${i + 1}.png` }));

const dom = {
  home: document.getElementById("home-screen"),
  game: document.getElementById("game-screen"),
  startBtn: document.getElementById("start-btn"),
  meadow: document.getElementById("meadow"),
  orderContainer: document.querySelector(".order-container"),
  orderCard: document.getElementById("order-card"),
  orderNumber: document.getElementById("order-number"),
  guestName: document.getElementById("guest-name"),
  orderList: document.getElementById("order-list"),
  bentoWrapper: document.getElementById("bento-wrapper"),
  bentoSlot: document.getElementById("bento-slot"),
  bentoStamp: document.getElementById("bento-stamp"), 
  hintBanner: document.getElementById("hint-banner"),
  statusTerminal: document.getElementById("status-terminal")
};

let state = { levelIndex: 0, packedIds: new Set(), isCinematic: false };

dom.startBtn.addEventListener("click", () => {
  dom.home.classList.remove("active");
  dom.game.classList.add("active");
  loadLevel(0);
});

function loadLevel(idx) {
  state.levelIndex = idx;
  state.packedIds.clear();
  state.isCinematic = false;
  
  dom.game.classList.remove("cinematic");
  dom.bentoWrapper.classList.remove("on-top", "reveal", "centered", "flyout", "error");
  dom.bentoWrapper.className = "bento-wrapper";
  document.getElementById("bento-lid").classList.remove("drop");
  dom.bentoStamp.classList.remove("stamped"); 
  dom.bentoStamp.textContent = "";
  dom.statusTerminal.textContent = "";
  dom.bentoSlot.innerHTML = ""; 
  
  renderCards(levels[idx]);
  spawnMeadow(levels[idx]);
}

function renderCards(level) {
  dom.orderContainer.querySelectorAll(".bg-card-1, .bg-card-2").forEach(e => e.remove());
  
  const otherLevels = levels.filter(l => l !== level);
  if(otherLevels[0]) {
    const bg1 = document.createElement("div"); bg1.className = "bg-card-1"; bg1.style.backgroundImage = `url(${otherLevels[0].cardBg})`;
    dom.orderContainer.insertBefore(bg1, dom.orderCard);
  }
  if(otherLevels[1]) {
    const bg2 = document.createElement("div"); bg2.className = "bg-card-2"; bg2.style.backgroundImage = `url(${otherLevels[1].cardBg})`;
    dom.orderContainer.insertBefore(bg2, dom.orderCard);
  }

  dom.orderCard.style.backgroundImage = `url(${level.cardBg})`;
  const displayNum = (state.levelIndex + 1).toString().padStart(3, '0');
  dom.orderNumber.textContent = `Ospite N. ${displayNum}`;
  
  dom.guestName.textContent = level.guest;
  if (level.guest.length > 18) {
    dom.guestName.style.fontSize = "17px"; 
  } else {
    dom.guestName.style.fontSize = "24px"; 
  }
  
  dom.bentoStamp.textContent = level.guest;
  dom.bentoStamp.style.setProperty("--stamp-rot", `${Math.random() * 16 - 8}deg`);

  dom.orderList.innerHTML = "";
  level.targets.forEach(item => {
    const li = document.createElement("li");
    li.dataset.id = item.id;
    li.innerHTML = `<span class="check-dot"></span><span>${item.name}</span>`;
    li.addEventListener("mouseenter", () => { dom.hintBanner.textContent = item.hint; dom.hintBanner.classList.add("show"); });
    li.addEventListener("mouseleave", () => dom.hintBanner.classList.remove("show"));
    dom.orderList.appendChild(li);
  });
}

function spawnMeadow(level) {
  dom.meadow.innerHTML = "";
  const cols = 10; const rows = 8; 
  const pool = [];
  
  level.targets.forEach(t => { 
    pool.push({ ...t, isTarget: true }); 
    pool.push({ ...t, isTarget: true }); 
    pool.push({ ...t, isTarget: true }); 
  });
  
  const allDistractors = [...distractors];
  levels.forEach(l => { if(l !== level) l.targets.forEach(t => allDistractors.push(t)); });
  
  while(pool.length < cols * rows) {
    pool.push({ ...allDistractors[Math.floor(Math.random() * allDistractors.length)], isTarget: false });
  }
  pool.sort(() => Math.random() - 0.5);

  pool.forEach((item, idx) => {
    const col = idx % cols; const row = Math.floor(idx / cols);
    const baseX = (col * (95 / cols)); 
    const baseY = (row * (95 / rows));
    
    const img = document.createElement("img");
    img.className = "forage-item";
    img.src = item.src;
    img.dataset.id = item.id;
    img.dataset.isTarget = item.isTarget;
    img.draggable = false;
    
    const randomRot = Math.random() * 40 - 20;
    const size = Math.random() * 5 + 13;
    const z = item.isTarget ? Math.floor(Math.random() * 10) + 70 : Math.floor(Math.random() * 50) + 10;
    
    img.style.setProperty("--rot", `${randomRot}deg`);
    img.style.setProperty("--size", `${size}vw`);
    img.style.setProperty("--z", z);
    img.style.setProperty("--pos-x", `${baseX + (Math.random() * 6 - 3)}%`);
    img.style.setProperty("--pos-y", `${baseY + (Math.random() * 6 - 3)}%`);
    
    makeDraggable(img);
    dom.meadow.appendChild(img);
    
    setTimeout(() => { img.classList.add("spawned"); }, 10 + Math.random() * 150);
  });
}

function makeDraggable(node) {
  let isDragging = false;
  let offsetX = 0; let offsetY = 0;

  const moveHandler = (e) => {
    if(!isDragging) return;
    node.style.left = `${e.clientX - offsetX}px`;
    node.style.top = `${e.clientY - offsetY}px`;
  };

  const stopDrag = (e) => {
    if(!isDragging) return;
    isDragging = false;
    node.classList.remove("dragging");
    document.removeEventListener("pointermove", moveHandler);
    document.removeEventListener("pointerup", stopDrag);
    checkDrop(node, e.clientX, e.clientY);
  };

  node.addEventListener("pointerdown", (e) => {
    if(state.isCinematic || node.classList.contains("packed")) return;
    e.preventDefault(); 
    isDragging = true;
    const rect = node.getBoundingClientRect();
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;
    node.classList.add("dragging");
    dom.game.appendChild(node);
    node.style.position = "fixed";
    node.style.left = `${rect.left}px`;
    node.style.top = `${rect.top}px`;
    document.addEventListener("pointermove", moveHandler);
    document.addEventListener("pointerup", stopDrag);
  });
}

function checkDrop(node, mouseX, mouseY) {
  const boxRect = dom.bentoWrapper.getBoundingClientRect();
  const isInside = mouseX > boxRect.left && mouseX < boxRect.right && mouseY > boxRect.top && mouseY < boxRect.bottom;

  if(!isInside) { 
    dom.meadow.appendChild(node);
    node.style.position = "absolute";
    node.style.left = node.style.getPropertyValue("--pos-x");
    node.style.top = node.style.getPropertyValue("--pos-y");
    return; 
  } 

  if(node.dataset.isTarget === "true" && !state.packedIds.has(node.dataset.id)) {
    state.packedIds.add(node.dataset.id);
    node.classList.add("packed");
    dom.bentoSlot.appendChild(node);
    node.style.position = "absolute";
    node.style.left = `${Math.random() * 50 + 25}%`;
    node.style.top = `${Math.random() * 20 + 25}%`;
    node.style.transform = `translate(-50%, -50%) scale(0.95) rotate(${Math.random() * 30 - 15}deg)`;
    node.style.zIndex = 2; 
    const li = dom.orderList.querySelector(`li[data-id="${node.dataset.id}"]`);
    if(li) { li.classList.add("done"); li.querySelector(".check-dot").textContent = "✓"; }
    if(state.packedIds.size === 3) executeCinematic();
  } else {
    dom.meadow.appendChild(node);
    node.style.position = "absolute";
    node.style.left = node.style.getPropertyValue("--pos-x");
    node.style.top = node.style.getPropertyValue("--pos-y");
    dom.bentoWrapper.classList.remove("error");
    void dom.bentoWrapper.offsetWidth;
    dom.bentoWrapper.classList.add("error");
  }
}

// 专门用于填充打印数据：更换标本插图，并压缩菜单排版，生成真实二维码
function fillReceiptData(level) {
  const now = new Date();
  document.getElementById("print-date").textContent = now.toLocaleDateString('it-IT');
  document.getElementById("print-time").textContent = now.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
  document.getElementById("print-id").textContent = `#${(state.levelIndex + 1).toString().padStart(3, '0')}`;
  
  const guestNameElem = document.getElementById("print-guest-name");
  guestNameElem.textContent = level.guest;
  if (level.guest.length > 18) {
    guestNameElem.style.fontSize = "13px";
  } else {
    guestNameElem.style.fontSize = "16px";
  }

  // 【核心修改】：根据当前关卡，更换为简约的标本贴图
  const illusUrl = `assets/ticket_illus${state.levelIndex + 1}.svg`;
  document.getElementById("print-specimen-illus").src = illusUrl;
  
  // 【核心修改】：把原本占用大量空间的打勾菜单，压缩成一段文字排在配图下方
  const listElem = document.getElementById("print-ingredient-list");
  const ingredientNames = level.targets.map(t => t.name).join(' / ');
  listElem.textContent = `[ ${ingredientNames} ]`;

  // 【核心修改】：调用 API 动态生成真实二维码！扫码直接进入意大利语维基百科。
  const wikiUrl = `https://it.wikipedia.org/wiki/${encodeURIComponent(level.guest)}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(wikiUrl)}`;
  document.getElementById("print-qrcode").src = qrUrl;
}

function executeCinematic() {
  state.isCinematic = true;
  const currentLevel = levels[state.levelIndex];
  
  fillReceiptData(currentLevel);

  dom.bentoWrapper.classList.add("on-top"); 
  dom.game.classList.add("cinematic"); 
  
  setTimeout(() => { dom.bentoWrapper.classList.add("reveal"); }, 800);
  setTimeout(() => { dom.bentoWrapper.classList.add("centered"); }, 2400);
  setTimeout(() => { document.getElementById("bento-lid").classList.add("drop"); }, 4200);
  
  setTimeout(() => { dom.bentoStamp.classList.add("stamped"); }, 4700);

  setTimeout(() => { 
    dom.bentoWrapper.classList.add("flyout"); 
    typeText("> STAMPA TICKET IN CORSO..."); 
  }, 6000);
  
  // 打印机触发
  setTimeout(() => {
    window.print(); 
  }, 8500);
  
  setTimeout(() => {
    if(state.levelIndex < levels.length - 1) { 
      loadLevel(state.levelIndex + 1); 
    } else { 
      dom.statusTerminal.textContent = "> SERVIZIO COMPLETATO."; 
    }
  }, 9500);
}

function typeText(text) {
  dom.statusTerminal.textContent = "";
  let i = 0;
  const t = setInterval(() => {
    dom.statusTerminal.textContent += text[i]; i++;
    if(i >= text.length) clearInterval(t);
  }, 50);
}