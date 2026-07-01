const menus = {
  "새우알리오": { ingredients: ["마늘","페페론치노","파슬리","타이거새우2","탈각3","콩피4","치킨8","새우가루","소금"], monte: ["그라나"] },
  "봉골레": { ingredients: ["마늘오일0.5","EVO","오레가노","파슬리","토마토6","쥬키니6","콩피2","바지락살6","조개포션","치킨4","모시4","바질"], monte: ["오일"] },
  "새우로제": { ingredients: ["카레조금","비스큐8","크림2","토소3","후추","타이거1","홍게2","버터2"], monte: ["오일"] },
  "아라비아따": { ingredients: ["마늘오일","엔쵸비","페페론치노3","파슬리","양파","방울토마토6","쥬키니6","콩피2","초리조4","버섯","올리브6","베이컨6","치킨6","토소4","소금"], monte: ["그라나","오일"] },
  "페스카토레": { ingredients: ["마늘오일","페페론치노","타이거1","탈각2","쭈꾸미2","양파","방토6","쥬키니6","콩피2","바지락살6","조개포션","치킨4","모시4","토소4","바질","소금"], monte: ["오일"] },
  "라구": { ingredients: ["라구8","치킨4","소금","후추","버터2"], monte: ["그라나","트러플","EVO"] },
  "포르마리": { ingredients: ["치킨8","스모크치즈","양파","딸레지오","크림조금","소금","후추","피자치즈"], monte: ["그라나2"] },
  "전복리조또": { ingredients: ["치킨4","모시2","크림조금","전복1","양파","버섯반","바지락살4","트러플페이스트1/3","게우2/3","버터2"], monte: ["그라나"] },
  "레드소스": { ingredients: ["카레조금","청량1","비스큐3","크림조금","토마토2","소금","후추","버터2"], monte: [] },
  "포모도로": { ingredients: ["방토2T","EVO","치킨6","토소3","피자소스2","바질","소금"], monte: ["EVO"] }
};

const chefPhoto = "./assets/chef.jpg";
const bassPhoto = "./assets/fail.jpg";

let currentMenu = "";
let step = 1;
let ingredientScore = 0;
let monteScore = 0;
let ingredientMissing = [];
let ingredientExtra = [];

function startGame() {
  document.getElementById("startScreen").classList.remove("active");
  document.getElementById("gameScreen").classList.add("active");
  newQuestion();
}

function shuffle(arr) {
  return arr.slice().sort(() => Math.random() - 0.5);
}

function allPool() {
  return [...new Set(Object.values(menus).flatMap(m => [...m.ingredients, ...m.monte]))];
}

function renderChoices(items) {
  document.getElementById("choices").innerHTML = items.map(item => `
    <label class="choice">
      <input type="checkbox" value="${item}">
      <span>${item}</span>
    </label>
  `).join("");
}

function newQuestion() {
  step = 1;
  ingredientScore = 0;
  monteScore = 0;
  ingredientMissing = [];
  ingredientExtra = [];

  document.getElementById("resultBox").className = "result-card hidden";
  document.getElementById("resultBox").innerHTML = "";
  document.getElementById("submitBtn").style.display = "block";
  document.getElementById("stepBadge").textContent = "STEP 1 / 2";
  document.getElementById("progressBar").style.width = "50%";
  document.getElementById("hintBox").textContent = "재료를 모두 선택하세요!";
  document.getElementById("liveScore").textContent = "0점";

  const names = Object.keys(menus);
  currentMenu = names[Math.floor(Math.random() * names.length)];
  document.getElementById("menuName").textContent = currentMenu;

  const answer = menus[currentMenu].ingredients;
  const pool = allPool();
  const wrong = shuffle(pool.filter(x => !answer.includes(x))).slice(0, Math.min(9, pool.length));

  renderChoices(shuffle([...answer, ...wrong]));
}

function submitAnswer() {
  if (step === 1) checkIngredients();
  else checkMonte();
}

function checkedValues() {
  return [...document.querySelectorAll("input:checked")].map(x => x.value);
}

function scoreByAnswer(answer, checked) {
  const missing = answer.filter(x => !checked.includes(x));
  const extra = checked.filter(x => !answer.includes(x));

  let score;
  if (answer.length === 0) {
    score = checked.length === 0 ? 100 : 0;
  } else {
    score = Math.max(0, Math.round((answer.length - missing.length - extra.length) / answer.length * 100));
  }

  return { score, missing, extra };
}

function checkIngredients() {
  const result = scoreByAnswer(menus[currentMenu].ingredients, checkedValues());

  ingredientScore = result.score;
  ingredientMissing = result.missing;
  ingredientExtra = result.extra;

  document.getElementById("liveScore").textContent = ingredientScore + "점";

  document.getElementById("modalOverlay").classList.remove("hidden");
  document.getElementById("modalCard").innerHTML = `
    <h2>${ingredientScore >= 80 ? "🥬 재료 준비 완료!" : "😭 재료 준비 실패"}</h2>
    <div class="big-score">${ingredientScore}점</div>
    <div class="modal-detail">
      <b>빠뜨린 재료</b><br>
      ${ingredientMissing.length ? ingredientMissing.join(", ") : "없음 ✅"}<br><br>
      <b>괜히 넣은 재료</b><br>
      ${ingredientExtra.length ? ingredientExtra.join(", ") : "없음 ✅"}
    </div>
    <button type="button" onclick="closeIngredientModal()">몬떼 문제로 이동 ▶</button>
  `;
}

function closeIngredientModal() {
  document.getElementById("modalOverlay").classList.add("hidden");
  showMonteStep();
}

function showMonteStep() {
  step = 2;
  document.getElementById("resultBox").className = "result-card hidden";
  document.getElementById("resultBox").innerHTML = "";
  document.getElementById("stepBadge").textContent = "STEP 2 / 2";
  document.getElementById("progressBar").style.width = "100%";

  const answer = menus[currentMenu].monte;

  document.getElementById("hintBox").textContent = answer.length
    ? "마지막 몬떼는 무엇으로 하나요?"
    : "이 메뉴는 몬떼 재료가 없습니다. 아무것도 선택하지 마세요!";

  const montePool = ["그라나","그라나2","오일","EVO","트러플","버터","피자치즈","소금","후추"];
  const wrong = shuffle(montePool.filter(x => !answer.includes(x))).slice(0, 6);

  renderChoices(shuffle([...answer, ...wrong]));
}

function checkMonte() {
  const result = scoreByAnswer(menus[currentMenu].monte, checkedValues());

  monteScore = result.score;

  const finalScore = Math.round(ingredientScore * 0.75 + monteScore * 0.25);
  const perfect = finalScore === 100;
  const pass = finalScore >= 80;

  document.getElementById("liveScore").textContent = finalScore + "점";
  document.getElementById("submitBtn").style.display = "none";

  renderFinal(finalScore, perfect, pass, result);
}

function stars(score) {
  const full = Math.round(score / 20);
  return "⭐".repeat(full) + "☆".repeat(5 - full);
}

function resultPhoto(pass) {
  return pass ? chefPhoto : bassPhoto;
}

function renderFinal(finalScore, perfect, pass, monteResult) {
  const box = document.getElementById("resultBox");

  box.className = "result-card " + (pass ? "success" : "fail");

  if (perfect) launchConfetti();

  box.innerHTML = `
    <div class="result-title">
      ${perfect ? "🎉 PERFECT!!<br>오늘은 이쉐프입니다!" : pass ? "🍝 주문 완료!" : "❌ 틀렸습니다!<br>종민이는 쉬었음 청년이 되었습니다!"}
    </div>

    <img class="photo" src="${resultPhoto(pass)}" alt="결과 사진">

    <div class="big-score">${finalScore}점</div>
    <div class="stars">${stars(finalScore)}</div>

    <div class="score-grid">
      <div class="mini-score">재료 점수<b>${ingredientScore}점</b></div>
      <div class="mini-score">몬떼 점수<b>${monteScore}점</b></div>
    </div>

    <div class="detail">
      <b>🥬 빠뜨린 재료</b><br>
      ${ingredientMissing.length ? ingredientMissing.join(", ") : "없음 ✅"}<br><br>
      <b>🥬 괜히 넣은 재료</b><br>
      ${ingredientExtra.length ? ingredientExtra.join(", ") : "없음 ✅"}<br><br>
      <b>🧀 몬떼 정답</b><br>
      ${menus[currentMenu].monte.length ? menus[currentMenu].monte.join(", ") : "없음"}<br>
      <b>🧀 빠뜨린 몬떼</b><br>
      ${monteResult.missing.length ? monteResult.missing.join(", ") : "없음 ✅"}<br>
      <b>🧀 괜히 넣은 몬떼</b><br>
      ${monteResult.extra.length ? monteResult.extra.join(", ") : "없음 ✅"}<br><br>
      ${perfect ? "손님이 단골이 되었습니다! 🎊" : pass ? "괜찮아요. 주문은 살렸습니다! 🍝" : "다시 도전하세요. 셰프의 길은 멀었습니다..."}
    </div>

    ${pass ? `
      <button class="wife-btn" onclick="sendWifeMessage(true)">
        🍝 오늘 퇴근한 마누라에게 파스타 약속하기
      </button>
    ` : `
      <button class="wife-btn" onclick="sendWifeMessage(false)">
        👑 오늘부터 우리집 가장 자리 넘겨드리기
      </button>
    `}
  `;

  box.scrollIntoView({ behavior: "smooth", block: "start" });
}

function sendWifeMessage(isSuccess) {
  const msg = isSuccess
    ? `🍝 이쉐프 합격!

장카설유보다 예쁜 마누라 ❤️

오늘 무슨 파스타 먹고 싶나요? 😎🍝`
    : `🥲 이쉐프 실패!

장카설유보다 예쁜 마누라 ❤️

우리집 가장 자리를 넘기겠습니다! 👑`;

  if (navigator.clipboard) {
    navigator.clipboard.writeText(msg)
      .then(() => {
        window.location.href = "kakaotalk://";
        setTimeout(() => {
          alert("카톡 문구를 복사했어요! 카카오톡이 자동으로 열리지 않으면 카카오톡에 직접 붙여넣어 주세요.");
        }, 800);
      })
      .catch(() => {
        prompt("아래 내용을 복사해서 카카오톡에 붙여넣어 주세요.", msg);
      });
  } else {
    prompt("아래 내용을 복사해서 카카오톡에 붙여넣어 주세요.", msg);
  }
}

function launchConfetti() {
  const wrap = document.createElement("div");
  wrap.className = "confetti";

  for (let i = 0; i < 26; i++) {
    const s = document.createElement("span");
    s.textContent = ["⭐","🎉","🍝","✨"][Math.floor(Math.random() * 4)];
    s.style.left = Math.random() * 100 + "vw";
    s.style.animationDelay = Math.random() * 0.5 + "s";
    wrap.appendChild(s);
  }

  document.body.appendChild(wrap);
  setTimeout(() => wrap.remove(), 2300);
}
