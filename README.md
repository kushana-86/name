# 古籍取名

一个本地运行的古籍取名网页工具。输入姓氏、性别和风格偏好后，从古籍候选库中生成名字方案，并展示出处、字义、音韵衔接和说明。

## 功能

- SQLite 本地数据库驱动
- 百家姓单姓、复姓支持
- 意境文学、典籍、德行志向、自然意象、清雅温润、传统辅助等风格
- 注重姓和名之间的发音衔接
- 候选池收藏喜欢的名字
- 每个名字可展开查看出处和解释

## 运行

```powershell
python server.py
```

打开：

```text
http://localhost:8766
```

## 数据

仓库内包含已经生成好的轻量候选数据：

- `web/data/name-candidates.json`
- `web/data/surnames.json`
- `data/naming.sqlite`

原始古籍大语料位于本地 `data/sources/`，体积较大且来自上游开源仓库，默认不纳入 Git 提交。需要重新生成候选库时，先准备原始语料，再运行：

```powershell
node scripts\build-name-candidates.mjs
python scripts\build_sqlite_db.py
```

## 主要文件

- `server.py`：本地网页和 SQLite API 服务
- `web/`：前端页面
- `scripts/build-name-candidates.mjs`：从古籍抽取候选名
- `scripts/build_sqlite_db.py`：生成 SQLite 数据库
- `docs/naming-rules.md`：取名规则
