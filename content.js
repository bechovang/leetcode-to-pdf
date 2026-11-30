/**
 * LeetCode to PDF — content script
 * Scrape đề bài (DOM trước, fallback __NEXT_DATA__), chèn nút Export to PDF.
 * Bấm nút → mở tab mới với trang in đẹp → tự gọi window.print().
 *
 * Phong cách UI: sakuga-vfx (finktheartist) — giấy trắng, mực tím lavender,
 * accent hồng, nét vẽ tay, squash-and-stretch khi tương tác.
 */

(function () {
  'use strict';

  if (window.__lcToPdfLoaded) return;
  window.__lcToPdfLoaded = true;

  /* ---------- Palette (theo --sk-* của sakuga-vfx) ---------- */
  const SK = {
    ink: '#2b2a4e',      // violet ink
    line: '#7c6fd0',     // lavender/violet line
    acc: '#ff5c8a',      // pink accent
    card: '#ffffff',
    soft: '#f4f2fb',     // lavender wash
  };

  /* ---------- Scrape ---------- */

  // Ưu tiên đọc __NEXT_DATA__ (ổn định, có HTML sạch + constraints + tags)
  function fromNextData() {
    const el = document.getElementById('__NEXT_DATA__');
    if (!el) return null;
    try {
      const data = JSON.parse(el.textContent);
      const q =
        data?.props?.pageProps?.dehydratedState?.queries
          ?.map((x) => x.state?.data?.question)
          .find((q) => q && q.content) ||
        data?.props?.pageProps?.question?.data?.question;
      if (!q || !q.content) return null;
      return {
        title: `${q.questionFrontendId}. ${q.title}`,
        difficulty: q.difficulty,
        tags: (q.topicTags || []).map((t) => t.name),
        html: q.content,
        url: location.href,
      };
    } catch {
      return null;
    }
  }

  // Fallback: đọc trực tiếp DOM
  function fromDom() {
    const descEl =
      document.querySelector('div[data-track-load="description_content"]') ||
      document.querySelector('[class*="content"][class*="_1lMA2"]') ||
      document.querySelector('.elfUWc');
    if (!descEl || descEl.innerText.trim().length < 40) return null;

    const h1 = document.querySelector('h1 a, div[class*="title"] a[href*="/problems/"]');
    const title = h1 ? h1.textContent.trim() : document.title.split(' - ')[0].trim();

    const diffEl = descEl.parentElement?.querySelector('button[class*="text-"], .mt-3 button');
    let difficulty = diffEl ? diffEl.textContent.trim() : '';
    if (!['Easy', 'Medium', 'Hard'].includes(difficulty)) difficulty = '';

    const tags = [...descEl.parentElement.querySelectorAll('a[href*="topics="] span')]
      .map((s) => s.textContent.trim())
      .filter(Boolean);

    return { title, difficulty, tags, html: descEl.innerHTML, url: location.href };
  }

  function scrape() {
    return fromNextData() || fromDom();
  }

  /* ---------- Build trang in ---------- */

  function esc(s) {
    return s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  }

  const DIFF_COLOR = { Easy: '#16a34a', Medium: '#e59700', Hard: '#e5484d' };

  function buildPrintHtml(data) {
    const diff = DIFF_COLOR[data.difficulty] ? data.difficulty : '';
    const badge = diff
      ? `<span class="badge" style="color:${DIFF_COLOR[diff]};border-color:${DIFF_COLOR[diff]}">${diff}</span>`
      : '';
    const tagsHtml = (data.tags || [])
      .map((t) => `<span class="tag">${esc(t)}</span>`)
      .join('');

    // 15 dòng kẻ ngang màu lavender cho vùng Approach
    const lines = Array.from({ length: 15 }, () => '<div class="line"></div>').join('');

    return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>${esc(data.title)}</title>
<style>
  /* margin nằm ở @page → áp dụng cho MỌI trang in, kể cả trang do ngắt giữa khối */
  @page { size: A4; margin: 25mm 25mm 22mm; }
  :root {
    --sk-ink: ${SK.ink};
    --sk-line: ${SK.line};
    --sk-acc: ${SK.acc};
    --sk-soft: ${SK.soft};
    --sk-card: ${SK.card};
  }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { background: #fff; color: var(--sk-ink); }
  body {
    font-family: 'Comic Sans MS', 'Segoe Print', Georgia, serif;
    font-size: 11pt; line-height: 1.55;
  }

  /* lề do @page lo, ở đây chỉ cần khoảng cách giữa các phần */
  .sheet-problem { padding-bottom: 12mm; }

  /* Trang solution: chảy LIỀN sau đề (không ép ngắt trang).
     Từng khung có break-inside: avoid → không vừa chỗ thì xuống trang nguyên vẹn */
  .sheet-solution { padding-bottom: 0; }

  /* nét viền vẽ tay: border-radius lệch tạo cảm giác nét cong thủ công */
  .sketch {
    border: 1.4pt solid var(--sk-ink);
    border-radius: 255px 15px 225px 15px / 15px 225px 15px 255px;
    background: var(--sk-card);
  }

  /* ----- Trang đề ----- */
  .qno {
    font-family: Arial, sans-serif; font-size: 9pt; letter-spacing: 3px;
    color: var(--sk-line); text-transform: uppercase; font-weight: 700;
  }
  h1 {
    font-size: 17.5pt; line-height: 1.3; margin: 2mm 0 3mm;
    color: var(--sk-ink);
  }
  h1::after {
    content: ''; display: block; width: 34mm; height: 1.6pt;
    background: var(--sk-acc); border-radius: 2pt; margin-top: 2.5mm;
  }
  .meta { margin-bottom: 5mm; }
  .badge {
    display: inline-block; font-family: Arial, sans-serif; font-size: 8pt;
    font-weight: 700; border: 1pt solid #ccc; border-radius: 3mm;
    padding: 0.8mm 3.5mm; margin-right: 2mm;
  }
  .tag {
    display: inline-block; font-family: Arial, sans-serif; font-size: 8pt;
    border: 0.7pt solid var(--sk-line); border-radius: 3mm;
    padding: 0.8mm 3mm; margin-right: 2mm; color: var(--sk-line);
    background: var(--sk-soft);
  }
  .desc { border-top: 1.2pt solid var(--sk-ink); padding-top: 5mm; }
  .desc p { margin: 2.5mm 0; }
  .desc pre {
    background: var(--sk-soft); border: 0.6pt solid var(--sk-line);
    border-radius: 2mm; padding: 3mm 4mm; margin: 3mm 0;
    font-family: 'Consolas', 'Courier New', monospace;
    font-size: 9.5pt; line-height: 1.45;
    white-space: pre-wrap; word-break: break-word;
  }
  .desc code {
    font-family: 'Consolas', 'Courier New', monospace; font-size: 9.5pt;
    background: var(--sk-soft); padding: 0 1mm; border-radius: 1mm;
    color: var(--sk-ink);
  }
  .desc pre code { background: none; padding: 0; }
  .desc strong { font-weight: bold; }
  .desc em { font-style: italic; }
  .desc ul, .desc ol { margin: 2.5mm 0 2.5mm 7mm; }
  .desc li { margin: 1mm 0; }
  .desc img { max-width: 85%; }
  .desc hr { border: none; border-top: 0.7pt dashed var(--sk-line); margin: 4mm 0; }
  .desc a { color: var(--sk-ink); text-decoration: none; }
  .desc table { border-collapse: collapse; margin: 3mm 0; font-size: 10pt; }
  .desc td, .desc th { border: 0.6pt solid var(--sk-line); padding: 1.5mm 3mm; }

  /* ----- Trang solution ----- */
  .sol-title {
    font-family: Arial, sans-serif; font-size: 13pt; font-weight: 700;
    letter-spacing: 2px; text-transform: uppercase; color: var(--sk-ink);
    margin: 12mm 0 2mm; break-inside: avoid;
  }
  .sol-sub {
    font-family: Arial, sans-serif; font-size: 9pt; color: var(--sk-line);
    margin-bottom: 6mm;
  }
  .frame-label {
    font-family: Arial, sans-serif; font-size: 10pt; font-weight: 700;
    letter-spacing: 1.5px; text-transform: uppercase; color: var(--sk-ink);
    display: inline-block; margin-bottom: 2.5mm; position: relative;
  }
  .frame-label::after {
    content: ''; position: absolute; left: 0; right: -2mm; bottom: -1.2mm;
    height: 1.2pt; background: var(--sk-acc); border-radius: 2pt;
  }

  .approach { padding: 4mm 6mm 5mm; margin-bottom: 7mm; break-inside: avoid; }
  .approach .line {
    height: 8.5mm; border-bottom: 0.5pt solid var(--sk-line);
  }

  .complexity-row { display: flex; gap: 7mm; margin-bottom: 7mm; break-inside: avoid; }
  .complexity-row .frame { flex: 1; padding: 3.5mm 5mm 4mm; min-height: 22mm; }
  .complexity-row .hint {
    font-family: Arial, sans-serif; font-size: 8pt; color: #b0aed0; margin-top: 1mm;
  }

  .code-wrap { break-inside: avoid; display: flex; flex-direction: column; }
  .code-wrap .frame-label { flex-shrink: 0; }
  .code-frame {
    height: 115mm;         /* để trắng hoàn toàn, khung nguyên vẹn nhờ break-inside: avoid */
    background:
      linear-gradient(var(--sk-acc), var(--sk-acc)) top left / 8mm 1.2pt no-repeat,
      linear-gradient(var(--sk-acc), var(--sk-acc)) bottom right / 8mm 1.2pt no-repeat;
    background-origin: border-box;
  }
</style>
</head>
<body>

  <div class="sheet-problem">
    <div class="qno">LeetCode &nbsp;·&nbsp; Problem Statement</div>
    <h1>${esc(data.title)}</h1>
    <div class="meta">${badge}${tagsHtml}</div>
    <div class="desc">${data.html}</div>
  </div>

  <div class="sheet-solution">
    <div class="sol-title">My Solution</div>
    <div class="sol-sub">${esc(data.title)}</div>

    <div class="frame-label">Approach</div>
    <div class="sketch approach">${lines}</div>

    <div class="complexity-row">
      <div class="sketch frame">
        <div class="frame-label">Time</div>
        <div class="hint">e.g. O(n log n)</div>
      </div>
      <div class="sketch frame">
        <div class="frame-label">Space</div>
        <div class="hint">e.g. O(n)</div>
      </div>
    </div>

    <div class="code-wrap">
      <div class="frame-label">Code</div>
      <div class="sketch code-frame"></div>
    </div>
  </div>

</body>
</html>`;
  }

  /* ---------- Nút bấm (sakuga: minimal at rest, sống động khi hover) ---------- */

  function createButton() {
    const btn = document.createElement('button');
    btn.id = 'lc-to-pdf-btn';
    btn.innerHTML = `<span class="lc-pdf-ico">📄</span><span class="lc-pdf-txt">Export to PDF</span>`;
    const style = document.createElement('style');
    style.textContent = `
      #lc-to-pdf-btn {
        position: fixed; right: 20px; bottom: 20px; z-index: 99999;
        display: inline-flex; align-items: center; gap: 8px;
        background: ${SK.card}; color: ${SK.ink}; cursor: pointer;
        border: 2px solid ${SK.ink};
        border-radius: 255px 15px 225px 15px / 15px 225px 15px 255px;
        padding: 10px 18px;
        font-family: system-ui, sans-serif; font-size: 13px; font-weight: 700;
        box-shadow: 2px 3px 0 ${SK.line};
        transition: transform 0.12s cubic-bezier(0.34, 1.8, 0.64, 1), box-shadow 0.12s;
      }
      #lc-to-pdf-btn:hover {
        transform: scale(1.06) rotate(-1deg);         /* squash & stretch nhẹ */
        box-shadow: 3px 5px 0 ${SK.acc};
      }
      #lc-to-pdf-btn:active { transform: scale(0.95); }
      #lc-to-pdf-btn .lc-pdf-ico { font-size: 15px; }
      #lc-to-pdf-btn.loading { pointer-events: none; opacity: 0.75; }
      #lc-to-pdf-btn.loading .lc-pdf-txt::after {
        content: '…'; animation: lc-dots 0.9s steps(4) infinite;
      }
      @keyframes lc-dots { 0% { content: ''; } 25% { content: '.'; } 50% { content: '..'; } 75% { content: '...'; } }
    `;
    document.head.appendChild(style);

    btn.addEventListener('click', () => {
      btn.classList.add('loading');
      // nhường frame cho UI cập nhật chữ "Loading…" trước khi scrape
      setTimeout(() => {
        const data = scrape();
        btn.classList.remove('loading');
        if (!data) {
          alert('Không đọc được đề bài. Hãy chắc chắn trang đã load xong phần Description.');
          return;
        }
        const w = window.open('', '_blank');
        if (!w) {
          alert('Trình duyệt chặn popup. Hãy cho phép popup cho leetcode.com.');
          return;
        }
        const html = buildPrintHtml(data);
        w.document.open();
        w.document.write(html);
        w.document.close();
        let printed = false;
        const doPrint = () => {
          if (printed) return;
          printed = true;
          try { w.print(); } catch {}
        };
        w.addEventListener('load', () => setTimeout(doPrint, 300));
        setTimeout(doPrint, 900); // dự phòng nếu load event đã bắn trước
      }, 30);
    });
    document.body.appendChild(btn);
  }

  // Chờ React render xong phần description rồi mới chèn nút
  function waitForPage(attempt = 0) {
    if (document.getElementById('lc-to-pdf-btn')) return;
    if (document.querySelector('div[data-track-load="description_content"], [class*="_1lMA2"]') || attempt > 20) {
      createButton();
    } else {
      setTimeout(() => waitForPage(attempt + 1), 500);
    }
  }

  waitForPage();

  // hook test (vô hại trên production, dùng để render preview ngoài LeetCode)
  window.__lcToPdf = { scrape, buildPrintHtml };
})();
