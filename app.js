const state = {
  step: 0,
  answers: [],
  profile: { name: "", favorite: "", message: "" }
};
let currentProfileKey = null;

const questions = [
  { dimension: "同調", item: "1｜ルールの明確さ", color: "coral", text: "応援するときは、決まった掛け声やお決まりのやり方がある方が安心する。" },
  { dimension: "同調", item: "2｜強制度", color: "coral", text: "応援の場では、周りの人が行っている応援に合わせるべきだと思う。" },
  { dimension: "同調", item: "3｜同期性", color: "coral", text: "声援や動きなど、みんなで同じタイミングで応援するのが好きだ。" },
  { dimension: "同調", item: "4｜再現性", color: "coral", text: "初めての応援でも、やり方がわかれば他の人と同じように応援できると思う。" },
  { dimension: "表現", item: "5｜自由度", color: "blue", text: "決まったやり方に縛られず、その時の気分で応援したい。" },
  { dimension: "表現", item: "6｜識別性", color: "blue", text: "他の人とは違う、自分らしい応援を周りや応援している対象に気づいてほしい。" },
  { dimension: "表現", item: "7｜評価性", color: "blue", text: "自分の応援に対して、周りの人や応援する相手から反応や評価があると嬉しい。" },
  { dimension: "表現", item: "8｜独自性", color: "blue", text: "他の人の真似ではなく、自分なりの応援を考えるのが好きだ。" }
];

const choices = [
  { label: "とてもそう思う", score: 5 },
  { label: "ややそう思う", score: 4 },
  { label: "どちらともいえない", score: 3 },
  { label: "あまりそう思わない", score: 2 },
 　{ label: "まったくそう思わない", score: 1 }
];

const profiles = {
  "high-high": ["熱狂エンターテイナー型", "周囲との一体感をつくりながら、自分の熱意も堂々と表せる人。みんなの気持ちを束ねて、応援を前へ進める存在です。", ["一体感", "発信力", "推進力"], "#e85b52", "#fff1ed"],
  "high-mid": ["一体感マスター型", "場の空気を大切にしつつ、自分らしい表現もほどよく楽しめる人。まとまりと個性のバランス感覚が魅力です。", ["バランス", "安心感", "工夫"], "#d36a4e", "#fff4ec"],
  "high-low": ["忠誠サポーター型", "ルールや周囲との呼吸を大切にする人。目立たなくても、安定した応援で場全体の心地よさを支えます。", ["礼節", "安定感", "信頼"], "#3d76d8", "#edf4ff"],
  "mid-high": ["自由なムードメーカー型", "自分らしさをはっきり出しながら、必要なときには周囲にも合わせられる人。自由な熱意で、応援に新しい風を運びます。", ["個性", "柔軟", "熱量"], "#e85b52", "#fff1ed"],
  "mid-mid": ["ニュートラル応援型", "周囲との一体感も、自分らしい表現も、状況に合わせて選べる人。応援する対象や場に応じて、無理のない距離感をつくれます。", ["自然体", "適応力", "心地よさ"], "#82746b", "#f2ede6"],
  "mid-low": ["見守りサポーター型", "周囲の流れを尊重しながら、静かに応援を楽しむ人。肩の力が抜けた誠実さが、長く続く応援につながります。", ["穏やか", "誠実", "持続力"], "#3d76d8", "#edf4ff"],
  "low-high": ["我が道クリエイター", "周囲に流されすぎず、自分の気持ちをのびのび表現する人。あなたならではの応援が、相手に強い印象を残します。", ["自由", "表現力", "自分軸"], "#e85b52", "#fff1ed"],
  "low-mid": ["マイペース共感型", "自分のペースを保ちながら、気持ちが動く場面では自然に応援へ参加する人。無理のない関わり方が持ち味です。", ["マイペース", "自然体", "共感"], "#82746b", "#f2ede6"],
  "low-low": ["距離観察型", "少し引いた視点で、応援の時間を自分らしく楽しむ人。言葉や動きに頼らずとも、静かなまなざしで気持ちを寄せます。", ["観察力", "落ち着き", "自分のペース"], "#3d76d8", "#edf4ff"]
};

const questionView = document.getElementById("question-view");
const introView = document.getElementById("intro-view");
const resultView = document.getElementById("result-view");
const specialResultView = document.getElementById("special-result-view");
const diagnosisCard = document.querySelector(".diagnosis-card");
const progressArea = document.getElementById("progress-area");
const stepLabel = document.getElementById("step-label");
const progressBar = document.getElementById("progress-bar");

function renderQuestion() {
  const question = questions[state.step];
  document.getElementById("back-question").hidden = state.step === 0;
  document.getElementById("question-home-container").hidden = false;
  const kicker = document.getElementById("question-kicker");
  kicker.textContent = `${question.dimension}｜${question.item}`;
  kicker.className = `question-kicker ${question.color}-kicker`;
  document.getElementById("question-text").textContent = question.text;
  const answersEl = document.getElementById("answers");
  answersEl.replaceChildren();
  choices.forEach((choice) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `answer ${question.color}`;
    button.textContent = choice.label;
    button.addEventListener("click", () => choose(choice.score));
    answersEl.append(button);
  });
  stepLabel.textContent = `QUESTION ${state.step + 1} / 8`;
  progressBar.style.width = `${((state.step + 1) / questions.length) * 100}%`;
  progressBar.style.background = `var(--${question.color})`;
}

function choose(score) {
  state.answers.push(score);
  state.step += 1;
  if (state.step < questions.length) renderQuestion(); else renderResult();
}

document.getElementById("back-question").addEventListener("click", () => {
  if (state.step === 0) return;
  state.step -= 1;
  state.answers.pop();
  renderQuestion();
});

function level(score) {
  if (score >= 70) return "high";
  if (score <= 50) return "low";
  return "mid";
}

function chartPosition(score) {
  // 4問・5段階評価では、取り得るスコアは20%〜100%。
  // それをチャート内の7%〜93%に収め、最小値を左下、最大値を右上へ対応させる。
  return 7 + ((score - 20) / 80) * 86;
}

function renderResult() {
  const alignment = Math.round((state.answers.slice(0, 4).reduce((sum, value) => sum + value, 0) / 20) * 100);
  const expression = Math.round((state.answers.slice(4).reduce((sum, value) => sum + value, 0) / 20) * 100);
  document.getElementById("question-home-container").hidden = true;
  const profileKey = `${level(alignment)}-${level(expression)}`;
  currentProfileKey = profileKey;
  window.favoriteFeed.start(profileKey, state.profile.favorite);
  prepareSpecialResult();
  document.body.classList.add("printing-special-result");
  const [name, copy, traits, color, soft] = profiles[profileKey];
  questionView.hidden = true;
  resultView.hidden = false;
  showResultImage();
  stepLabel.textContent = "RESULT";
  progressBar.style.width = "100%";
  progressBar.style.background = color;
  const illustration = document.getElementById("result-illustration");
  illustration.className = `result-illustration style-${profileKey}`;
  const imageNumbers = { "high-high": 1, "high-mid": 2, "high-low": 3, "mid-high": 4, "mid-mid": 5, "mid-low": 6, "low-high": 7, "low-mid": 8, "low-low": 9 };
  illustration.querySelector("img").src = `assets/result-type-${imageNumbers[profileKey]}.jpg`;
  illustration.setAttribute("aria-label", `${name}のイラスト`);
  document.getElementById("result-person").textContent = `${state.profile.name}さんの診断結果`;
  document.getElementById("result-name").textContent = name;
  document.getElementById("result-copy").textContent = copy;
  const profileEl = document.getElementById("result-profile");
  profileEl.replaceChildren();
  [
    ["好きなもの", state.profile.favorite],
    ["推しについて一言", state.profile.message]
  ].forEach(([label, value]) => {
    const item = document.createElement("p");
    const labelEl = document.createElement("span");
    labelEl.textContent = label;
    item.append(labelEl, value);
    profileEl.append(item);
  });
  document.getElementById("alignment-score").textContent = `${alignment}%`;
  document.getElementById("expression-score").textContent = `${expression}%`;
  const point = document.getElementById("chart-point");
  const xPosition = { low: 25.33, mid: 50, high: 74.67 };
  const yPosition = { high: 22.56, mid: 50, low: 77.36 };
  point.style.left = `${xPosition[level(expression)]}%`;
  point.style.top = `${yPosition[level(alignment)]}%`;
  point.style.color = color;
  const traitsEl = document.getElementById("result-traits");
  traitsEl.replaceChildren();
  traits.forEach((trait) => {
    const tag = document.createElement("span");
    tag.className = "trait";
    tag.textContent = `# ${trait}`;
    tag.style.background = soft;
    tag.style.color = color;
    traitsEl.append(tag);
  });
}

function prepareSpecialResult() {
  const cards = { "high-high": 1, "high-mid": 2, "high-low": 3, "mid-high": 4, "mid-mid": 5, "mid-low": 6, "low-high": 7, "low-mid": 8, "low-low": 9 };
  const number = cards[currentProfileKey];
  specialResultView.dataset.card = number;
  specialResultView.querySelector("img").src = number === 1 ? "assets/high-high-result-template.png" : `assets/print-${number}.png`;
  document.getElementById("special-name").textContent = state.profile.name;
  document.getElementById("special-favorite").textContent = state.profile.favorite;
  document.getElementById("special-message").textContent = state.profile.message;
}

document.getElementById("profile-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  state.profile = {
    name: data.get("name").trim(),
    favorite: data.get("favorite").trim(),
    message: data.get("message").trim()
  };
  introView.hidden = true;
  progressArea.hidden = false;
  questionView.hidden = false;
  renderQuestion();
});

function restartDiagnosis(preserveInputs = false) {
  window.favoriteFeed.stop();
  state.step = 0;
  state.answers = [];
  if (!preserveInputs) state.profile = { name: "", favorite: "", message: "" };
  currentProfileKey = null;
  imageGeneration++;
  imageResultView.hidden = true;
  resultImageFile = null;
  document.body.classList.remove("printing-special-result");
  resultView.hidden = true;
  specialResultView.hidden = true;
  questionView.hidden = true;
  progressArea.hidden = true;
  diagnosisCard.classList.remove("has-special-result");
  document.body.classList.remove("showing-special-result");
  if (!preserveInputs) document.getElementById("profile-form").reset();
  document.getElementById("question-home-container").hidden = true;
  introView.hidden = false;
}

document.getElementById("question-home").addEventListener("click", () => {
  restartDiagnosis(true);
  window.scrollTo(0, 0);
});

document.getElementById("restart-button").addEventListener("click", () => restartDiagnosis());
document.getElementById("special-restart-button").addEventListener("click", () => restartDiagnosis());

const imageResultView = document.getElementById("image-result-view");
const generatedResultImage = document.getElementById("generated-result-image");
const imageResultStatus = document.getElementById("image-result-status");
let resultImageFile = null;
let imageGeneration = 0;

async function makeResultPdf(canvas) {
  const jpg = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", .94));
  if (!jpg) throw new Error("PDF用画像を作成できませんでした");
  const imageBytes = new Uint8Array(await jpg.arrayBuffer());
  const encoder = new TextEncoder();
  const chunks = [];
  const offsets = [0];
  let length = 0;
  function add(data) {
    const bytes = typeof data === "string" ? encoder.encode(data) : data;
    chunks.push(bytes);
    length += bytes.length;
  }
  function object(number, content) {
    offsets[number] = length;
    add(number + " 0 obj\n" + content + "\nendobj\n");
  }
  add("%PDF-1.4\n");
  object(1, "<< /Type /Catalog /Pages 2 0 R >>");
  object(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  object(3, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 252.283 360] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>");
  offsets[4] = length;
  add("4 0 obj\n<< /Type /XObject /Subtype /Image /Width " + canvas.width + " /Height " + canvas.height + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + imageBytes.length + " >>\nstream\n");
  add(imageBytes);
  add("\nendstream\nendobj\n");
  const commands = "q\n252.283 0 0 360 0 0 cm\n/Im0 Do\nQ\n";
  object(5, "<< /Length " + encoder.encode(commands).length + " >>\nstream\n" + commands + "endstream");
  const xref = length;
  add("xref\n0 6\n0000000000 65535 f \n");
  for (let i = 1; i <= 5; i++) add(String(offsets[i]).padStart(10, "0") + " 00000 n \n");
  add("trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF");
  return new Blob(chunks, { type: "application/pdf" });
}

function drawTextInBox(ctx, value, box, initialSize) {
  const paragraphs = value.split(/\r?\n/);
  let size = initialSize, lines = [];
  while (size >= 15) {
    ctx.font = '400 ' + size + 'px "vdl-logog", "Noto Sans JP", sans-serif';
    lines = [];
    for (const paragraph of paragraphs) {
      let line = "";
      for (const char of Array.from(paragraph)) {
        if (line && ctx.measureText(line + char).width > box.width) {
          lines.push(line);
          line = char;
        } else line += char;
      }
      lines.push(line);
    }
    if (lines.length * size * 1.35 <= box.height) break;
    size -= 1;
  }
  const lineHeight = size * 1.35;
  ctx.fillStyle = "#29252d";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  lines.forEach((line, i) => ctx.fillText(line, box.x + box.width / 2, box.y + (box.height - lines.length * lineHeight) / 2 + lineHeight * (i + .5), box.width));
}

async function showResultImage() {
  const generation = ++imageGeneration;
  const retryButton = document.getElementById("retry-image-button");
  imageResultView.hidden = false;
  generatedResultImage.hidden = true;
  resultImageFile = null;
  retryButton.hidden = true;
  imageResultStatus.textContent = "画像を準備中…";
  try {
    prepareSpecialResult();
    const source = specialResultView.querySelector("img");
    if (!source.complete || !source.naturalWidth) {
      await new Promise((resolve, reject) => {
        source.addEventListener("load", resolve, { once: true });
        source.addEventListener("error", reject, { once: true });
      });
    }
    if (document.fonts) await document.fonts.ready;
    const canvas = document.createElement("canvas");
    canvas.width = source.naturalWidth;
    canvas.height = source.naturalHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(source, 0, 0);
    const w = canvas.width, h = canvas.height;
    const first = Number(specialResultView.dataset.card) === 1;
    drawTextInBox(ctx, state.profile.name, { x: w*.08, y: h*(first ? .512 : .522), width: w*.84, height: h*.045 }, w*.035);
    drawTextInBox(ctx, state.profile.favorite, { x: w*.08, y: h*.642, width: w*.84, height: h*.075 }, w*.029);
    drawTextInBox(ctx, state.profile.message, { x: w*.08, y: h*(first ? .801 : .805), width: w*.84, height: h*.125 }, w*.027);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("画像を作成できませんでした");
    if (generation !== imageGeneration) return;
    const pdf = await makeResultPdf(canvas);
    if (generation !== imageGeneration) return;
    resultImageFile = new File([pdf], "ouen-style-result.pdf", { type: "application/pdf" });
    generatedResultImage.src = canvas.toDataURL("image/png");
    generatedResultImage.hidden = false;
    imageResultStatus.textContent = "";
  } catch (error) {
    if (generation !== imageGeneration) return;
    imageResultStatus.textContent = "画像を作成できませんでした。通信状態を確認して再読み込みしてください。";
    retryButton.hidden = false;
  }
}

document.getElementById("share-image-button").addEventListener("click", async () => {
  if (!resultImageFile || !navigator.share || !navigator.canShare || !navigator.canShare({ files: [resultImageFile] })) {
    imageResultStatus.textContent = "このブラウザではPDFを共有できません。iPhoneのSafariでお試しください。";
    return;
  }
  try {
    await navigator.share({ files: [resultImageFile], title: "応援スタイル診断" });
  } catch (error) {
    if (error.name !== "AbortError") imageResultStatus.textContent = "共有できませんでした。iPhoneのSafariでもう一度お試しください。";
  }
});

document.getElementById("retry-image-button").addEventListener("click", showResultImage);

function printResult() {
  showResultImage();
}

document.getElementById("special-print-button").addEventListener("click", () => {
  printResult();
});

