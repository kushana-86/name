const state = {
  candidates: [],
  surnames: [],
  lastQuery: null,
  currentList: [],
  shownNames: new Set(),
  pool: new Map(),
};

const simpMap = {
  趙: "赵", 錢: "钱", 孫: "孙", 吳: "吴", 鄭: "郑", 馮: "冯", 陳: "陈", 楊: "杨", 韓: "韩", 許: "许",
  呂: "吕", 張: "张", 嚴: "严", 華: "华", 魏: "魏", 鄒: "邹", 喻: "喻", 竇: "窦", 雲: "云", 蘇: "苏",
  範: "范", 魯: "鲁", 韋: "韦", 鳳: "凤", 費: "费", 鮑: "鲍", 湯: "汤", 鄔: "邬", 樂: "乐", 齊: "齐",
  顧: "顾", 黃: "黄", 蕭: "萧", 貝: "贝", 臧: "臧", 龐: "庞", 紀: "纪", 項: "项", 藍: "蓝", 閔: "闵",
  賈: "贾", 顏: "颜", 鐘: "钟", 邱: "邱", 駱: "骆", 蔡: "蔡", 淩: "凌", 萬: "万", 盧: "卢", 繆: "缪",
  鄧: "邓", 鬱: "郁", 鈕: "钮", 龔: "龚", 邢: "邢", 陸: "陆", 榮: "荣", 甄: "甄", 麴: "曲", 儲: "储",
  烏: "乌", 車: "车", 郗: "郗", 欒: "栾", 劉: "刘", 葉: "叶", 黎: "黎", 薊: "蓟", 賴: "赖", 藺: "蔺",
  譚: "谭", 貢: "贡", 勞: "劳", 酈: "郦", 壽: "寿", 邊: "边", 閻: "阎", 連: "连", 習: "习", 魚: "鱼",
  廖: "廖", 國: "国", 廣: "广", 祿: "禄", 闕: "阙", 歐: "欧", 厙: "库", 聶: "聂", 闞: "阚", 簡: "简",
  饒: "饶", 關: "关", 權: "权", 蓋: "盖", 單: "单", 軒: "轩", 轅: "辕", 長: "长", 遲: "迟", 聞: "闻",
  東: "东", 馬: "马", 諸: "诸", 葛: "葛", 陽: "阳", 司: "司", 俟: "俟", 俞: "俞", 佘: "佘", 鮮: "鲜",
  鳥: "鸟", 風: "风", 雲: "云", 間: "间", 華: "华", 綺: "绮", 龍: "龙", 鳳: "凤", 瑤: "瑶", 璣: "玑",
  蘭: "兰", 芳: "芳", 潔: "洁", 靈: "灵", 蕙: "蕙", 蘊: "蕴", 曉: "晓", 暉: "晖", 輝: "辉", 復: "复",
  與: "与", 於: "于", 爲: "为", 無: "无", 萬: "万", 觀: "观", 遠: "远", 維: "维", 濟: "济", 澤: "泽",
  謙: "谦", 誠: "诚", 允: "允", 熙: "熙", 樂: "乐", 寧: "宁", 夢: "梦", 書: "书", 詩: "诗", 懷: "怀",
  川: "川", 嶽: "岳", 溪: "溪", 嵐: "岚", 銘: "铭", 錦: "锦", 皓: "皓", 朗: "朗", 昭: "昭", 照: "照",
};

function toSimplified(text) {
  return [...String(text || "")].map((char) => simpMap[char] || char).join("");
}

const pinyinMap = {
  李: "li3", 王: "wang2", 张: "zhang1", 刘: "liu2", 陈: "chen2", 杨: "yang2", 黄: "huang2", 赵: "zhao4", 周: "zhou1", 吴: "wu2",
  徐: "xu2", 孙: "sun1", 胡: "hu2", 朱: "zhu1", 高: "gao1", 林: "lin2", 何: "he2", 郭: "guo1", 马: "ma3", 罗: "luo2",
  梁: "liang2", 宋: "song4", 郑: "zheng4", 谢: "xie4", 韩: "han2", 唐: "tang2", 冯: "feng2", 于: "yu2", 董: "dong3", 萧: "xiao1",
  钱: "qian2", 冯: "feng2", 郑: "zheng4", 谢: "xie4", 萧: "xiao1", 司: "si1", 马: "ma3", 上: "shang4", 官: "guan1", 欧: "ou1", 阳: "yang2", 诸: "zhu1", 葛: "ge3",
  安: "an1", 宁: "ning2", 清: "qing1", 舒: "shu1", 若: "ruo4", 予: "yu3", 初: "chu1", 言: "yan2", 知: "zhi1", 月: "yue4",
  星: "xing1", 兰: "lan2", 芷: "zhi3", 云: "yun2", 岚: "lan2", 溪: "xi1", 禾: "he2", 嘉: "jia1", 懿: "yi4", 柔: "rou2",
  雅: "ya3", 景: "jing3", 晗: "han2", 昕: "xin1", 晴: "qing2", 承: "cheng2", 远: "yuan3", 卓: "zhuo2", 行: "xing2",
  维: "wei2", 启: "qi3", 明: "ming2", 朗: "lang3", 昭: "zhao1", 修: "xiu1", 济: "ji4", 怀: "huai2", 川: "chuan1",
  岳: "yue4", 泽: "ze2", 谦: "qian1", 诚: "cheng2", 允: "yun3", 熙: "xi1", 宇: "yu3", 然: "ran2", 之: "zhi1",
  子: "zi3", 文: "wen2", 思: "si1", 其: "qi2", 以: "yi3", 有: "you3", 如: "ru2", 可: "ke3", 心: "xin1", 方: "fang1",
  华: "hua2", 南: "nan2", 东: "dong1", 西: "xi1", 北: "bei3", 春: "chun1", 夏: "xia4", 秋: "qiu1", 冬: "dong1",
  雨: "yu3", 雪: "xue3", 风: "feng1", 露: "lu4", 山: "shan1", 水: "shui3", 江: "jiang1", 河: "he2", 海: "hai3",
  青: "qing1", 白: "bai2", 碧: "bi4", 翠: "cui4", 丹: "dan1", 玉: "yu4", 金: "jin1", 玄: "xuan2", 光: "guang1",
  照: "zhao4", 晨: "chen2", 暮: "mu4", 夕: "xi1", 朝: "zhao1", 林: "lin2", 森: "sen1", 松: "song1", 竹: "zhu2",
  梅: "mei2", 柳: "liu3", 荷: "he2", 芳: "fang1", 菲: "fei1", 芸: "yun2", 书: "shu1", 诗: "shi1", 乐: "le4",
  仁: "ren2", 义: "yi4", 礼: "li3", 信: "xin4", 德: "de2", 善: "shan4", 正: "zheng4", 和: "he2", 平: "ping2",
  静: "jing4", 怡: "yi2", 悦: "yue4", 佳: "jia1", 令: "ling4", 望: "wang4", 逸: "yi4", 飞: "fei1", 翔: "xiang2",
};

const meaningMap = {
  安: "安定从容", 宁: "宁静平和", 清: "清澈端正", 舒: "舒展从容", 若: "温雅有风度", 予: "温和有给予之意",
  初: "初心和新生", 言: "言行有信", 知: "明理好学", 月: "皎洁温润", 星: "明亮有方向", 兰: "高洁芬芳",
  芷: "香草美德", 云: "开阔舒卷", 岚: "山间清气", 溪: "清润灵动", 禾: "生机与丰收", 嘉: "美善可嘉",
  懿: "美德深厚", 雅: "雅正不俗", 景: "光明景行", 晗: "晨光将明", 昕: "日出明朗", 承: "承继担当",
  远: "志向辽远", 卓: "卓然出众", 行: "笃行实践", 维: "思维与维系", 启: "开启新程", 明: "明亮通达",
  朗: "开朗澄明", 昭: "光明显著", 修: "修身自持", 济: "济世助人", 怀: "胸怀宽厚", 川: "川流开阔",
  岳: "稳重高峻", 泽: "润泽仁厚", 谦: "谦和有度", 诚: "真诚守信", 允: "公允可信", 熙: "和乐光明",
  宇: "器宇开阔", 然: "自然笃定",
};

const schemeTags = {
  literary: ["文学", "意境", "清雅", "山水", "景物", "浪漫"],
  classic: ["典籍", "唐诗", "词", "修身"],
  virtue: ["修身", "德行", "志向", "建安"],
  nature: ["自然", "山水", "景物"],
  soft: ["清雅", "婉约", "清婉"],
  wuxing: ["自然", "德行", "风物"],
};

const literaryChars = new Set("清舒若初知月星兰芷云岚溪嘉懿雅景晗昕晴远明朗昭修怀川岳泽熙然文思华南东春秋雨雪风露山水江海青白碧翠丹玉玄光照晨夕林松竹梅柳荷芳菲芸诗逸飞翔洲渚芙蓉桂柏素简真楚灵均沅湘瑶琼佩阳熏韶");
const overusedNameChars = new Set("梓轩涵萱睿浩鑫淼森子一欣怡");
const strongSurnameChars = new Set("马牛龙凤花冷雷熊白石江河海山田林金水云");

const seasonChars = {
  spring: "春青芳兰柳禾景",
  summer: "夏清荷云溪朗熙",
  autumn: "秋月白露禾景明",
  winter: "冬雪安宁晗阳熙",
};

function tone(py) {
  const match = String(py || "").match(/[1-5]$/);
  return match ? Number(match[0]) : 0;
}

function pinyinFor(text) {
  return [...text].map((char) => pinyinMap[char] || char).join(" ");
}

function syllable(char) {
  const py = pinyinMap[char] || "";
  return py.replace(/[1-5]$/, "");
}

function initialOf(char) {
  const py = syllable(char);
  const initials = ["zh", "ch", "sh", "b", "p", "m", "f", "d", "t", "n", "l", "g", "k", "h", "j", "q", "x", "r", "z", "c", "s", "y", "w"];
  return initials.find((initial) => py.startsWith(initial)) || py[0] || "";
}

function finalOf(char) {
  const py = syllable(char);
  const initial = initialOf(char);
  return py.slice(initial.length);
}

function charMeaning(name) {
  return [...name]
    .map((char) => `${char}：${meaningMap[char] || "取其原句中的清正、美好或开阔意象"}`)
    .join("；");
}

function parsePreference(text) {
  const liked = new Set();
  const avoided = new Set();
  const raw = String(text || "");
  const avoidMode = /避开|不要|不喜|忌/.test(raw);
  for (const char of raw.replace(/[^\u4e00-\u9fff]/g, "")) {
    if ("喜欢避开不要不喜忌".includes(char)) continue;
    if (avoidMode && raw.indexOf(char) > raw.search(/避开|不要|不喜|忌/)) avoided.add(char);
    else liked.add(char);
  }
  return { liked, avoided };
}

function scoreCandidate(item, query) {
  let score = item.baseScore;
  const givenName = toSimplified(item.name);
  const full = `${query.surname}${givenName}`;
  const chars = [...givenName];
  const tones = [...full].map((char) => tone(pinyinMap[char]));
  const surnameLast = [...query.surname].at(-1);
  const firstNameChar = chars[0];
  const uniqueTones = new Set(tones.filter(Boolean));
  const tags = item.tags || [];
  const sourceBonus = ["诗经", "楚辞", "宋词", "全唐诗", "四书五经"].includes(item.source) ? 5 : 0;

  score += sourceBonus;
  if (query.gender !== "neutral" && item.genderFit === query.gender) score += 5;
  if (query.gender !== "neutral" && item.genderFit !== "neutral" && item.genderFit !== query.gender) score -= 7;
  if (schemeTags[query.scheme]?.some((tag) => tags.includes(tag))) score += 6;
  if (query.scheme === "literary") {
    score += chars.filter((char) => literaryChars.has(char)).length * 4;
    score -= chars.filter((char) => overusedNameChars.has(char)).length * 9;
    if (["诗经", "楚辞", "宋词", "全唐诗", "纳兰性德诗集"].includes(item.source)) score += 4;
    if (tags.includes("意境") || tags.includes("文学")) score += 5;
  }
  if (query.season !== "unknown" && chars.some((char) => seasonChars[query.season]?.includes(char))) score += 4;
  if (item.careful) score -= 8;
  if (uniqueTones.size >= 3) score += 4;
  if (tones[0] && tones[1] && tones[0] === tones[1]) score -= 3;
  if (surnameLast && firstNameChar) {
    if (tone(pinyinMap[surnameLast]) && tone(pinyinMap[firstNameChar]) && tone(pinyinMap[surnameLast]) === tone(pinyinMap[firstNameChar])) score -= 4;
    if (initialOf(surnameLast) && initialOf(surnameLast) === initialOf(firstNameChar)) score -= 5;
    if (finalOf(surnameLast) && finalOf(surnameLast) === finalOf(firstNameChar)) score -= 4;
    if (strongSurnameChars.has(surnameLast) && strongSurnameChars.has(firstNameChar)) score -= 8;
  }
  if (chars.some((char) => query.preferences.avoided.has(char))) score -= 30;
  if (chars.some((char) => query.preferences.liked.has(char))) score += 7;
  if (query.surname.includes(givenName[0]) || query.surname.includes(givenName[1])) score -= 16;
  if (new Set([...full]).size < [...full].length - 1) score -= 8;

  return Math.max(0, Math.min(99, Math.round(score)));
}

function buildExplanation(item, query, score) {
  const givenName = toSimplified(item.name);
  const full = `${query.surname}${givenName}`;
  const source = `${item.source}《${item.title}》${item.author && item.author !== "佚名" ? `，${item.author}` : ""}`;
  const tones = [...full].map((char) => tone(pinyinMap[char])).filter(Boolean);
  const surnameLast = [...query.surname].at(-1);
  const firstNameChar = [...givenName][0];
  const joinText = surnameLast && firstNameChar
    ? `姓尾“${surnameLast}”接名首“${firstNameChar}”，${initialOf(surnameLast) === initialOf(firstNameChar) ? "声母相近，已在排序中降权" : "声母有区分"}，${finalOf(surnameLast) === finalOf(firstNameChar) ? "韵母相近，读时需留意" : "韵脚不黏连"}。`
    : "";
  const toneText = tones.length ? `全名声调为 ${tones.join("-")}，${new Set(tones).size >= 3 ? "起伏较清楚" : "节奏较平稳"}。${joinText}` : "部分字音需后续补全字音库。";
  const culture = query.scheme === "literary"
    ? "此风格优先意境、文学出处、音韵转折和低大众化程度；传统文化只作为辅助。"
    : query.scheme === "wuxing"
    ? "未提供精确生辰时，五行只做轻量参考；此名以字义和出处为主，兼取清润、光明或生发之意。"
    : "传统文化项作为辅助加分，不压过读音、含义和出处语境。";
  const warning = item.careful ? "原来源类别需要人工复核上下文，已按规则降权。" : "未触发明显负面语境过滤。";
  const shortMeaning = [...givenName]
    .map((char) => meaningMap[char] || "取其典籍原句中的美好意象")
    .join("，");
  return { full, givenName, source, toneText, culture, warning, shortMeaning, score };
}

function renderCards(items, query) {
  const cards = document.querySelector("#cards");
  cards.innerHTML = "";
  for (const item of items) {
    const score = scoreCandidate(item, query);
    const explanation = buildExplanation(item, query, score);
    const card = document.createElement("article");
    card.className = "name-card";
    card.innerHTML = `
      <div class="card-top">
        <div>
          <div class="full-name">${explanation.full}</div>
          <div class="pinyin">${pinyinFor(explanation.full)}</div>
        </div>
      </div>
      <div class="meta">
        <span class="chip">${item.source}</span>
        <span class="chip">${item.genderFit === "male" ? "偏男孩" : item.genderFit === "female" ? "偏女孩" : "中性"}</span>
        ${(item.tags || []).slice(0, 4).map((tag) => `<span class="chip">${tag}</span>`).join("")}
      </div>
      <p class="one-line">${explanation.shortMeaning}。出自${item.source}，读起来${score >= 88 ? "清亮顺口" : "平稳自然"}。</p>
      <div class="card-actions">
        <button type="button" class="copy-one" data-name="${explanation.full}" aria-label="复制${explanation.full}">复制</button>
        <button type="button" class="save-one" data-name="${explanation.full}" data-source="${item.source}" data-title="${item.title}" aria-label="加入候选${explanation.full}">加入候选</button>
      </div>
      <details>
        <summary>查看出处与说明</summary>
        <div class="explain">
          <p class="quote">“${item.line}”</p>
          <p><strong>出处：</strong>${explanation.source}</p>
          <p><strong>字义：</strong>${charMeaning(explanation.givenName)}。</p>
          <p><strong>发音：</strong>${explanation.toneText}与姓氏“${query.surname}”连读为“${pinyinFor(explanation.full)}”。</p>
          <p><strong>传统：</strong>${explanation.culture}</p>
          <p><strong>备注：</strong>${explanation.warning}</p>
        </div>
      </details>
    `;
    cards.appendChild(card);
  }
}

function generate(query, append = false) {
  const unique = new Map();
  for (const item of state.candidates) {
    const key = item.name;
    if (!unique.has(key) || item.baseScore > unique.get(key).baseScore) unique.set(key, item);
  }
  const scored = [...unique.values()]
    .map((item) => ({ item, score: scoreCandidate(item, query) }))
    .filter(({ score }) => score >= 75)
    .sort((a, b) => b.score - a.score || Math.random() - 0.5)
    .map(({ item }) => item);

  if (!append) {
    state.shownNames = new Set();
    state.currentList = scored;
  } else if (!state.currentList.length) {
    state.currentList = scored;
  }

  const selected = state.currentList
    .filter((item) => !state.shownNames.has(item.name))
    .slice(0, 18);

  selected.forEach((item) => state.shownNames.add(item.name));
  state.lastQuery = query;
  const remain = Math.max(0, state.currentList.length - state.shownNames.size);
  document.querySelector("#resultTitle").textContent = `${query.surname}姓 · 本轮剩余 ${remain} 个`;
  renderCards(selected, query);
}

function addToPool(item) {
  if (!state.pool.has(item.fullName)) {
    state.pool.set(item.fullName, item);
  }
  renderPool();
}

function renderPool() {
  const pool = document.querySelector("#namePool");
  const items = [...state.pool.values()];
  document.querySelector("#poolTitle").textContent = `已保留 ${items.length} 个`;
  if (!items.length) {
    pool.innerHTML = `<span class="pool-empty">看到喜欢的名字，点“加入候选”。</span>`;
    return;
  }
  pool.innerHTML = items
    .map((item) => `
      <button type="button" class="pool-name" data-name="${item.fullName}" title="${item.source}《${item.title}》">
        <strong>${item.fullName}</strong>
        <span>${item.pinyin}</span>
      </button>
    `)
    .join("");
}

function readQuery() {
  return {
    surname: toSimplified(document.querySelector("#surnameInput").value.trim() || "李"),
    gender: document.querySelector("#genderInput").value,
    scheme: document.querySelector("#schemeInput").value,
    season: document.querySelector("#seasonInput").value,
    preferences: parsePreference(document.querySelector("#preferenceInput").value),
  };
}

function copyResults() {
  const text = [...document.querySelectorAll(".name-card")]
    .map((card) => card.innerText.trim())
    .join("\n\n");
  navigator.clipboard?.writeText(text);
}

async function init() {
  let databaseConnected = false;
  let candidateData;
  let surnameData;
  try {
    const health = await fetch("/api/health").then((res) => res.json());
    if (health.ok) {
      [candidateData, surnameData] = await Promise.all([
        fetch("/api/candidates?limit=8500&scheme=all").then((res) => res.json()),
        fetch("/api/surnames").then((res) => res.json()),
      ]);
      databaseConnected = candidateData.source === "sqlite" && surnameData.source === "sqlite";
    }
  } catch {
    databaseConnected = false;
  }

  if (!databaseConnected) {
    [candidateData, surnameData] = await Promise.all([
      fetch("./data/name-candidates.json").then((res) => res.json()),
      fetch("./data/surnames.json").then((res) => res.json()),
    ]);
  }

  state.candidates = candidateData.items.map((item) => ({ ...item, name: toSimplified(item.name) }));
  state.surnames = surnameData.items.map((item) => ({ ...item, surname: toSimplified(item.surname), place: toSimplified(item.place) }));
  const list = document.querySelector("#surnameList");
  list.innerHTML = state.surnames
    .slice(0, 438)
    .map((item) => `<option value="${item.surname}">${item.place || ""}</option>`)
    .join("");
  document.querySelector("#dataStatus").textContent = `${databaseConnected ? "数据库已连接" : "JSON模式"} · 已载入 ${candidateData.count} 个候选`;
  generate(readQuery());
}

document.querySelector("#nameForm").addEventListener("submit", (event) => {
  event.preventDefault();
  generate(readQuery());
});

document.querySelector("#shuffleBtn").addEventListener("click", () => {
  if (state.lastQuery) generate(state.lastQuery, true);
});

document.querySelector("#copyBtn").addEventListener("click", copyResults);

document.querySelector("#cards").addEventListener("click", (event) => {
  const button = event.target.closest(".copy-one");
  if (button) {
    navigator.clipboard?.writeText(button.dataset.name || "");
    button.textContent = "已";
    setTimeout(() => {
      button.textContent = "复制";
    }, 900);
    return;
  }

  const saveButton = event.target.closest(".save-one");
  if (!saveButton) return;
  const fullName = saveButton.dataset.name || "";
  addToPool({
    fullName,
    source: saveButton.dataset.source || "",
    title: saveButton.dataset.title || "",
    pinyin: pinyinFor(fullName),
  });
  saveButton.textContent = "已加入";
  saveButton.disabled = true;
});

document.querySelector("#namePool").addEventListener("click", (event) => {
  const button = event.target.closest(".pool-name");
  if (!button) return;
  navigator.clipboard?.writeText(button.dataset.name || "");
  button.classList.add("copied");
  setTimeout(() => button.classList.remove("copied"), 800);
});

document.querySelector("#clearPoolBtn").addEventListener("click", () => {
  state.pool.clear();
  renderPool();
});

document.querySelectorAll("[data-scheme]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector("#schemeInput").value = button.dataset.scheme;
    generate(readQuery());
  });
});

init().catch((error) => {
  document.querySelector("#dataStatus").textContent = "语料载入失败";
  document.querySelector("#cards").innerHTML = `<article class="name-card">请确认本页面通过本地服务打开。${error.message}</article>`;
});
