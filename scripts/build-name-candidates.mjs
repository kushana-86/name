import { readFileSync, readdirSync, writeFileSync, mkdirSync, statSync } from "node:fs";
import path from "node:path";

const root = path.resolve(".");
const sourceRoot = path.join(root, "data", "sources", "chinese-poetry");
const outDir = path.join(root, "web", "data");
const outPath = path.join(outDir, "name-candidates.json");

const rejectChars = new Set("死亡殇怨恨泪愁孤苦病衰乱战杀血鬼坟冢哭别离戈兵虏寇妾妓妖淫丧哀惨悲寒冷霜");
const weakNameChars = new Set("之其于於为爲有以不何也乃乎兮矣曰我余女汝而者则則焉哉夫");
const nameChars = new Set("安宁清舒若予初言知月星兰芷云岚溪禾嘉懿柔雅景晗昕晴承远卓行维启明朗昭修济怀川岳泽谦诚允熙宇然文思方华南东春夏秋冬雨雪风露山水江河海青白碧翠丹玉玄光照晨夕朝林松竹梅柳荷芳菲芸书诗乐仁义礼信德善正和平静怡悦佳令望逸飞翔洲渚芙蓉桂柏茂英衡序同新素简真一楚灵均修能木杜沅湘瑶琼佩阳熏风淑气韶光高轩碧原");
const literaryChars = new Set("清舒若初知月星兰芷云岚溪嘉懿雅景晗昕晴远明朗昭修怀川岳泽熙然文思华南东春秋雨雪风露山水江海青白碧翠丹玉玄光照晨夕林松竹梅柳荷芳菲芸诗逸飞翔洲渚芙蓉桂柏素简真楚灵均沅湘瑶琼佩阳熏韶");
const overusedChars = new Set("梓轩涵萱睿浩鑫淼森子一欣怡");
const allowed = /^[\u4e00-\u9fff]{2}$/u;
const genderHints = {
  female: new Set("安宁婉清舒若予初言知月星兰芷云岚溪禾嘉懿柔雅景晗昕晴"),
  male: new Set("承远卓行知维启明朗昭景修济怀川岳泽谦诚允熙宇然"),
};
const sourceProfiles = {
  shijing: { source: "诗经", weight: 16, tags: ["典籍", "清雅", "自然", "文学"] },
  chuci: { source: "楚辞", weight: 15, tags: ["典籍", "浪漫", "修德", "文学", "意境"] },
  song: { source: "宋词", weight: 12, tags: ["词", "婉约", "景物", "文学"] },
  tang: { source: "全唐诗", weight: 13, tags: ["唐诗", "山水", "志向", "文学", "意境"] },
  yuan: { source: "元曲", weight: 6, tags: ["元曲", "情致"], careful: true },
  five: { source: "五代诗词", weight: 8, tags: ["词", "婉约", "文学"], careful: true },
  nalan: { source: "纳兰性德诗集", weight: 7, tags: ["清词", "清婉", "文学", "意境"], careful: true },
  caocao: { source: "曹操诗集", weight: 8, tags: ["建安", "志向"], careful: true },
  sishu: { source: "四书五经", weight: 12, tags: ["修身", "德行"] },
  mengxue: { source: "蒙学", weight: 7, tags: ["蒙学", "典故"] },
  youmengying: { source: "幽梦影", weight: 5, tags: ["审美", "读书"], supportOnly: true },
};

function readJson(file) {
  return JSON.parse(readFileSync(file, "utf8"));
}

function findDirs(name) {
  return readdirSync(sourceRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name.includes(name))
    .map((entry) => path.join(sourceRoot, entry.name));
}

function walk(dir) {
  const items = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) items.push(...walk(full));
    else if (entry.endsWith(".json")) items.push(full);
  }
  return items;
}

function cleanLine(line) {
  return String(line || "")
    .replace(/[，。！？；：、“”‘’（）()《》〈〉「」『』·\s\dA-Za-z]/g, "")
    .replace(/[^\u4e00-\u9fff]/g, "");
}

function hasReject(text) {
  return [...text].some((char) => rejectChars.has(char));
}

function candidatePairs(line) {
  const text = cleanLine(line);
  const pairs = [];
  const pushPair = (pair) => {
    if (!allowed.test(pair)) return;
    if (pair[0] === pair[1]) return;
    if (hasReject(pair)) return;
    if ([...pair].some((char) => weakNameChars.has(char))) return;
    if (![...pair].every((char) => nameChars.has(char))) return;
    if ([...pair].some((char) => overusedChars.has(char))) return;
    pairs.push(pair);
  };
  for (let i = 0; i < text.length - 1; i += 1) {
    pushPair(text.slice(i, i + 2));
  }
  for (let i = 0; i < text.length - 2; i += 1) {
    for (let j = i + 2; j < Math.min(text.length, i + 6); j += 1) {
      const pair = `${text[i]}${text[j]}`;
      if ([...pair].some((char) => literaryChars.has(char))) pushPair(pair);
    }
  }
  return [...new Set(pairs)];
}

function addRecord(records, seen, name, work, line, profile, extra = {}) {
  const key = `${name}|${profile.source}|${work.title || ""}|${line}`;
  if (seen.has(key)) return;
  seen.add(key);
  const chars = [...name];
  let genderFit = "neutral";
  const femaleScore = chars.filter((char) => genderHints.female.has(char)).length;
  const maleScore = chars.filter((char) => genderHints.male.has(char)).length;
  if (femaleScore > maleScore) genderFit = "female";
  if (maleScore > femaleScore) genderFit = "male";
  const tags = [...profile.tags, ...(work.tags || [])];
  if ([...name].some((char) => literaryChars.has(char))) tags.push("意境");
  records.push({
    name,
    genderFit,
    source: profile.source,
    title: work.title || work.chapter || work.section || "佚题",
    author: work.author || extra.author || "佚名",
    line,
    tags: [...new Set(tags)].slice(0, 7),
    baseScore: Math.min(96, 60 + profile.weight + Math.min(10, cleanLine(line).length / 2) + ([...name].every((char) => literaryChars.has(char)) ? 4 : 0)),
    careful: Boolean(profile.careful || hasReject(line)),
    supportOnly: Boolean(profile.supportOnly),
  });
}

function addWorks(records, seen, works, profile, limitPerFile = 900) {
  if (!Array.isArray(works)) works = [works];
  let added = 0;
  for (const work of works) {
    const lines = work.content || work.paragraphs || work.para || [];
    if (!Array.isArray(lines)) continue;
    for (const raw of lines) {
      if (added >= limitPerFile) return;
      const line = String(raw || "").trim();
      if (line.length < 4 || hasReject(line)) continue;
      for (const pair of candidatePairs(line)) {
        addRecord(records, seen, pair, work, line, profile);
        added += 1;
        if (added >= limitPerFile) return;
      }
    }
  }
}

const records = [];
const seen = new Set();

for (const dir of findDirs("诗经")) addWorks(records, seen, readJson(path.join(dir, "shijing.json")), sourceProfiles.shijing, 1400);
for (const dir of findDirs("楚辞")) addWorks(records, seen, readJson(path.join(dir, "chuci.json")), sourceProfiles.chuci, 900);
for (const dir of findDirs("宋词")) {
  for (const file of walk(dir).filter((file) => path.basename(file).startsWith("ci.song.") && !file.includes("2019y"))) {
    addWorks(records, seen, readJson(file), sourceProfiles.song, 180);
  }
}
for (const dir of findDirs("全唐诗")) {
  for (const file of walk(dir).filter((file) => path.basename(file).startsWith("poet.tang."))) {
    addWorks(records, seen, readJson(file), sourceProfiles.tang, 120);
  }
}
for (const dir of findDirs("元曲")) addWorks(records, seen, readJson(path.join(dir, "yuanqu.json")), sourceProfiles.yuan, 900);
for (const dir of findDirs("五代诗词")) for (const file of walk(dir)) addWorks(records, seen, readJson(file), sourceProfiles.five, 160);
for (const dir of findDirs("纳兰性德")) addWorks(records, seen, readJson(path.join(dir, "纳兰性德诗集.json")), sourceProfiles.nalan, 500);
for (const dir of findDirs("曹操诗集")) addWorks(records, seen, readJson(path.join(dir, "caocao.json")), sourceProfiles.caocao, 220);
for (const dir of findDirs("四书五经")) for (const file of walk(dir)) addWorks(records, seen, readJson(file), sourceProfiles.sishu, 260);
for (const dir of findDirs("蒙学")) {
  for (const file of walk(dir).filter((file) => !file.endsWith("baijiaxing.json"))) {
    addWorks(records, seen, readJson(file), sourceProfiles.mengxue, 180);
  }
}
for (const dir of findDirs("幽梦影")) {
  const works = readJson(path.join(dir, "youmengying.json")).map((item, index) => ({
    title: `幽梦影 ${index + 1}`,
    author: "张潮",
    paragraphs: [item.content],
  }));
  addWorks(records, seen, works, sourceProfiles.youmengying, 320);
}

const ranked = records
  .filter((item) => !item.supportOnly || item.baseScore >= 70)
  .sort((a, b) => b.baseScore - a.baseScore)
  .slice(0, 8500);

mkdirSync(outDir, { recursive: true });
writeFileSync(outPath, JSON.stringify({
  generatedAt: "2026-07-14",
  count: ranked.length,
  items: ranked,
}, null, 2), "utf8");

writeFileSync(
  path.join(outDir, "surnames.json"),
  readFileSync(path.join(root, "data", "processed", "surnames.json"), "utf8"),
  "utf8",
);

console.log(`Wrote ${ranked.length} name candidates to ${outPath}`);
