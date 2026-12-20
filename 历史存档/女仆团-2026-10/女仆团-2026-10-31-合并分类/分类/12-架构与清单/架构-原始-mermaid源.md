明白。以下是去掉图片（Mermaid图表本身已转为代码块形式保留），将纯文本解析部分全部标准化为 Markdown 代码块的完整版本。你可以直接全选复制，保存为 `ARCHITECTURE.md` 文档。

```markdown
# Agent-Native PC Architecture (Agent 原生电脑架构)

## 一、 宏观架构图：PC 物理层 vs Agent 控制层

```mermaid
graph TD
    subgraph PhysicalPC [🖥️ 真实物理电脑环境 (混沌/复杂)]
        direction TB
        WinSys[Windows 系统盘 C:\ (驱动/注册表/核心组件)]
        D_Drive[D:\ 数据盘 (项目/素材/备份)]
        E_Drive[E:\ 软件安装盘]
        EnvVars[环境变量 & 系统配置]
        ThirdParty[第三方软件 (Git, Node, Python...)]
    end

    subgraph ControlPlane [🛡️ Agent 控制平面 (GitHub 式管理架构)]
        direction TB
        
        %% 感知层
        subgraph SenseLayer [1. 环境感知层 (消除理想与现实的差异)]
            Probe[环境探测器 (Probe)]
            StateDoc[STATE.md (当前机器真实快照)]
            Fallback[降级策略 (如: pwsh 失败 -> cmd 失败 -> 报错停止)]
        end

        %% 网关层
        subgraph GatewayLayer [2. 执行网关层 (dsh-ops + 安全拦截)]
            dsh[dsh-ops 插件 (Bash优先/Rust工具)]
            SafeExec[safe_exec 统一入口]
            Policy[路径白名单 & 命令黑名单]
        end

        %% 逻辑层
        subgraph LogicLayer [3. Git 工作流管控 (逻辑仓库)]
            Issue[Issue: 需求收集]
            Branch[Branch: agent/task-x]
            Check[Check: 固定自动化脚本]
            PR[Merge to Main: 人类审批]
        end
    end

    %% 关系映射
    PhysicalPC -->|提供真实环境| SenseLayer
    Probe -->|探测现有路径/工具| PhysicalPC
    Agent((🤖 Agent)) -->|查询状态| StateDoc
    Agent -->|下发指令| SafeExec
    SafeExec -->|放行合法操作| dsh
    SafeExec -->|拦截危险操作| Policy
    dsh -->|实际执行| PhysicalPC
    
    dsh -->|产生改动| Branch
    Branch -->|运行| Check
    Check -->|全绿| PR
    PR -->|合并并更新| StateDoc
```

---

## 二、 核心痛点解决：“理想与本地不同”的感知与适配流

```mermaid
sequenceDiagram
    participant U as 人类/系统
    participant A as Agent
    participant P as 环境探测器
    participant S as safe_exec 网关
    participant PC as 物理电脑

    U->>A: 任务: 清理项目 X 的缓存目录
    A->>P: 询问: 当前电脑有 D 盘吗？Git 是什么版本？
    P->>PC: 执行只读探测 (Test-Path / which)
    PC-->>P: 返回真实状态 (无D盘，只有C和E；Git 2.4)
    P-->>A: 更新 STATE.md (标记当前环境特征)
    
    A->>A: 动态生成执行计划 (使用 E 盘路径, 降级使用兼容性代码)
    A->>S: 请求执行: safe_exec "rm -rf /e/project_x/cache"
    S->>S: 检查白名单 (E盘是否允许写入？允许)
    S->>S: 检查变量 (路径非空)
    S->>PC: 在 dsh-ops(Bash) 下真实执行
    PC-->>S: 返回成功
    S-->>A: 执行结果
    A->>U: 报告任务完成
```

---

## 三、 空间映射图：如何用 Git 逻辑管理物理 PC

```mermaid
graph LR
    subgraph Physical [物理硬盘布局]
        C[系统区 C:\]
        D[工作区 D:\Workspace]
        Cloud[同步区 OneDrive/坚果云]
    end

    subgraph Control [Agent GitHub式控制面]
        %% 只读区
        Protect[🚫 禁止触碰区\n(policies/deny-paths.txt)]
        
        %% 受控 Git 区
        Repo1[📦 repo: dotfiles\n(管理环境变量与配置)]
        Repo2[📦 repo: projects-x\n(管理代码与构建产物)]
        
        %% 收件箱区
        Inbox[📥 inbox: 临时文件与未分类草稿\n(定期由 Agent 整理入仓)]
    end

    C -.->|只读 & 严格拦截| Protect
    D -->|映射与软链接| Repo1
    D -->|映射与软链接| Repo2
    Cloud -->|双向同步| Inbox
    Cloud -->|双向同步| Repo2
    
    Protect -.->|规则下发| SafeExec((🛡️ safe_exec 拦截器))
    Repo1 -.->|状态验证| SafeExec
    Repo2 -.->|状态验证| SafeExec
```

---

## 四、 架构的落地扩展（四层体系完善）

为了让这个架构切实可行且“单人维护不地狱”，需要配置以下模块：

### 1. 感知层（消除理想与现实的差距）

不要给 Agent 写死规则，给 Agent 一个 `recon.sh` 或 `recon.ps1` 脚本。
每次会话启动或大任务开始前，Agent 必须运行它：

- 探测 CPU/内存/磁盘空间（够不够跑任务）。
- 探测关键工具（`git`, `dsh-ops`, `rg`, `fd`, `node` 是否在 PATH 里）。
- 探测关键路径是否存在。
- **输出结果**：写入 `.agent/STATE.md`。Agent 看着 `STATE.md` 来写命令。

### 2. 网关层（物理隔离）

这是 `dsh-ops` 发挥巨大价值的地方。

- **重写命令习惯**：Agent 的 Prompt 里写死：不要用 `ls`，用 `dsh-ops-file ls`；不要用 `powershell`，用 `bash`。
- **代理执行**：Agent 不直接和 OS 交互，一律由 `safe_exec` 解析，拦截所有 `\*`、`$VAR`（未判空）、越权路径。

### 3. Git 流程层（逻辑管控）

- **分支式工作区**：甚至可以在物理机上划出一个 `D:\Sandbox`。Agent 所有的代码编写、测试都在这里进行。
- **合并到主目录**：只有当 `check.sh` 通过，并且人类点了 approve，控制面的脚本才会把 `Sandbox` 里的代码 `rsync` 或 `git merge` 到真实的系统环境或工作目录里。

### 4. 宿主机的“白痴化”

为了对抗物理机带来的复杂性，控制面可以维护一个**宿主机的软链接池（Symlinks）**。
不管电脑底层是 C 盘还是 D 盘，在控制面的视角下，世界只有一个：

- `~/agent_ws/src` -> 真实指向 `D:\projects\xxx`
- `~/agent_ws/config` -> 真实指向 `C:\Users\name\.config`
  Agent 永远只对 `~/agent_ws` 操作，它不需要知道底层到底是什么盘符。

---

## 五、 最终落地建议：不要一次做完

这套架构看似庞大，但核心其实就是 **控制面（一套独立的管理脚本）** + **物理隔离（dsh-ops）** + **自适应状态（STATE.md）**。

**不要一上来就搞全面接管整个电脑。按这个顺序推进，避免维护地狱：**

1. **先做感知**：写个探测脚本，让 Agent 每次能知道现在到底在什么环境里。
2. **再做闸门**：强行把 `dsh-ops` 设为默认，并在启动脚本里封杀 pwsh 的危险 cmdlet。
3. **划定沙箱**：选定一个目录（比如 `D:\AgentWorkspace`），在这里部署完整的 Git 工作流。
4. **最后扩展**：等这一套在沙箱里跑得很稳了，再通过软链接、Git Hook 慢慢去接管你的 Dotfiles 甚至系统环境配置。

**核心哲学**
**人负责维护“控制面”的基础设施（dsh-ops, 白名单），Agent 负责在“自适应感知”下，在“约束区内”通过“Git 规范”进行安全的折腾。**



