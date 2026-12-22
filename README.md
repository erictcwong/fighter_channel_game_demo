# Fighter Channel Demo

Browser fighting demo for testing attack, defense, HP, MP, rounds, and dice rolls.

瀏覽器格鬥 Demo，用來測試攻擊、防守、HP、MP、回合同擲骰。

---

## English

### What this is

This is a playable HTML/CSS/JavaScript demo of **Fighter Channel**. You fight a computer opponent for a set number of rounds. Each exchange starts with a dice roll. The higher roll attacks. The other side must choose a matching defense in time.

The in-game interface is written in Cantonese. Combat values such as damage and MP costs are **provisional demo numbers**. Open the test settings panel on the page to change them.

### How to run

No install or build step is required.

1. Open `index.html` in a modern browser.
2. Click **開始** (Start) to begin the match.
3. Click **擲骰** (Roll dice) for each exchange.

You can also serve the folder with any static file server, for example:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000`.

### How a match works

1. Both fighters start with **100 HP** and **100 MP**.
2. Click **Start**, then **Roll dice**.
3. Each side rolls a six-sided die.
   - Higher roll attacks.
   - Equal rolls: both sides recover HP and MP (default **8**), then the next exchange begins.
4. The attacker chooses a punch and a target zone. The computer opponent picks a punch and zone at random.
5. The attack is shown publicly.
6. The defender chooses a defense.
   - You get **6 defense options**, including every correct defense for that punch and zone.
   - You have a time limit (default **5 seconds**). Running out of time counts as a failed defense.
   - The computer opponent currently picks a defense at random from all 11 options.
7. Outcome:
   - Correct defense: no HP loss. The next exchange starts with a new dice roll.
   - Wrong or timed-out defense: the defender loses HP (default **10**). If the attacker still has enough MP, they may keep attacking without rolling again.
8. A fighter who does not have enough MP to attack cannot throw the next punch.
9. When round time reaches 0, the round ends. Both sides recover MP (default **10**), even if they were hit. The next round then starts.
10. After the last round, or if either fighter reaches 0 HP, the match ends. The fighter with more remaining HP is ahead. Knockdown ending rules are not implemented yet.

### Punches and target zones

| Punch | Target zones |
| --- | --- |
| jab | head center, body center |
| cross | head center, body center |
| hook | head left, head right, body left, body right |
| uppercut | body center, body left, body right, head center |
| overhand | Defense mapping is not decided yet. This punch is disabled. |

### Correct defenses

| Attack | Correct defense |
| --- | --- |
| jab / cross to head center | slip, parry, high guard |
| hook to head left | weave left, block left |
| hook to head right | weave right, block right |
| jab / cross to body center | duck |
| uppercut to body left | body block left |
| uppercut to body right | body block right |
| uppercut to body center | duck |
| uppercut to head center | step out & in |
| hook to body left | body block left |
| hook to body right | body block right |

The 11 defense names are: `slip`, `weave left`, `weave right`, `step out & in`, `parry`, `block left`, `block right`, `high guard`, `duck`, `body block left`, `body block right`.

### Default test values

| Setting | Default |
| --- | --- |
| HP lost on a successful hit | 10 |
| MP spent per attack | 20 |
| MP spent per defense | 3 |
| MP recovered between rounds | 10 |
| HP and MP recovered on a dice tie | 8 |
| Defense time limit | 5 seconds |
| Round length | 180 seconds |
| Number of rounds | 3 |

Time in this demo is spent by actions: a dice roll costs 1 second, an attack costs 2 seconds, and the defense countdown spends 1 second per tick.

The test settings panel can change these values during a match. **Apply** takes effect immediately. **Restore defaults** puts the original numbers back. Settings are saved in the browser.

### Project files

| File | Role |
| --- | --- |
| `index.html` | Page structure and fight UI |
| `style.css` | Layout and fight presentation |
| `game.js` | Combat rules, dice, AI, and test settings |

### Demo limits

- Damage, MP costs, and recovery amounts are placeholders for testing.
- `overhand` cannot be used until its defenses are confirmed.
- The computer opponent attacks and defends at random.
- A real-time round clock is not ticking independently; the timer only moves when actions spend time.
- Match end compares remaining HP only. Knockdown finish rules are not in this demo.

---

## 繁體中文

### 這是什麼

這是一個可玩的 HTML / CSS / JavaScript **Fighter Channel** 格鬥 Demo。你會與電腦對手打若干回合。每一波先擲骰，點數較高的一方攻擊，另一方要在時限內選出對應防守。

遊戲介面以廣東話顯示。傷害、MP 消耗等數值目前是 **Demo 暫定數字**，可在頁面下方的測試設定面板修改。

### 如何執行

不需要安裝套件，亦不需要建置。

1. 用現代瀏覽器打開 `index.html`。
2. 撳 **開始** 開波。
3. 每一波撳 **擲骰**。

亦可以用任何靜態檔案伺服器開啟這個資料夾，例如：

```powershell
python -m http.server 8000
```

然後打開 `http://localhost:8000`。

### 比賽流程

1. 雙方開場都是 **100 HP** 同 **100 MP**。
2. 撳 **開始**，再撳 **擲骰**。
3. 雙方各擲一粒六面骰。
   - 點數較高的一方攻擊。
   - 點數相同：雙方回復 HP 同 MP（預設 **8**），然後進入下一波。
4. 攻擊方選擇拳種同打擊位置。電腦對手會隨機揀拳同位置。
5. 攻擊內容會公開顯示。
6. 防守方選擇防守。
   - 你會見到 **6 個防守選項**，當中一定包含該拳、該位置的所有正確防守。
   - 你有時限（預設 **5 秒**）。逾時即防守失敗。
   - 電腦對手目前會從全部 11 種防守中隨機揀一個。
7. 結果：
   - 防守正確：不扣 HP。下一波重新擲骰。
   - 防守錯誤或逾時：防守方扣 HP（預設 **10**）。如果攻擊方仍有足夠 MP，可以不擲骰繼續攻擊。
8. MP 不夠出拳時，該方不能再攻擊。
9. 回合時間用完後，該回合結束。雙方回復 MP（預設 **10**），被打中都會回復。然後進入下一回合。
10. 最後一回合結束，或任何一方 HP 到 0，比賽結束。剩餘 HP 較高的一方領先。本 Demo 尚未實作擊倒完賽規則。

### 拳種同打擊位置

| 拳種 | 可打位置 |
| --- | --- |
| jab | 頭中間、身體中間 |
| cross | 頭中間、身體中間 |
| hook | 頭左、頭右、身體左、身體右 |
| uppercut | 身體中間、身體左、身體右、頭中間 |
| overhand | 防守尚未定案，此拳暫時停用。 |

### 正確防守對照

| 攻擊 | 正確防守 |
| --- | --- |
| jab / cross 打頭中間 | slip、parry、high guard |
| hook 打頭左 | weave left、block left |
| hook 打頭右 | weave right、block right |
| jab / cross 打身體中間 | duck |
| uppercut 打身體左 | body block left |
| uppercut 打身體右 | body block right |
| uppercut 打身體中間 | duck |
| uppercut 打頭中間 | step out & in |
| hook 打身體左 | body block left |
| hook 打身體右 | body block right |

11 種防守名稱是：`slip`、`weave left`、`weave right`、`step out & in`、`parry`、`block left`、`block right`、`high guard`、`duck`、`body block left`、`body block right`。

### 預設測試數值

| 設定 | 預設值 |
| --- | --- |
| 攻擊成功扣 HP | 10 |
| 每次攻擊扣 MP | 20 |
| 每次防守扣 MP | 3 |
| 回合之間休息回復 MP | 10 |
| 擲骰相同回復 HP 同 MP | 8 |
| 防守反應時限 | 5 秒 |
| 每回合時間 | 180 秒 |
| 回合數 | 3 |

本 Demo 的時間由動作消耗：擲骰扣 1 秒，出拳扣 2 秒，防守倒數每跳一次扣 1 秒。

測試設定面板可在比賽中修改這些數值。撳 **套用** 會即時生效。撳 **還原預設值** 會回到原本數字。設定會保存在瀏覽器。

### 專案檔案

| 檔案 | 用途 |
| --- | --- |
| `index.html` | 頁面結構同對戰介面 |
| `style.css` | 版面同對戰畫面 |
| `game.js` | 對戰規則、擲骰、電腦對手同測試設定 |

### Demo 限制

- 傷害、MP 消耗同回復量都是測試用暫定值。
- `overhand` 的防守未確認前不能使用。
- 電腦對手目前是隨機攻擊同隨機防守。
- 回合鐘不會獨立即時倒數；只有動作消耗時間時，計時器才會減少。
- 比賽結束只比較剩餘 HP。本 Demo 尚未加入擊倒完賽規則。
