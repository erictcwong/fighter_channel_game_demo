/* Fighter Channel 格鬥 Demo
   已確認：五隻拳同位置、11 種防守、對照表。
   暫定（畫面有標明）：傷害、MP 消耗、MP 回復、骰和回復量。
   overhand 防守未定，按鈕停用。
*/
(function () {
  const PUNCHES = {
    jab: ["頭中間", "身體中間"],
    cross: ["頭中間", "身體中間"],
    hook: ["頭左", "頭右", "身體左", "身體右"],
    uppercut: ["身體中間", "身體左", "身體右", "頭中間"],
    overhand: [],
  };

  const DEFENSES = [
    "slip",
    "weave left",
    "weave right",
    "step out & in",
    "parry",
    "block left",
    "block right",
    "high guard",
    "duck",
    "body block left",
    "body block right",
  ];

  const CORRECT = {
    "jab|頭中間": ["slip", "parry", "high guard"],
    "cross|頭中間": ["slip", "parry", "high guard"],
    "hook|頭左": ["weave left", "block left"],
    "hook|頭右": ["weave right", "block right"],
    "jab|身體中間": ["duck"],
    "cross|身體中間": ["duck"],
    "uppercut|身體左": ["body block left"],
    "uppercut|身體右": ["body block right"],
    "uppercut|身體中間": ["duck"],
    "uppercut|頭中間": ["step out & in"],
    "hook|身體左": ["body block left"],
    "hook|身體右": ["body block right"],
  };

  // Demo 暫定數字，非正式設計
  // 測試設定：預設值。測試面板可以改，亦可以還原。
  const DEFAULTS = {
    hitHp: 10,      // 攻擊成功扣 HP（暫時）
    atkMp: 20,      // 每次攻擊扣 MP
    defMp: 3,       // 每次防守扣 MP
    restMp: 10,     // 回合之間休息回復 MP
    tieRegen: 8,    // 擲骰相同回復 HP 同 MP（Demo 暫定）
    defendTime: 5,  // 防守反應時限（秒）
    roundTime: 180, // 每回合時間（秒）
    rounds: 3,      // 回合數
  };
  const LIMITS = {
    hitHp: [0, 100], atkMp: [0, 100], defMp: [0, 100], restMp: [0, 100], tieRegen: [0, 100],
    defendTime: [1, 60], roundTime: [5, 3600], rounds: [1, 20],
  };
  const STORE_KEY = "fighterChannelDemoSettings";
  const settings = Object.assign({}, DEFAULTS);

  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
      if (saved) Object.keys(DEFAULTS).forEach((k) => {
        if (Number.isFinite(saved[k])) settings[k] = saved[k];
      });
    } catch (e) { /* 讀唔到就用預設 */ }
  }

  function saveSettings() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(settings)); } catch (e) { /* 存唔到都照用 */ }
  }

  const state = {
    round: 1,
    time: DEFAULTS.roundTime,
    player: { hp: 100, mp: 100 },
    enemy: { hp: 100, mp: 100 },
    phase: "idle",
    attacker: null,
    punch: null,
    zone: null,
    defendLeft: 5,
    dieP: null,
    dieE: null,
    timerId: null,
    defendId: null,
  };

  const $ = (id) => document.getElementById(id);
  const log = (text) => { $("log").textContent = text; };
  const actions = () => $("actions");

  function clamp(n) { return Math.max(0, Math.min(100, n)); }

  function draw() {
    $("p-hp").style.width = state.player.hp + "%";
    $("p-mp").style.width = state.player.mp + "%";
    $("e-hp").style.width = state.enemy.hp + "%";
    $("e-mp").style.width = state.enemy.mp + "%";
    $("p-hp-n").textContent = state.player.hp;
    $("p-mp-n").textContent = state.player.mp;
    $("e-hp-n").textContent = state.enemy.hp;
    $("e-mp-n").textContent = state.enemy.mp;
    $("round").textContent = state.round;
    $("round-total").textContent = settings.rounds;
    const m = Math.floor(state.time / 60);
    const s = String(state.time % 60).padStart(2, "0");
    $("timer").textContent = m + ":" + s;
  }

  function clearActions() {
    actions().innerHTML = "";
    actions().classList.remove("defense");
  }

  function btn(label, onClick, disabled) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.disabled = !!disabled;
    b.addEventListener("click", onClick);
    actions().appendChild(b);
    return b;
  }

  function spendTime(sec) {
    state.time = Math.max(0, state.time - sec);
    draw();
  }

  function startClock() {
    if (state.timerId) return;
    state.timerId = setInterval(() => {
      if (state.phase === "over" || state.phase === "idle") return;
      // 回合鐘同時行緊；攻防亦會另外扣秒
    }, 1000);
  }

  function rollDie() { return 1 + Math.floor(Math.random() * 6); }

  function side(who) { return who === "player" ? state.player : state.enemy; }
  function other(who) { return who === "player" ? "enemy" : "player"; }
  function nameOf(who) { return who === "player" ? "你" : "對手"; }

  function beginExchange() {
    if (state.player.hp <= 0 || state.enemy.hp <= 0 || state.round > settings.rounds) {
      endMatch();
      return;
    }
    if (state.time <= 0) {
      endRound();
      return;
    }
    state.phase = "roll";
    state.punch = null;
    state.zone = null;
    clearActions();
    btn("擲骰", roll, false);
    log("撳「擲骰」。點數大嘅一方攻擊。");
  }

  function showDice(a, b, attacker) {
    state.dieP = a;
    state.dieE = b;
    $("dice").hidden = false;
    $("die-p").textContent = a;
    $("die-e").textContent = b;
    $("role-p").textContent = attacker === "player" ? "攻擊" : attacker === "enemy" ? "防守" : "";
    $("role-e").textContent = attacker === "enemy" ? "攻擊" : attacker === "player" ? "防守" : "";
  }

  function hideResultCard() {
    $("result-card").hidden = true;
  }

  function showResultCard(ok) {
    const attacker = state.attacker;
    const defender = other(attacker);
    const card = $("result-card");
    card.hidden = false;
    // 以玩家角度上色：玩家成功（攻擊擊中或防守守中）綠色，玩家失敗紅色
    const playerGood = attacker === "player" ? !ok : ok;
    card.classList.toggle("good", playerGood);
    card.classList.toggle("bad", !playerGood);
    if (ok) {
      $("result-main").textContent = "防守成功";
      $("result-sub").textContent = nameOf(defender) + "守中，" + nameOf(attacker) + "攻擊失敗";
    } else {
      $("result-main").textContent = "攻擊成功";
      $("result-sub").textContent = nameOf(attacker) + "擊中，" + nameOf(defender) + "防守失敗";
    }
  }

  function hideAttackCard() {
    $("attack-card").hidden = true;
    $("card-count").textContent = "";
  }

  function showAttackCard(attacker, punch, zone) {
    $("attack-card").hidden = false;
    $("card-who").textContent = nameOf(attacker) + "攻擊";
    $("card-punch").textContent = punch;
    $("card-zone").textContent = "打" + zone;
    $("card-count").textContent = "";
  }

  // Demo：每次防守顯示 6 個選項，包晒嗰個攻擊嘅正確防守，其餘由錯嘅防守隨機補。
  function sixDefenses(punch, zone) {
    const correct = (CORRECT[punch + "|" + zone] || []).slice();
    const wrong = DEFENSES.filter((d) => correct.indexOf(d) === -1);
    for (let i = wrong.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [wrong[i], wrong[j]] = [wrong[j], wrong[i]];
    }
    const picks = correct.concat(wrong.slice(0, Math.max(0, 6 - correct.length)));
    for (let i = picks.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [picks[i], picks[j]] = [picks[j], picks[i]];
    }
    return picks;
  }

  function roll() {
    spendTime(1);
    hideAttackCard();
    hideResultCard();
    const a = rollDie();
    const b = rollDie();
    if (a === b) {
      showDice(a, b, null);
      state.player.hp = clamp(state.player.hp + settings.tieRegen);
      state.enemy.hp = clamp(state.enemy.hp + settings.tieRegen);
      state.player.mp = clamp(state.player.mp + settings.tieRegen);
      state.enemy.mp = clamp(state.enemy.mp + settings.tieRegen);
      draw();
      log("你擲 " + a + "，對手擲 " + b + "。點數相同，雙方回復少少 HP 同 MP（Demo 暫定）。");
      clearActions();
      btn("下一波", beginExchange);
      return;
    }
    state.attacker = a > b ? "player" : "enemy";
    showDice(a, b, state.attacker);
    log("你擲 " + a + "，對手擲 " + b + "。" + nameOf(state.attacker) + "攻擊。");
    if (!canAffordAttack(state.attacker)) {
      stopForMp(state.attacker);
      return;
    }
    if (state.attacker === "player") choosePunch();
    else enemyAttack();
  }

  function attackCost() { return settings.atkMp; }

  function canAffordAttack(who) {
    return side(who).mp >= attackCost();
  }

  function stopForMp(who) {
    state.phase = "result";
    clearActions();
    hideAttackCard();
    log(nameOf(who) + " 剩餘 MP " + side(who).mp + "，唔夠出下一拳（需要 " + attackCost() + "），攻擊強制停止。");
    if (state.player.hp <= 0 || state.enemy.hp <= 0) btn("睇結果", endMatch);
    else if (state.time <= 0) btn("回合結束", endRound);
    else btn("下一波", beginExchange);
  }

  function choosePunch() {
    state.phase = "punch";
    clearActions();
    Object.keys(PUNCHES).forEach((punch) => {
      const locked = punch === "overhand";
      btn(locked ? "overhand（防守未定）" : punch, () => chooseZone(punch), locked);
    });
    log("你係攻擊方。揀一隻拳。");
  }

  function chooseZone(punch) {
    state.punch = punch;
    state.phase = "zone";
    clearActions();
    PUNCHES[punch].forEach((zone) => btn(zone, () => resolveAttack("player", punch, zone)));
    log("揀 " + punch + " 嘅位置。");
  }

  function enemyAttack() {
    const pool = ["jab", "cross", "hook", "uppercut"];
    const punch = pool[Math.floor(Math.random() * pool.length)];
    const zones = PUNCHES[punch];
    const zone = zones[Math.floor(Math.random() * zones.length)];
    resolveAttack("enemy", punch, zone);
  }

  function resolveAttack(attacker, punch, zone) {
    if (!canAffordAttack(attacker)) {
      stopForMp(attacker);
      return;
    }
    state.attacker = attacker;
    state.punch = punch;
    state.zone = zone;
    spendTime(2);
    const atk = side(attacker);
    atk.mp = clamp(atk.mp - settings.atkMp);
    draw();
    const defender = other(attacker);
    showAttackCard(attacker, punch, zone);
    log(nameOf(attacker) + "出 " + punch + "，打" + zone + "。攻擊已公開。");
    if (defender === "player") playerDefend();
    else enemyDefend();
  }

  function playerDefend() {
    state.phase = "defend";
    state.defendLeft = settings.defendTime;
    clearActions();
    actions().classList.add("defense");
    sixDefenses(state.punch, state.zone).forEach((d) => btn(d, () => settle(d)));
    $("card-count").textContent = "揀防守 " + state.defendLeft + " 秒";
    log(nameOf(state.attacker) + "出 " + state.punch + "，打" + state.zone + "。限時揀防守，上限 5 秒。");
    tickDefend();
  }

  function tickDefend() {
    clearTimeout(state.defendId);
    if (state.phase !== "defend") return;
    if (state.defendLeft <= 0) {
      settle(null);
      return;
    }
    state.defendId = setTimeout(() => {
      state.defendLeft -= 1;
      spendTime(1);
      if (state.phase === "defend") $("card-count").textContent = "揀防守 " + state.defendLeft + " 秒";
      tickDefend();
    }, 1000);
  }

  function enemyDefend() {
    const pick = DEFENSES[Math.floor(Math.random() * DEFENSES.length)];
    side("enemy").mp = clamp(side("enemy").mp - settings.defMp);
    settle(pick, true);
  }

  function settle(defense, enemyIsDefender) {
    clearTimeout(state.defendId);
    state.phase = "result";
    $("card-count").textContent = "";
    if (!enemyIsDefender) {
      state.player.mp = clamp(state.player.mp - settings.defMp);
    }
    const key = state.punch + "|" + state.zone;
    const ok = defense && (CORRECT[key] || []).indexOf(defense) !== -1;
    const defender = other(state.attacker);
    const shown = defense || "逾時";
    showResultCard(ok);
    if (ok) {
      log(nameOf(defender) + "用 " + shown + " 守中。" + state.punch + " 打" + state.zone + " 被避開。");
    } else {
      const dmg = settings.hitHp;
      side(defender).hp = clamp(side(defender).hp - dmg);
      const el = defender === "player" ? $("you-body") : $("foe-body");
      el.classList.add("hit");
      setTimeout(() => el.classList.remove("hit"), 250);
      log(nameOf(defender) + "用 " + shown + "，守唔中。" + nameOf(state.attacker) + "擊中，扣 " + dmg + " HP（Demo 暫定）。");
    }
    const attackerMpLeft = side(state.attacker).mp;
    draw();
    clearActions();
    if (state.player.hp <= 0 || state.enemy.hp <= 0) {
      btn("睇結果", endMatch);
      return;
    }
    if (state.time <= 0) {
      btn("回合結束", endRound);
      return;
    }
    // 擊中：攻擊方可以再攻，唔使再擲骰，直到 MP 用完或者防守方守中。
    if (!ok && attackerMpLeft >= attackCost()) {
      log($("log").textContent + " " + nameOf(state.attacker) + "可以繼續攻擊。");
      btn("繼續攻擊", continueAttack);
      return;
    }
    if (!ok && attackerMpLeft < attackCost()) {
      log($("log").textContent + " " + nameOf(state.attacker) + " 剩餘 MP " + attackerMpLeft + "，唔夠出下一拳，攻擊強制停止。");
    }
    btn("下一波", beginExchange);
  }

  function continueAttack() {
    if (!canAffordAttack(state.attacker)) {
      stopForMp(state.attacker);
      return;
    }
    hideAttackCard();
    hideResultCard();
    showDice(state.dieP, state.dieE, state.attacker);
    if (state.attacker === "player") choosePunch();
    else enemyAttack();
  }

  function endRound() {
    if (state.round >= settings.rounds) {
      endMatch();
      return;
    }
    state.round += 1;
    state.time = settings.roundTime;
    state.player.mp = clamp(state.player.mp + settings.restMp);
    state.enemy.mp = clamp(state.enemy.mp + settings.restMp);
    draw();
    clearActions();
    log("回合完。休息回復 " + settings.restMp + " MP，被打中都照回。進入第 " + state.round + " 回合。");
    btn("開始呢一回合", beginExchange);
  }

  function endMatch() {
    state.phase = "over";
    clearTimeout(state.defendId);
    clearActions();
    let text = "比賽完。";
    if (state.player.hp > state.enemy.hp) text += "你 HP 較高。";
    else if (state.enemy.hp > state.player.hp) text += "對手 HP 較高。";
    else text += "雙方 HP 相同。";
    text += "（Demo 未做 knockdown 完賽規則。）";
    log(text);
    $("start").style.display = "inline-block";
    $("start").textContent = "再嚟一場";
  }

  function fillSettingsForm() {
    Object.keys(DEFAULTS).forEach((k) => { $("set-" + k).value = settings[k]; });
  }

  function updateNote() {
    $("note").textContent = "每次攻擊扣 " + settings.atkMp + " MP；每次防守扣 " + settings.defMp +
      " MP；回合之間休息回復 " + settings.restMp + " MP，被打中都照回；攻擊成功扣 " + settings.hitHp +
      " HP（Demo 暫定）。overhand 防守未定，暫時唔可以出。";
  }

  // 套用之後即刻生效，唔重新開始比賽。
  function applyLive(roundTimeChanged) {
    if (roundTimeChanged && state.phase !== "over") state.time = settings.roundTime;
    if (state.phase === "defend") {
      state.defendLeft = settings.defendTime;
      $("card-count").textContent = "揀防守 " + state.defendLeft + " 秒";
    }
    draw();
    if (state.phase !== "idle" && state.phase !== "over" && state.round > settings.rounds) endMatch();
  }

  function restartMatch() {
    clearTimeout(state.defendId);
    state.round = 1;
    state.time = settings.roundTime;
    state.player = { hp: 100, mp: 100 };
    state.enemy = { hp: 100, mp: 100 };
    state.phase = "idle";
    state.attacker = null;
    $("dice").hidden = true;
    hideAttackCard();
    hideResultCard();
    clearActions();
    $("start").style.display = "inline-block";
    $("start").textContent = "開始";
    log("撳「開始」擲骰。");
    draw();
  }

  $("apply-settings").addEventListener("click", () => {
    const next = {};
    for (const k of Object.keys(DEFAULTS)) {
      const v = Number($("set-" + k).value);
      const [lo, hi] = LIMITS[k];
      if (!Number.isFinite(v) || v < lo || v > hi) {
        $("settings-msg").style.color = "#ff8080";
        $("settings-msg").textContent = "有數值唔啱，要喺 " + lo + " 至 " + hi + " 之間，冇套用。";
        return;
      }
      next[k] = Math.round(v);
    }
    const roundTimeChanged = next.roundTime !== settings.roundTime;
    Object.assign(settings, next);
    saveSettings();
    fillSettingsForm();
    updateNote();
    applyLive(roundTimeChanged);
    $("settings-msg").style.color = "#9be7b4";
    $("settings-msg").textContent = "已套用。";
  });

  $("reset-settings").addEventListener("click", () => {
    const roundTimeChanged = settings.roundTime !== DEFAULTS.roundTime;
    Object.assign(settings, DEFAULTS);
    saveSettings();
    fillSettingsForm();
    updateNote();
    applyLive(roundTimeChanged);
    $("settings-msg").style.color = "#9be7b4";
    $("settings-msg").textContent = "已還原預設值並套用。";
  });

  $("start").addEventListener("click", () => {
    state.round = 1;
    state.time = settings.roundTime;
    state.player = { hp: 100, mp: 100 };
    state.enemy = { hp: 100, mp: 100 };
    state.phase = "ready";
    $("dice").hidden = true;
    hideAttackCard();
    hideResultCard();
    $("start").style.display = "none";
    draw();
    beginExchange();
  });

  loadSettings();
  fillSettingsForm();
  updateNote();
  state.time = settings.roundTime;
  draw();
})();
