/**
 * 影子探针 · hint 半wrapper（2026-09-30 · 谷段第3批 · 长）
 * 目的：**不重启**验证「persona 折叠静态段」场景下，apply() 挂的半wrapper
 *       会把 `maid-agent-team:hint` 段补回；段在场时**不重复**（幂等）。
 * 口径：只读插件源码＋构造假 ctx；不写真实台账（走临时路径）。
 */
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dir = mkdtempSync(join(tmpdir(), 'hint-probe-'));
process.env.MAID_TEAM_LEDGER_PATH = join(dir, 'ledger.md');

const PLUGIN = 'file:///E:/Dev/DSH-Plugins/maid-agent-team-dsh/lib/index.js';
const { apply } = await import(PLUGIN);

/** 造 ctx：assemble 返回「被折叠后的组装体」（sections 里没有 hint 段） */
function fakeCtx(foldedSections) {
  const registered = [];
  const ctx = {
    logger: { info() {}, warn() {} },
    systemPrompt: {
      section: (o) => registered.push(o),
      assemble: async () => ({ sections: foldedSections.slice() }),
    },
    tools: { register: (t) => {} },
  };
  return { ctx, registered };
}

// 用例 A：折叠 ⇒ 应补回 1 段
const a = fakeCtx([{ name: 'system-persona', order: 0, text: '…' }]);
apply(a.ctx, { handoff: { dryRun: true } });
const asmA = await a.ctx.systemPrompt.assemble();
const namesA = asmA.sections.map((s) => s.name);

// 用例 B：已在场 ⇒ 不重复（幂等）
const b = fakeCtx([{ name: 'maid-agent-team:hint', order: -8, text: '原段' }]);
apply(b.ctx, { handoff: { dryRun: true } });
const asmB = await b.ctx.systemPrompt.assemble();
const namesB = asmB.sections.map((s) => s.name);

const hintA = asmA.sections.filter((s) => s.name === 'maid-agent-team:hint');
const hintB = asmB.sections.filter((s) => s.name === 'maid-agent-team:hint');
const ok = hintA.length === 1 && hintA[0].order === -8 && hintA[0].text.length > 0 && hintB.length === 1;
console.log(JSON.stringify({
  caseA_names: namesA,
  caseA_hint_count: hintA.length,
  caseA_hint_order: hintA[0] ? hintA[0].order : null,
  caseA_hint_text_has_skills: hintA[0] ? hintA[0].text.includes('skills') : false,
  caseB_names: namesB,
  caseB_hint_count: hintB.length,
  pass: ok,
}, null, 2));
process.exit(ok ? 0 : 1);
