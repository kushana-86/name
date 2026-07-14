# 古籍取名网页

本网页优先通过本地 SQLite API 读取数据；如果 API 不可用，会回退到 `web/data/name-candidates.json` 和 `web/data/surnames.json`。

## 运行

```powershell
python scripts\build_sqlite_db.py
python server.py
```

然后打开：

```text
http://localhost:8766
```

## 已实现

- 输入姓氏、性别、方案偏好、出生季节、喜欢或避开的字。
- 从古籍候选库中生成多套名字方案。
- 每个方案展示姓名、拼音、推荐分、出处原句、出处信息、字义解释、发音分析、传统文化说明和注意事项。
- 支持《百家姓》单姓和复姓。
- 支持“换一批”和“复制结果”。
- SQLite 数据库路径：`data/naming.sqlite`。
- API：`/api/health`、`/api/surnames`、`/api/candidates`、`/api/recommendations`。

## 数据生成

```powershell
node scripts\build-name-candidates.mjs
```

该脚本会重新从 `data/sources/chinese-poetry` 抽取候选名，并输出到 `web/data/name-candidates.json`。
