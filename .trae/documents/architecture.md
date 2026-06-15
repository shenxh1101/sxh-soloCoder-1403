## 1. 架构设计

```mermaid
graph TD
    A["React SPA (单页应用)"] --> B["Zustand 状态管理"]
    B --> C["localStorage 持久化"]
    A --> D["React Router 路由"]
    A --> E["Tailwind CSS 样式"]
    A --> F["Lucide React 图标"]
```

纯前端架构，所有数据存储在浏览器 localStorage，无需后端服务。

## 2. 技术说明

- **前端框架**：React 18 + TypeScript 5
- **构建工具**：Vite 5
- **样式方案**：Tailwind CSS 3
- **状态管理**：Zustand 4
- **路由**：React Router DOM 6
- **图标库**：Lucide React
- **数据存储**：浏览器 localStorage（模拟后端）

## 3. 路由定义

| 路由 | 页面 | 说明 |
|-----|------|------|
| /login | LoginPage | 用户登录/角色选择 |
| /calendar | CalendarPage | 日历主页（默认页） |
| /approvals | ApprovalsPage | 审批列表（仅经理） |
| /my-bookings | MyBookingsPage | 我的预订 |
| /reports | ReportsPage | 利用率报告（仅经理） |

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    USER {
        string id PK
        string name
        string role "employee|manager"
        int consecutiveNoShows
        string restrictedUntil "ISO date, nullable"
    }
    ROOM {
        string id PK
        string name
        string size "small|medium|large"
        int capacity
        boolean hasProjector
        boolean hasWhiteboard
        boolean hasVideoConf
    }
    BOOKING {
        string id PK
        string roomId FK
        string userId FK
        string title
        string startTime "ISO datetime"
        string endTime "ISO datetime"
        int attendees
        boolean needsProjector
        boolean needsWhiteboard
        boolean needsVideoConf
        string status "pending|approved|rejected"
        boolean isRecurring
        string recurringGroupId
        boolean checkedIn
        boolean noShowRecorded
        string createdAt "ISO datetime"
    }
```

### 4.2 初始数据

5个会议室配置：
| ID | 名称 | 类型 | 容量 | 投影仪 | 白板 | 视频会议 |
|----|-----|------|-----|-------|-----|---------|
| R1 | 星辰厅 | large | 30 | ✓ | ✓ | ✓ |
| R2 | 云海厅 | large | 20 | ✓ | ✓ | ✓ |
| R3 | 松柏厅 | medium | 12 | ✓ | ✓ | ✗ |
| R4 | 竹韵厅 | medium | 10 | ✗ | ✓ | ✗ |
| R5 | 兰心厅 | small | 5 | ✗ | ✓ | ✗ |

预设用户：
- 张三（员工）、李四（员工）、王五（员工）
- 赵经理（经理）、钱经理（经理）

## 5. 工具函数模块

| 模块 | 文件 | 功能 |
|-----|------|------|
| 日期工具 | src/utils/dateUtils.ts | 时间格式化、30分钟步长、周计算 |
| 冲突检测 | src/utils/conflictUtils.ts | 时间冲突、容量校验、推荐备选 |
| 导出工具 | src/utils/exportUtils.ts | CSV生成、ICS日历文件生成 |
| 签到逻辑 | src/utils/checkInUtils.ts | 签到窗口判断、恶意预订检测 |
| 报告计算 | src/utils/reportUtils.ts | 周利用率百分比计算 |
