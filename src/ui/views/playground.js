/**
 * 練習場：自由寫 SQL，可以修改資料；按「重置資料庫」還原。
 */
import { h, icon, clear, toast } from '../dom.js';
import { workspace, runSql } from '../../core/sqlEngine.js';
import { createSqlEditor, hintTables } from '../components/sqlEditor.js';
import { resultView } from '../components/resultTable.js';
import { exerciseCard } from '../components/exerciseCard.js';
import { ecommerceAdvanced as practiceCases } from '../../../content/practice/ecommerce-advanced.js';

const DEFAULT_SQL = '-- 自由練習區：可以寫任何 SQL，包括 INSERT / UPDATE / DELETE\n-- 弄亂了按右上角「重置資料庫」即可還原\nSELECT *\nFROM orders\nLIMIT 10;';

export async function renderPlayground(app) {
  const course = await app.getCourse();
  const dataset = course.dataset;
  const pending = app.takePlaygroundSql();
  const initial = pending ?? app.prefs.get('playgroundSql') ?? DEFAULT_SQL;

  const output = h('div', { class: 'pg-output' }, h('div', { class: 'result-empty' }, '按「執行」或 Ctrl + Enter 查看結果。'));
  const editorHost = h('div', { class: 'editor-host' });
  const sandbox = h('section', { class: 'pg-panel' });
  const practicePanel = h('section', { class: 'pg-panel', hidden: true });
  const questionSelect = h('select', { class: 'pg-select', 'aria-label': '選擇題目' });
  const questionHost = h('div', { class: 'pg-question' });

  function showQuestion() {
    clear(questionHost);
    const index = Number(questionSelect.value);
    const item = practiceCases[index];
    if (!item) return questionHost.append(h('p', { class: 'muted' }, '目前沒有職場 SQL 題目。'));
    questionHost.append(
      h('p', { class: 'pg-question-meta' }, `獨立職場題庫 · 難度 ${item.difficulty} / 3 · 使用 SQL 基礎課程資料表`),
      exerciseCard(app, { course, exercise: item, index, practice: true }).el);
    requestAnimationFrame(() => questionHost.querySelector('.CodeMirror')?.CodeMirror?.refresh());
  }
  questionSelect.addEventListener('change', showQuestion);
  const modes = h('div', { class: 'pg-modes', role: 'group', 'aria-label': '練習模式' });
  for (const [label, panel] of [['自由 SQL 沙盒', sandbox], ['職場 SQL 題庫', practicePanel]]) {
    const button = h('button', { type: 'button', class: 'btn btn-secondary', 'aria-pressed': panel === sandbox ? 'true' : 'false', onclick: () => {
      sandbox.hidden = panel !== sandbox;
      practicePanel.hidden = panel !== practicePanel;
      modes.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
      requestAnimationFrame(() => (panel === sandbox ? editorHost : questionHost).querySelector('.CodeMirror')?.CodeMirror?.refresh());
    } }, label);
    modes.append(button);
  }

  const run = () => {
    const sql = editor.getValue();
    clear(output);
    if (!sql.trim()) return;
    const r = runSql(workspace(dataset), sql);
    output.append(resultView(r, { title: '結果', maxRows: 500 }));
    if (r.ok && r.results.length > 1) output.prepend(h('p', { class: 'muted' }, `共執行 ${r.results.length} 個查詢，顯示最後一個的結果。`));
  };
  const resetBox = h('span', { class: 'inline-confirm', hidden: true },
    h('span', {}, '確定要還原所有資料？'),
    h('button', { class: 'btn btn-danger btn-sm', type: 'button', onclick: () => {
      workspace(dataset, { reset: true });
      resetBox.hidden = true;
      toast('資料庫已還原成初始狀態');
    } }, '還原'),
    h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: () => { resetBox.hidden = true; } }, '取消'));

  const view = h('div', { class: 'page page-playground' },
    h('header', { class: 'page-head' },
      h('div', {},
        h('h1', {}, '練習場'),
        h('p', { class: 'muted' }, '沙盒資料庫會保留你的修改（重新整理頁面後還原）。職場題庫每次使用獨立資料庫批改，不受沙盒影響。')),
      h('div', { class: 'page-head-actions' },
        h('button', { class: 'btn btn-ghost', type: 'button', onclick: () => app.openSchema() }, icon('db'), h('span', {}, '資料表')),
        h('button', { class: 'btn btn-ghost', type: 'button', onclick: () => { resetBox.hidden = false; } }, icon('reset'), h('span', {}, '重置資料庫')),
        resetBox)),
    modes,
    sandbox,
    practicePanel);
  sandbox.append(h('div', { class: 'editor-frame card' },
      editorHost,
      h('div', { class: 'editor-toolbar' },
        h('button', { class: 'btn btn-primary', type: 'button', onclick: run }, icon('play'), h('span', {}, '執行')),
        h('span', { class: 'kbd-hint' }, 'Ctrl + Enter 執行 · Ctrl + Space 自動完成'))), output);
  practicePanel.append(
    h('p', { class: 'muted' }, '獨立職場情境題，不重複課程原題。自動批改只檢查 SQL 結果與寫法限制，不評估業務解讀或交付品質；作答與提示只在目前頁面保留，切換題目或重新整理後重置，不計入課程進度。'),
    h('div', { class: 'pg-pickers' },
      h('label', {}, '題目 ', questionSelect)), questionHost);
  practiceCases.forEach((item, index) => questionSelect.append(h('option', { value: String(index) }, `${index + 1}. ${item.title}`)));
  questionSelect.disabled = !practiceCases.length;
  showQuestion();

  const editor = createSqlEditor(editorHost, {
    value: initial,
    tables: hintTables(dataset),
    onRun: run,
    minLines: 10,
    onChange: (v) => app.prefs.set('playgroundSql', v),
  });
  requestAnimationFrame(() => { editor.refresh(); editor.focus(); if (pending) run(); });
  return view;
}
