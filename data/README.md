# 取名语料数据库种子

本目录保存后续小孩取名程序可使用的古籍语料。当前先保留原始开源数据，不直接修改文本，便于后续重新生成候选名字、出处和寓意说明。

## 数据来源

- 仓库：chinese-poetry/chinese-poetry
- 地址：https://github.com/chinese-poetry/chinese-poetry
- 许可：MIT License
- 固定版本：b8594f81a89752241442f2ce267d6f66f96704ee

## 已下载语料

- `sources/chinese-poetry/诗经/shijing.json`：305 篇，适合提取清雅、端正、自然意象类名字。
- `sources/chinese-poetry/楚辞/chuci.json`：65 篇，适合提取浪漫、修德、香草美人、山川星辰类名字。
- `sources/chinese-poetry/宋词/ci.song.*.json`：21053 首，适合提取婉约、疏朗、景物情致类名字。
- `sources/chinese-poetry/全唐诗/poet.tang.*.json`：57607 首，适合补充山水、风物、盛唐气象、志向类名字。
- `sources/chinese-poetry/元曲/yuanqu.json`：11057 条，适合补充曲牌、景物和民间语感，但需严格过滤口语、怨怼和艳俗语境。
- `sources/chinese-poetry/五代诗词/`：546 条，包含花间词、南唐词，适合补充婉约景物，但闺怨艳情语境需降权。
- `sources/chinese-poetry/纳兰性德/纳兰性德诗集.json`：258 首，适合补充清婉、水月风雪类意象，但悼亡伤怀语境需降权。
- `sources/chinese-poetry/曹操诗集/caocao.json`：26 首，适合补充建安风骨、刚健志向类名字。
- `sources/chinese-poetry/幽梦影/youmengying.json`：219 条，适合做寓意、审美和读书气质补充，不优先直接抽字。
- `sources/chinese-poetry/四书五经/`：当前包含《大学》《中庸》《孟子》，适合补充德行、志向类含义。
- `sources/chinese-poetry/蒙学/`：包含《百家姓》《千字文》《声律启蒙》《幼学琼林》等，适合补充姓氏、字义、韵律和典故。
- `processed/surnames.json`：从《百家姓》抽取的姓氏库，包含单姓、复姓和郡望来源。
- `naming.sqlite`：网页程序使用的本地 SQLite 数据库，包含候选名表和姓氏表。

## 后续程序建议

1. 保留 `sources/` 作为只读原始层。
2. 另建 `processed/` 输出规范化句库，例如统一字段为 `source/title/author/text/tags`。
3. 取名时先从句子中抽取 1-2 字候选，再按性别偏好、音韵、字形、生僻程度、负面语义、姓氏搭配过滤。
4. 每个候选名都保留出处原句，避免只给名字不给典故。
5. 姓氏默认从 `processed/surnames.json` 选择；全名评分必须把姓氏纳入发音、谐音和字形判断。
6. 新增大语料后必须加强负面语境过滤，尤其是战争、离乱、悼亡、闺怨、讽刺、艳俗和戏曲口语。

## 网页数据库

生成候选名索引：

```powershell
node scripts\build-name-candidates.mjs
```

生成 SQLite 数据库：

```powershell
python scripts\build_sqlite_db.py
```

启动数据库版网页：

```powershell
python server.py
```

访问地址：

```text
http://localhost:8766
```
