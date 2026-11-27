# KnowFlow · 知流 AI 智能学习平台

一个 AI 驱动的智能学习与闯关平台：输入一个学习主题，自动生成一套闯关题目，边答边学、即时解析，并在通关后生成个性化复盘报告。

[![Taro](https://img.shields.io/badge/Taro-4.1-0066FF.svg)](https://taro.zone/)
[![React](https://img.shields.io/badge/React-18-61DAFB.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6.svg)](https://www.typescriptlang.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688.svg)](https://fastapi.tiangolo.com/)
[![Python](https://img.shields.io/badge/Python-3.11+-3776AB.svg)](https://www.python.org/)
[![LangGraph](https://img.shields.io/badge/LangGraph-ReAct-FF6B6B.svg)](https://github.com/langchain-ai/langgraph)
[![MySQL](https://img.shields.io/badge/MySQL-8.0+-4479A1.svg)](https://www.mysql.com/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED.svg)](https://www.docker.com/)

[项目简介](#项目简介) · [核心功能](#核心功能) · [技术栈](#技术栈) · [系统架构](#系统架构) · [目录结构](#目录结构) · [快速开始](#快速开始) · [API 概览](#api-概览) · [项目文档](#项目文档)

## 项目简介

KnowFlow（知流）是一个前后端分离的 AIGC 全栈项目，目标是把碎片化的学习材料快速转化为可交互的闯关练习。

用户只需输入一个学习主题，后端会调用大模型生成结构化题库；对于时效性较强的内容，系统还会先通过联网搜索补充最新资料。答题过程中，每道题提交后立即判分并展示解析；完成整组题目后，系统汇总作答表现，生成包含掌握度、薄弱知识点、知识总结与学习建议的复盘报告。

除了一句话起题，项目还支持上传 PDF、Word、Markdown、纯文本等私有文档，通过 RAG 检索增强生成贴合资料的题目；也可以为抽象题目生成 AI 配图，并持久化到对象存储。前端以微信小程序形态运行，后端提供标准 REST API，可独立部署和扩展。

## 核心功能

1. **一句话生成题库**：输入主题或一段学习材料，AI 自动生成单选题、多选题和判断题，并附带解析与知识点归类。
2. **ReAct 联网搜索增强**：基于 LangGraph 构建 ReAct Agent，结合 Tavily 检索最新信息，降低大模型知识截止时间带来的影响。
3. **私有知识库 RAG 出题**：上传 PDF、Word、Markdown 或 TXT 文档，后端完成解析、分块、向量化并写入 Chroma，出题时按文档内容检索增强。
4. **即时判分与讲解**：提交答案后立即高亮正误、展示正确答案与解析，无需等待整组题目结束。
5. **AI 通关复盘报告**：汇总正确率、掌握度、薄弱知识点、三句话总结与下一步建议，并结算经验值。
6. **AI 题目配图**：调用通义千问文生图模型为知识点生成配图，转存至腾讯云 COS，并配有每日额度与并发控制。
7. **微信静默登录与游客模式**：通过 `jscode2session` 完成静默登录，同时支持未登录体验核心答题流程；登录后可查看历史记录与累计经验值。
8. **异步出题任务**：出题请求通过异步任务执行，前端轮询任务状态，避免长耗时请求阻塞页面。

## 技术栈

| 层面 | 技术选型 |
| --- | --- |
| 小程序前端 | Taro 4.1 · React 18 · TypeScript · Sass |
| 后端服务 | Python 3.11+ · FastAPI · Pydantic v2 · Uvicorn · asyncio |
| AI 编排 | LangChain · LangGraph · langchain-openai |
| 大模型 | DeepSeek（出题、复盘报告） |
| 联网搜索 | Tavily（经 LangGraph ReAct Agent 调用） |
| RAG / 向量库 | Chroma · 阿里云百炼 `text-embedding-v4` |
| AI 配图 | 阿里云百炼 `qwen-image` · 腾讯云 COS |
| 数据存储 | MySQL 8.0（aiomysql 异步连接池） |
| 鉴权 | 微信 `jscode2session` + JWT |
| 测试 | pytest · pytest-asyncio |
| 部署 | Docker · 微信云托管（兼容其他容器平台） |

## 系统架构

```mermaid
flowchart LR
    A["微信小程序<br/>Taro + React + TypeScript"] -->|"REST / JWT"| B["FastAPI 后端"]
    B --> C["LangGraph<br/>ReAct Agent"]
    C --> D["Tavily<br/>联网搜索"]
    C --> E["DeepSeek<br/>出题 / 复盘"]
    B --> F["Chroma<br/>向量检索"]
    F --> G["百炼 Embedding"]
    B --> H["MySQL<br/>用户 / 题库 / 报告"]
    B --> I["腾讯云 COS<br/>配图存储"]
    B --> J["百炼文生图"]
    B --> K["微信登录接口"]
```

一次完整的出题与答题链路：

1. 前端提交主题、题目数量、可选文档 ID 与配图开关，创建异步出题任务。
2. 后端执行内容校验，并根据是否指定文档选择 RAG 检索或联网搜索补充上下文。
3. LangChain 调用 DeepSeek 生成结构化题目，后端校验并落库。
4. 如开启配图，后端调用文生图模型并将图片转存至 COS。
5. 前端轮询任务状态，拿到题库后进入闯关答题。
6. 答题完成后生成复盘报告，登录用户可积累经验值并回看历史记录。

## 目录结构

```text
knowflow/
├── backend/
│   ├── app/
│   │   ├── api/v1/routes/      # health / quiz / report / user / knowledge 路由
│   │   ├── core/               # 配置、鉴权、数据库、安全与异常处理
│   │   ├── llm/                # LangChain 链与结构化输出定义
│   │   ├── models/             # Pydantic 请求与响应模型
│   │   ├── prompts/            # 出题、复盘、RAG、搜索提示词
│   │   ├── repositories/       # MySQL 数据访问层
│   │   ├── services/           # 出题、RAG、搜索、配图、报告、用户等业务
│   │   ├── utils/              # 通用工具
│   │   └── main.py             # FastAPI 应用入口
│   ├── scripts/                # MySQL 初始化脚本
│   ├── tests/                  # pytest 单元与接口测试
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── config/                 # 开发 / 生产环境 API 地址
│   ├── src/
│   │   ├── pages/              # 首页、闯关、报告、个人中心、知识库
│   │   ├── services/api.ts     # 接口请求封装
│   │   ├── assets/             # 图标资源
│   │   ├── app.config.ts       # 页面与 tabBar 配置
│   │   └── app.ts
│   ├── project.config.json     # 微信开发者工具项目配置
│   └── package.json
└── docs/                       # 产品、技术、开发过程和用户系统文档
```

## 快速开始

### 前置要求

- Python 3.11+
- Node.js 18+（推荐 20+）
- MySQL 8.0+
- [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)

### 第三方服务凭证

| 凭证 | 是否必需 | 用途 |
| --- | --- | --- |
| [DeepSeek API Key](https://platform.deepseek.com/) | 必需 | AI 出题与复盘报告 |
| [Tavily API Key](https://tavily.com/) | 可选 | 联网搜索增强出题 |
| [阿里云百炼 API Key](https://bailian.console.aliyun.com/) | 可选 | 知识库 RAG 向量化与 AI 文生图 |
| [腾讯云 COS](https://console.cloud.tencent.com/cos) | 可选 | 持久化存储 AI 生成配图 |
| [微信小程序测试号](https://developers.weixin.qq.com/sandbox) | 可选 | 微信登录与真机调试 |

### 1. 启动后端

```bash
cd backend

# 创建并激活虚拟环境
python -m venv .venv
source .venv/bin/activate             # Windows PowerShell: .venv\Scripts\Activate.ps1
                                      # Windows Git Bash: source .venv/Scripts/activate

# 安装依赖（国内可追加 -i https://pypi.tuna.tsinghua.edu.cn/simple）
pip install -r requirements.txt

# 配置环境变量，至少填写 DEEPSEEK_API_KEY 和 MYSQL_PASSWORD
cp .env.example .env

# 启动服务
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

启动后访问 `http://localhost:8000/docs` 查看 FastAPI 交互式接口文档，访问 `http://localhost:8000/api/v1/health` 确认服务健康。

> `MYSQL_AUTO_INIT=true` 时，后端启动会自动创建数据库与 7 张业务表，无需手动建库建表。也可以执行 `python scripts/init_mysql.py` 手动初始化。

### 2. 启动小程序前端

```bash
cd frontend
npm install --legacy-peer-deps        # 国内可追加 --registry=https://registry.npmmirror.com
npm run dev:weapp                     # 编译到 dist/ 并进入监听模式
```

使用微信开发者工具导入 `frontend` 目录。`frontend/project.config.json` 中的 `miniprogramRoot` 已指向 `dist`，AppID 已写入项目配置；切换到其他小程序账号时替换为自己的 AppID。

本地联调需要在开发者工具「详情 → 本地设置」中勾选「不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书」，否则对 `localhost` 的请求会被拦截。

生产构建：

```bash
npm run build:weapp
```

构建前请修改 `frontend/config/prod.ts` 中的 `API_BASE_URL`，替换为实际部署的 HTTPS 后端域名，并在微信公众平台配置 request 合法域名。

### 3. 运行测试

```bash
cd backend
pytest
```

测试通过 Mock 隔离了大模型与外部第三方服务，不消耗 API 额度。

### 4. Docker 部署

`backend/Dockerfile` 已适配容器化部署，默认监听 80 端口，可通过 `PORT` 环境变量覆盖：

```bash
cd backend
docker build -t knowflow-backend .
docker run --rm -p 8000:80 --env-file .env knowflow-backend
```

部署到微信云托管或其他容器平台时，请通过平台的环境变量注入数据库密码、DeepSeek Key、百炼 Key、COS 密钥、微信 AppSecret 与 `JWT_SECRET`，不要把真实密钥写入仓库。正式发布还需完成小程序类目申请、ICP 备案与代码审核。

## 环境变量

完整配置项见 [`backend/.env.example`](./backend/.env.example)，核心变量如下：

| 变量 | 说明 |
| --- | --- |
| `DEEPSEEK_API_KEY` | DeepSeek API Key，出题与报告必需 |
| `MYSQL_HOST` / `MYSQL_PORT` / `MYSQL_USER` / `MYSQL_PASSWORD` | MySQL 连接配置 |
| `MYSQL_DATABASE` | 数据库名，默认 `knowflow` |
| `MYSQL_AUTO_INIT` | 是否在启动时自动建库建表，默认 `true` |
| `TAVILY_API_KEY` | 联网搜索，可选 |
| `DASHSCOPE_API_KEY` | 百炼 Embedding / 文生图，可选 |
| `COS_SECRET_ID` / `COS_SECRET_KEY` / `COS_BUCKET` | 腾讯云 COS 配图存储，可选 |
| `WECHAT_APP_ID` / `WECHAT_APP_SECRET` | 微信登录，可选 |
| `JWT_SECRET` | JWT 签名密钥，生产环境必须修改 |

## API 概览

所有接口统一使用 `/api/v1` 前缀，响应体为 `{ code, message, data }` 结构。

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/v1/health` | 健康检查 |
| POST | `/api/v1/quiz/generate` | 同步生成题库 |
| POST | `/api/v1/quiz/generate/async` | 创建异步出题任务 |
| GET | `/api/v1/quiz/task/{task_id}` | 查询出题任务状态 |
| POST | `/api/v1/report/generate` | 生成通关复盘报告 |
| POST | `/api/v1/user/login` | 微信 code 登录 |
| GET / PUT | `/api/v1/user/profile` | 获取 / 更新用户信息 |
| GET | `/api/v1/user/quizzes` | 获取历史闯关列表 |
| GET | `/api/v1/user/quizzes/{quiz_id}` | 获取历史闯关详情 |
| POST / GET | `/api/v1/knowledge/documents` | 上传 / 列出知识库文档 |
| GET / DELETE | `/api/v1/knowledge/documents/{doc_id}` | 查询文档状态 / 删除文档 |

## 项目文档

- [文档索引](./docs/README.md)
- [产品需求文档](./docs/产品需求文档.md)
- [技术方案文档](./docs/技术方案文档.md)
- [开发过程记录](./docs/开发过程记录.md)
- [用户系统设计](./docs/用户系统设计.md)
