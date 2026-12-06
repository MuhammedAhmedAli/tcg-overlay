/* Fusion title template generator.
 * Measures the rendered overlay (1920x1080 stage) and writes a DaVinci Resolve
 * Fusion .setting: a MacroOperator whose Inspector exposes every name, number,
 * attack and image, with the current overlay as the defaults.
 * Exposes window.TCGFusion = { measure(stage), build(layout, opts) }. */
(function () {
  const W = 1920, H = 1080;

  /* ---------- measuring the DOM ---------- */
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 1;
  const cx = canvas.getContext('2d', { willReadFrequently: true });
  function rgba(css) {
    if (!css || css === 'transparent') return [0, 0, 0, 0];
    cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = css; cx.fillRect(0, 0, 1, 1);
    const d = cx.getImageData(0, 0, 1, 1).data;
    return [d[0] / 255, d[1] / 255, d[2] / 255, d[3] / 255];
  }
  function measure(stage) {
    const sr = stage.getBoundingClientRect(), k = sr.width / W;
    const box = el => { const r = el.getBoundingClientRect(); return { x: (r.left - sr.left) / k, y: (r.top - sr.top) / k, w: r.width / k, h: r.height / k }; };
    const fill = el => rgba(getComputedStyle(el).backgroundColor);
    const rule = (el, side) => { const cs = getComputedStyle(el), b = box(el), t = Math.max(2, parseFloat(cs['border' + side + 'Width']) || 0);
      return { x: b.x, y: side === 'Top' ? b.y : b.y + b.h - t, w: b.w, h: t, c: rgba(cs['border' + side + 'Color']) }; };
    const text = el => {
      const cs = getComputedStyle(el), b = box(el), rg = document.createRange(); rg.selectNodeContents(el);
      const r = rg.getBoundingClientRect(), t = { x: (r.left - sr.left) / k, y: (r.top - sr.top) / k, w: r.width / k, h: r.height / k };
      let anchor = 0, ax = t.x + t.w / 2;
      if (Math.abs(t.x - b.x) < 2 && t.w < b.w - 4) { anchor = -1; ax = t.x; }
      else if (Math.abs(t.x + t.w - (b.x + b.w)) < 2 && t.w < b.w - 4) { anchor = 1; ax = t.x + t.w; }
      else if (cs.textAlign === 'right' || cs.justifyContent === 'flex-end') { anchor = 1; ax = t.x + t.w; }
      else if (t.w >= b.w - 4 && cs.textAlign !== 'center' && getComputedStyle(el).display !== 'grid') { anchor = -1; ax = t.x; }
      const fam = cs.fontFamily.split(',')[0].replace(/["']/g, '').trim();
      return { x: ax, y: t.y + t.h / 2, anchor, px: parseFloat(cs.fontSize), fam, wt: +cs.fontWeight, upper: cs.textTransform === 'uppercase',
        c: rgba(cs.color), text: el.textContent.trim(), w: t.w };
    };
    const q = (root, s) => root.querySelector(s), qa = (root, s) => [...root.querySelectorAll(s)];
    // an icon row: first icon's left edge, centre line, diameter and pitch
    const eg = el => { const es = el ? qa(el, '.e') : []; if (!es.length) return null; const a = box(es[0]);
      return { x: a.x, cy: a.y + a.h / 2, d: a.w, step: es[1] ? box(es[1]).x - a.x : a.w + 4 }; };
    const L = { panels: [] };
    ['l', 'r'].forEach(side => {
      const pn = q(stage, '.pn.' + side), pz = q(stage, '.pz.' + side), P = {};
      P.bg = { ...box(pn), c: fill(pn) };
      const hd = q(pn, '.hd'), cc = q(hd, '.cc'), sc = q(hd, '.sc');
      P.hd = { ...box(hd), c: fill(hd) }; P.cc = { ...box(cc), c: fill(cc) };
      const ccb = box(cc); P.ccBar = { x: ccb.x, y: ccb.y + ccb.h - 4, w: ccb.w, h: 4 };
      P.sc = { ...box(sc), c: fill(sc) };
      P.code = text(q(cc, 'b')); P.record = text(q(cc, 'small')); P.name = text(q(hd, '.nm')); P.score = text(sc);
      const an = q(pn, '.an'); P.aname = text(q(an, 'span')); const tool = q(an, '.tool'); P.atool = tool ? text(tool) : null;
      const ai = q(pn, '.ai'); P.ai = { ...box(ai), c: fill(ai) };
      const st = q(ai, '.s'); P.astatus = st ? { ...box(st), c: fill(st), t: text(st) } : null;
      const ea = q(ai, '.ea'); P.aenergy = ea ? { ...box(ea), c: fill(ea), t: text(ea), g: eg(ea), pad: parseFloat(getComputedStyle(ea).paddingLeft) } : null;
      const hpw = q(pn, '.hpw:not(.sm)'); P.ahp = { track: { ...box(q(hpw, '.hp')), c: fill(q(hpw, '.hp')) }, text: text(q(hpw, '.hpn')) };
      P.mvRule = rule(q(pn, '.mv'), 'Top');
      P.moves = qa(pn, '.mv .mr').slice(0, 2).map(mr => ({ rule: rule(mr, 'Bottom'), cost: { ...box(q(mr, '.cost')), t: text(q(mr, '.cost')), g: eg(q(mr, '.cost')) }, name: text(q(mr, '.mn')), dmg: text(q(mr, '.dm')) }));
      P.bnRule = rule(q(pn, '.bn'), 'Top');
      P.bench = qa(pn, '.bn .br').map(br => {
        const bt = q(br, '.bt'), hs = q(br, '.hpw.sm'), e = q(bt, '.ea');
        return { rule: rule(br, 'Bottom'), bt: { ...box(bt), c: fill(bt) }, name: text(q(br, '.bnm')),
          energy: e ? { ...box(e), c: fill(e), t: text(e), g: eg(e), pad: parseFloat(getComputedStyle(e).paddingLeft) } : null,
          moves: qa(br, '.bmr').slice(0, 2).map(m => ({ cost: { ...box(q(m, '.cost')), t: text(q(m, '.cost')), g: eg(q(m, '.cost')) }, name: text(q(m, '.mn')), dmg: text(q(m, '.dm')) })),
          hp: { track: { ...box(q(hs, '.hp')), c: fill(q(hs, '.hp')) }, text: text(q(hs, '.hpn')) } };
      });
      const tu = q(pn, '.tu'); P.tuRule = rule(tu, 'Top'); P.turn = qa(tu, 'span').map(text);
      P.pz = { ...box(pz), c: fill(pz) }; const cs = getComputedStyle(stage);
      P.pips = qa(pz, 'i').map(i => ({ ...box(i), top: rgba(cs.getPropertyValue('--color-prize')), on: rgba(cs.getPropertyValue('--color-on-band')), off: rgba(cs.getPropertyValue('--color-rule')) }));
      L.panels.push(P);
    });
    const ttl = q(stage, '.ttl'), rd = q(stage, '.rd'), tm = q(rd, 'span');
    L.title = { ...box(ttl), c: fill(ttl), t: text(ttl) }; L.round = { ...box(rd), c: fill(rd), t: text(q(rd, 'b')) };
    L.clock = { ...box(tm), c: fill(tm), t: text(tm) };
    L.colors = { ink: rgba(getComputedStyle(stage).getPropertyValue('--color-ink')), warn: rgba(getComputedStyle(stage).getPropertyValue('--color-warn')), err: rgba(getComputedStyle(stage).getPropertyValue('--color-error')), muted: rgba(getComputedStyle(stage).getPropertyValue('--color-rule-2')),
      prize: rgba(getComputedStyle(stage).getPropertyValue('--color-ability')), onBand: rgba(getComputedStyle(stage).getPropertyValue('--color-on-band')),
      types: 'grwlpfdmcn'.split('').map(t => rgba(getComputedStyle(stage).getPropertyValue('--t-' + t))), glyph: rgba(getComputedStyle(stage).getPropertyValue('--color-dark')) };
    return L;
  }

  /* artwork window of a standard card, as fractions of the card: centre x, centre y from the top, width, height */
  const ART = { x: 0.5, y: 0.285, w: 0.83, h: 0.36 };

  /* ---------- writing Lua ---------- */
  const num = v => { const n = Math.round(v * 1e6) / 1e6; return String(Object.is(n, -0) ? 0 : n); };
  const str = s => '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r?\n/g, '\\n') + '"';
  const val = v => typeof v === 'string' ? str(v) : Array.isArray(v) ? '{ ' + v.map(num).join(', ') + ' }' : num(v);
  const inputs = o => Object.entries(o).filter(([, v]) => v !== undefined).map(([k, v]) => {
    if (v && v.expr) return `\t\t\t\t\t\t${k} = Input { Expression = ${str(v.expr)}, },`;
    if (v && v.src) return `\t\t\t\t\t\t${k} = Input { SourceOp = ${str(v.src)}, Source = ${str(v.out || 'Output')}, },`;
    return `\t\t\t\t\t\t${k} = Input { Value = ${val(v)}, },`;
  }).join('\n');

  const FONT = (fam, wt) => {
    const s = { 400: 'Regular', 500: 'Medium', 600: 'SemiBold', 700: 'Bold', 800: 'ExtraBold' }[wt] || 'Regular';
    return [fam, s];
  };

  function build(L, opts = {}) {
    const nodes = [], chain = [], pub = [], ctl = [];
    // part: 'all' or one stackable piece; side: 0 left, 1 right (per-side pieces)
    const part = opts.part || 'all', has = (g) => part === 'all' || part === g;
    const PG = (pg) => part === 'all' ? pg : 'Controls';
    let n = 0, row = 0;
    const pos = () => { n++; return [Math.floor(n / 40) * 110, (n % 40) * 33]; };
    const cxN = (x) => x / W, cyN = (y) => 1 - y / H;
    const add = (name, type, ins, extra = '') => { const [px, py] = pos(); nodes.push(`\t\t\t\t${name} = ${type} {\n\t\t\t\t\tNameSet = true,\n\t\t\t\t\tInputs = {\n${inputs(ins)}\n\t\t\t\t\t},\n\t\t\t\t\tViewInfo = OperatorInfo { Pos = { ${px}, ${py} } },${extra}\n\t\t\t\t},`); };
    const merge = (fg, o = {}) => chain.push({ fg, ...o });
    const ctrl = (id, def) => { ctl.push({ id, ...def, page: def.page && PG(def.page) }); };
    const expose = (op, src, name, page, extra = {}) => pub.push({ op, src, name, page: PG(page), ...extra });

    // a solid pixel-sized block; colour may be an array or {r,g,b} expressions
    const rect = (name, b, c, o = {}) => {
      const col = Array.isArray(c) ? { TopLeftRed: c[0], TopLeftGreen: c[1], TopLeftBlue: c[2], TopLeftAlpha: c[3] ?? 1 } : c;
      if (o.round) add(name + 'Round', 'EllipseMask', { Width: 1, Height: 1, Center: [0.5, 0.5] });
      add(name, 'Background', { UseFrameFormatSettings: 0, Width: o.wExpr ? { expr: o.wExpr } : Math.max(1, Math.round(b.w)), Height: Math.max(1, Math.round(b.h)), ...col, EffectMask: o.round ? { src: name + 'Round', out: 'Mask' } : undefined });
      merge(name, { center: o.centerExpr ? { expr: o.centerExpr } : [cxN(b.x + b.w / 2), cyN(b.y + b.h / 2)], px: true, blend: o.blend });
    };
    const text = (name, t, o = {}) => {
      const [font, style] = t.fam === 'TCG Energy' ? ['TCG Energy', 'Regular'] : FONT(t.fam, t.wt);
      let value = String(o.value ?? t.text); if (t.upper) value = value.toUpperCase();
      const c = o.color || { Red1: t.c[0], Green1: t.c[1], Blue1: t.c[2] };
      add(name, 'TextPlus', { GlobalOut: 99999, UseFrameFormatSettings: 1, Width: W, Height: H,
        StyledText: o.expr ? { expr: o.expr } : value, Font: font, Style: style,
        Size: o.fixed ? num(t.px / W) : { expr: `${num(t.px / W)}*Ctl.TextScale` }, Center: o.centerExpr ? { expr: o.centerExpr } : [cxN(t.x), cyN(t.y)],
        HorizontalLeftCenterRight: t.anchor, VerticalTopCenterBottom: 0, HorizontalJustificationNew: 3, VerticalJustificationNew: 3, ...c });
      merge(name, { blend: o.blend });
      if (o.label) expose(name, 'StyledText', o.label, o.page);
    };
    const hpBar = (id, tr, txt, hpC, maxC, page, label, defs, blend) => {
      ctrl(hpC, { name: label + ' HP', type: 'slider', def: defs.hp, max: 340, int: true, page });
      ctrl(maxC, { name: label + ' max HP', type: 'slider', def: defs.max, max: 340, int: true, page });
      // the number is right-aligned after the bar: a bigger Text size takes its extra width from the bar
      const tw = `max(1, floor(${num(tr.w)} - (Ctl.TextScale - 1)*${num(txt.w || 60)}))`;
      rect(id + 'Track', tr, tr.c, { blend, wExpr: tw, centerExpr: `Point((${num(tr.x)} + ${id}Track.Width/2)/${W}, ${num(cyN(tr.y + tr.h / 2))})` });
      const r = `min(1, max(0, Ctl.${hpC}/max(1, Ctl.${maxC})))`, K = L.colors;
      const ce = (i) => `iif(${r} > 0.5, ${num(K.ink[i])}, iif(${r} > 0.25, ${num(K.warn[i])}, ${num(K.err[i])}))`;
      rect(id + 'Fill', tr, { TopLeftRed: { expr: ce(0) }, TopLeftGreen: { expr: ce(1) }, TopLeftBlue: { expr: ce(2) }, TopLeftAlpha: 1 },
        { wExpr: `max(1, floor(${id}Track.Width*${r}))`, centerExpr: `Point((${num(tr.x)} + ${id}Fill.Width/2)/${W}, ${num(cyN(tr.y + tr.h / 2))})`, blend: `${blend || 1}*iif(Ctl.${hpC} > 0, 1, 0)` });
      text(id + 'Text', txt, { expr: `Text(floor(Ctl.${hpC}).."/"..floor(Ctl.${maxC}))` , blend });
    };
    /* energy icons: the typed text ("R P C") becomes coloured circles with the symbol from the TCG Energy font.
       Anything that isn't single letters (such as "Ability") is shown as plain text instead. */
    const ORDER = 'GRWLPFDMCN';
    const eGeo = (cost, sibs, d) => {
      if (cost.g) return cost.g;
      const o = sibs.map(m => m.cost.g).find(Boolean);
      return { x: cost.x, cy: cost.y + cost.h / 2, d: o ? o.d : d, step: o ? o.step : d + 4 };
    };
    const energy = (id, t, g, slots, o) => {
      const { label, page, value, bg, ab } = o, B0 = o.blend || '1', B = ab ? `${B0}*(1 - Ctl.${ab.ctl})` : B0;
      // Lua that reads the typed text: ok (all single energy letters), n (how many), r (type index of slot K, 1-based in ORDER)
      const parse = K => `local v = ${id}Txt.StyledText\nif type(v) ~= "string" then v = v and v.Value end\nlocal ok, n, r = true, 0, 0\nfor w in tostring(v or ""):gmatch("%S+") do n = n + 1\nlocal f = #w == 1 and ("${ORDER}"):find(w:upper(), 1, true)\nif not f then ok = false end\nif n == ${K} then r = f or 0 end end\nif not ok then r = 0 end`;
      if (bg) { // backing strip sized to the number of icons
        add(id + 'Bg', 'Background', { UseFrameFormatSettings: 0, Height: Math.max(1, Math.round(bg.h)), TopLeftRed: bg.c[0], TopLeftGreen: bg.c[1], TopLeftBlue: bg.c[2], TopLeftAlpha: bg.c[3] ?? 1,
          Width: { expr: `:${parse(0)}\nif not ok then return ${Math.round(bg.w)} end\nreturn math.floor(${num(2 * bg.pad + g.d)} + (math.max(1, math.min(n, ${slots})) - 1)*${num(g.step)} + 0.5)` } });
        merge(id + 'Bg', { center: { expr: `Point((${num(bg.x)} + ${id}Bg.Width/2)/${W}, ${num(cyN(bg.y + bg.h / 2))})` }, px: true,
          blend: `:${parse(0)}\nif ok and n == 0 then return 0 end\nreturn ${B}` });
      }
      text(id + 'Txt', t, { label, page, value, blend: `:${parse(0)}\nif ok then return 0 end\nreturn ${B}` });
      const K = L.colors.types, G = L.colors.glyph;
      if (ab) { // red ABILITY badge in place of the cost
        rect(id + 'Ab', { x: g.x, y: g.cy - ab.h / 2, w: ab.w, h: ab.h }, [...L.colors.prize.slice(0, 3), 1], { blend: `${B0}*Ctl.${ab.ctl}` });
        text(id + 'AbT', { x: g.x + ab.w / 2, y: g.cy, anchor: 0, px: ab.fs, fam: 'Saira Condensed', wt: 800, c: L.colors.onBand, text: 'ABILITY' }, { blend: `${B0}*Ctl.${ab.ctl}`, fixed: true });
      }
      // where the name starts: after the badge, after the last icon, or where it was measured (plain text)
      energy.nameAt = (name, gap) => `:${parse(0)}\nlocal x = ${num(name.x)}\n${ab ? `if Ctl.${ab.ctl} == 1 then x = ${num(g.x + ab.w + gap)}\nelse` : ''}if ok then x = ${num(g.x - (g.step - g.d) + gap)} + math.max(1, math.min(n, ${slots}))*${num(g.step)} end\nreturn Point(x/${W}, ${num(cyN(name.y))})`;
      for (let k = 0; k < slots; k++) {
        const sid = `${id}E${k + 1}`, cx = g.x + g.d / 2 + k * g.step, on = `:${parse(k + 1)}\nif r < 1 then return 0 end\nreturn ${B}`;
        const col = c => ({ expr: `:${parse(k + 1)}\nlocal t = { ${K.map(v => num(v[c])).join(', ')} }\nreturn t[r] or 0` });
        rect(sid + 'C', { x: cx - g.d / 2, y: g.cy - g.d / 2, w: g.d, h: g.d }, { TopLeftRed: col(0), TopLeftGreen: col(1), TopLeftBlue: col(2), TopLeftAlpha: 1 }, { round: true, blend: on });
        text(sid + 'S', { x: cx, y: g.cy, anchor: 0, px: g.d, fam: 'TCG Energy', wt: 400, c: G, text: '' },
          { expr: `:${parse(k + 1)}\nif r < 1 or r > 9 then return Text("") end\nreturn Text(("${ORDER}"):sub(r, r))`, blend: on, fixed: true });
      }
    };
    const image = (id, b, page, label, blend, force) => {
      if (!opts.images && !force) { rect(id + 'Box', b, b.c, { blend }); return; }
      // canvas the size of the box; the picked clip is centred, cover-fitted and cropped by the canvas
      add(id + 'Box', 'Background', { UseFrameFormatSettings: 0, Width: Math.round(b.w), Height: Math.round(b.h), TopLeftRed: b.c[0], TopLeftGreen: b.c[1], TopLeftBlue: b.c[2], TopLeftAlpha: 1 });
      // an empty or missing file outputs black instead of failing the render; the picture only shows once ticked on
      add(id + 'Clip', 'Loader', { MissingFrames: 2 });
      ctrl(id + 'Show', { name: 'Show picture (tick after choosing a file)', type: 'check', def: 0, page });
      ctrl(id + 'Zoom', { name: label + ' image zoom', type: 'slider', def: 1, min: 0.2, max: 4, page });
      ctrl(id + 'OffY', { name: label + ' image shift up/down', type: 'slider', def: 0, min: -0.5, max: 0.5, page });
      ctrl(id + 'Art', { name: 'Full card: show only the artwork', type: 'check', def: 1, page });
      // a portrait image (a whole card) is cropped to its artwork window; anything wider is used as it is
      const bw = Math.round(b.w), bh = Math.round(b.h), C = `Ctl.${id}Art == 1 and Foreground.Height > 1.2*Foreground.Width`;
      add(id + 'Fit', 'Merge', { Background: { src: id + 'Box' }, Foreground: { src: id + 'Clip' }, PerformDepthMerge: 0,
        Size: { expr: `Ctl.${id}Zoom*max(${bw}/(max(1, Foreground.Width)*iif(${C}, ${ART.w}, 1)), ${bh}/(max(1, Foreground.Height)*iif(${C}, ${ART.h}, 1)))` },
        Center: { expr: `Point(0.5 - iif(${C}, ${num(ART.x - 0.5)}*Foreground.Width*Size/${bw}, 0), 0.5 + Ctl.${id}OffY - iif(${C}, ${num(0.5 - ART.y)}*Foreground.Height*Size/${bh}, 0))` } });
      add(id + 'Pick', 'Merge', { Background: { src: id + 'Box' }, Foreground: { src: id + 'Fit' }, PerformDepthMerge: 0, Blend: { expr: `Ctl.${id}Show` } });
      merge(id + 'Pick', { center: [cxN(b.x + b.w / 2), cyN(b.y + b.h / 2)], px: true, blend });
      expose(id + 'Clip', 'Clip', label + ' image file', page);
    };

    if (part === 'bench' || part === 'benchImage') ctrl('Slot', { name: 'Bench slot', type: 'combo', def: opts.slot ?? 0, items: ['1', '2', '3', '4', '5'], page: 'Match' });
    if (!['background', 'activeImage', 'benchImage'].includes(part)) ctrl('TextScale', { name: 'Text size', type: 'slider', def: 1, min: 0.5, max: 3, page: 'Match' });
    ctrl('PxScale', { name: 'PxScale', hidden: true, expr: `comp:GetPrefs("Comp.FrameFormat.Width")/${W}` });
    add('Base', 'Background', { GlobalOut: 99999, UseFrameFormatSettings: 1, Width: W, Height: H, TopLeftAlpha: 0 });

    L.panels.forEach((P, i) => {
      if (part !== 'all' && opts.side !== undefined && opts.side !== i) return;
      const p = 'P' + (i + 1), page = 'Player ' + (i + 1), st = opts.players?.[i] || {};
      if (has('background')) {
        // everything that never changes: panel, header band, boxes and divider rules
        rect(p + 'Bg', P.bg, P.bg.c); rect(p + 'Hd', P.hd, P.hd.c); rect(p + 'Cc', P.cc, P.cc.c); rect(p + 'Sc', P.sc, P.sc.c);
        if (part === 'background') {
          rect(p + 'MvRule', P.mvRule, P.mvRule.c); rect(p + 'BnRule', P.bnRule, P.bnRule.c);
          P.bench.forEach((B, b) => rect(`${p}B${b + 1}Rule`, B.rule, B.rule.c));
          rect(p + 'TuRule', P.tuRule, P.tuRule.c); rect(p + 'Pz', P.pz, P.pz.c);
        }
      }
      if (has('player')) {
        const ac = st.accent || [0.8, 0.3, 0.2];
        ctrl(p + 'Accent', { name: 'Player colour', type: 'color', def: ac, page });
        rect(p + 'CcBar', P.ccBar, { TopLeftRed: { expr: `Ctl.${p}AccentRed` }, TopLeftGreen: { expr: `Ctl.${p}AccentGreen` }, TopLeftBlue: { expr: `Ctl.${p}AccentBlue` }, TopLeftAlpha: 1 });
        text(p + 'Name', P.name, { label: 'Name', page }); text(p + 'Code', P.code, { label: 'Country code', page });
        text(p + 'Record', P.record, { label: 'Record', page }); text(p + 'Score', P.score, { label: 'Games won', page });
      }
      if (has('turn')) {
        ctrl(p + 'Prizes', { name: 'Prizes left', type: 'slider', def: st.prizes ?? 6, max: 6, int: true, page });
        ['Energy', 'Supporter', 'Retreat'].forEach((t, j) => ctrl(p + t, { name: t + ' used this turn', type: 'check', def: st.used?.[j] ? 1 : 0, page }));
      }
      if (part === 'activeImage') image(p + 'A', P.ai, page, 'Active', undefined, true);
      if (part === 'benchImage') image(p + 'B', P.bench[0].bt, page, 'Bench', undefined, true);
      if (has('active')) {
      text(p + 'AName', P.aname, { label: 'Active Pokémon', page });
      if (P.atool) { ctrl(p + 'ATool', { name: 'Show tool', type: 'check', def: st.tool ? 1 : 0, page }); text(p + 'AToolT', P.atool, { label: 'Tool', page, blend: `Ctl.${p}ATool`, value: st.tool || P.atool.text }); }
      image(p + 'A', P.ai, page, 'Active');
      if (P.astatus) { ctrl(p + 'AStatus', { name: 'Show status', type: 'check', def: st.status ? 1 : 0, page });
        rect(p + 'AStBg', P.astatus, P.astatus.c, { blend: `Ctl.${p}AStatus` }); text(p + 'AStT', P.astatus.t, { label: 'Status', page, blend: `Ctl.${p}AStatus`, value: st.status || P.astatus.t.text }); }
      if (P.aenergy) { const e = P.aenergy;
        energy(p + 'AEn', { ...e.t, x: e.x + e.pad, anchor: -1 }, e.g, 6, { label: 'Attached energy', page, value: st.energy ?? e.t.text, bg: e }); }
      hpBar(p + 'AHp', P.ahp.track, P.ahp.text, p + 'AHP', p + 'AMax', page, 'Active', { hp: st.hp ?? 60, max: st.max ?? 60 });
      if (part === 'all') rect(p + 'MvRule', P.mvRule, P.mvRule.c);
      P.moves.forEach((m, j) => {
        const id = `${p}AM${j + 1}`, blend = j ? `Ctl.${p}AMove2` : undefined;
        if (j) ctrl(p + 'AMove2', { name: 'Show attack 2', type: 'check', def: st.moves2 ? 1 : 0, page });
        rect(id + 'Rule', m.rule, m.rule.c, { blend });
        ctrl(id + 'Ab', { name: `Row ${j + 1} is an ability`, type: 'check', def: st.moves?.[j]?.ability ? 1 : 0, page });
        energy(id + 'Cost', { ...m.cost.t, x: m.cost.x, anchor: -1 }, eGeo(m.cost, P.moves, 24), 4, { label: `Attack ${j + 1} cost`, page, blend, value: st.moves?.[j]?.ability ? 'C' : (st.moves?.[j]?.cost ?? m.cost.t.text), ab: { ctl: id + 'Ab', w: 80, h: 22, fs: 15 } });
        text(id + 'Name', m.name, { label: `Attack ${j + 1} / ability name`, page, blend, value: st.moves?.[j]?.name, centerExpr: energy.nameAt(m.name, 12) });
        text(id + 'Dmg', m.dmg, { label: `Attack ${j + 1} damage`, page, blend: `${blend || 1}*(1 - Ctl.${id}Ab)`, value: st.moves?.[j]?.dmg });
      });
      }
      if (part === 'all') rect(p + 'BnRule', P.bnRule, P.bnRule.c);
      if (has('bench')) P.bench.forEach((B, b) => {
        // the bench piece is one slot drawn in row 1; a Transform moves it to the chosen row
        const one = part === 'bench';
        if (one && b > 0) return;
        const bi = one ? (opts.slot ?? 0) : b;
        const id = one ? `${p}B` : `${p}B${b + 1}`, lab = one ? 'Bench' : `Bench ${b + 1}`, bs = st.bench?.[bi] || {};
        const show = one ? undefined : `Ctl.${id}On`;
        if (!one) { ctrl(id + 'On', { name: `Show bench ${b + 1}`, type: 'check', def: bs.on ? 1 : 0, page }); rect(id + 'Rule', B.rule, B.rule.c); }
        image(id, B.bt, page, lab, show);
        if (B.energy) energy(id + 'En', { ...B.energy.t, x: B.energy.x + B.energy.pad, anchor: -1 }, B.energy.g, 4, { label: lab + ' energy', page, blend: show, value: bs.energy ?? B.energy.t.text, bg: B.energy });
        text(id + 'Name', B.name, { label: lab, page, blend: show, value: bs.name });
        B.moves.forEach((m, j) => {
          const mid = `${id}M${j + 1}`, bl = j ? `${show}*Ctl.${id}Move2` : show;
          if (j) ctrl(id + 'Move2', { name: `${lab}: show attack 2`, type: 'check', def: bs.moves2 ? 1 : 0, page });
          ctrl(mid + 'Ab', { name: `${lab}: row ${j + 1} is an ability`, type: 'check', def: bs.moves?.[j]?.ability ? 1 : 0, page });
          energy(mid + 'Cost', { ...m.cost.t, x: m.cost.x, anchor: -1 }, eGeo(m.cost, P.bench.flatMap(x => x.moves), 16), 3, { label: `${lab} attack ${j + 1} cost`, page, blend: bl, value: bs.moves?.[j]?.ability ? 'C' : (bs.moves?.[j]?.cost ?? m.cost.t.text), ab: { ctl: mid + 'Ab', w: 52, h: 16, fs: 11 } });
          text(mid + 'Name', m.name, { label: `${lab} attack ${j + 1} / ability name`, page, blend: bl, value: bs.moves?.[j]?.name, centerExpr: energy.nameAt(m.name, 8) });
          text(mid + 'Dmg', m.dmg, { label: `${lab} attack ${j + 1} damage`, page, blend: `${bl || 1}*(1 - Ctl.${mid}Ab)`, value: bs.moves?.[j]?.dmg });
        });
        hpBar(id + 'Hp', B.hp.track, B.hp.text, id + 'HP', id + 'Max', page, lab, { hp: bs.hp ?? 60, max: bs.max ?? 60 }, show);
      });
      if (part === 'all') rect(p + 'TuRule', P.tuRule, P.tuRule.c);
      if (has('turn')) P.turn.forEach((t, j) => { const k = ['Energy', 'Supporter', 'Retreat'][j], dim = L.colors.muted, on = t.c.slice();
        const ce = c => `iif(Ctl.${p}${k} == 1, ${num(dim[c])}, ${num(on[c])})`;
        text(`${p}Turn${k}`, t, { value: k, color: { Red1: { expr: ce(0) }, Green1: { expr: ce(1) }, Blue1: { expr: ce(2) } } }); });
      if (part === 'all') rect(p + 'Pz', P.pz, P.pz.c);
      if (has('turn')) P.pips.forEach((q, j) => { const ce = c => `iif(Ctl.${p}Prizes > ${j}, ${num(q.on[c])}, ${num(q.off[c])})`;
        // a ball: round body, band across the middle, round button in the centre
        const id = `${p}Pip${j + 1}`, body = { TopLeftRed: { expr: ce(0) }, TopLeftGreen: { expr: ce(1) }, TopLeftBlue: { expr: ce(2) }, TopLeftAlpha: 1 }, cx = q.x + q.w / 2, cy = q.y + q.h / 2, band = P.pz.c;
        // top half in the prize colour: a full ball in that colour, then the lower half of a ball in the body colour over it
        const ct = c => `iif(Ctl.${p}Prizes > ${j}, ${num(q.top[c])}, ${num(q.off[c])})`, w = Math.round(q.w), h = Math.round(q.h);
        rect(id, q, { TopLeftRed: { expr: ct(0) }, TopLeftGreen: { expr: ct(1) }, TopLeftBlue: { expr: ct(2) }, TopLeftAlpha: 1 }, { round: true });
        add(id + 'LowRound', 'EllipseMask', { Width: 1, Height: 1, Center: [0.5, 0.5] });
        add(id + 'Low', 'Background', { UseFrameFormatSettings: 0, Width: w, Height: h, ...body, EffectMask: { src: id + 'LowRound', out: 'Mask' } });
        add(id + 'LowCrop', 'Crop', { Input: { src: id + 'Low' }, XOffset: 0, YOffset: 0, XSize: w, YSize: Math.floor(h / 2) });
        merge(id + 'LowCrop', { center: [cxN(cx), cyN(q.y + h - Math.floor(h / 2) / 2)], px: true });
        rect(id + 'Band', { x: q.x, y: cy - 1, w: q.w, h: 2 }, band);
        rect(id + 'Btn', { x: cx - 3, y: cy - 3, w: 6, h: 6 }, band, { round: true });
        rect(id + 'Dot', { x: cx - 1, y: cy - 1, w: 2, h: 2 }, body); });
    });

    const g = opts.match || {};
    if (has('match')) {
    rect('TitleBg', L.title, L.title.c); text('TitleT', L.title.t, { label: 'Event title', page: 'Match', value: g.title });
    rect('RoundBg', L.round, L.round.c); text('RoundT', L.round.t, { label: 'Round', page: 'Match', value: g.round });
    rect('ClockBg', L.clock, L.clock.c);
    ctrl('ClockStart', { name: 'Clock start (seconds)', type: 'slider', def: g.clockStart ?? 1500, max: 3600, int: true, page: 'Match' });
    ctrl('ClockDir', { name: 'Clock direction', type: 'combo', def: g.clockDir ?? 0, items: ['Count down', 'Count up', 'Stopped (hold Clock start)'], page: 'Match' });
    text('ClockT', L.clock.t, { expr: ':local fps = comp:GetPrefs("Comp.FrameFormat.Rate")\nif fps == nil or fps <= 0 then fps = 25 end\nlocal t = math.floor((time - comp.RenderStart)/fps)\nlocal s = Ctl.ClockStart - t\nif Ctl.ClockDir == 1 then s = Ctl.ClockStart + t end\nif Ctl.ClockDir == 2 then s = Ctl.ClockStart end\nif s < 0 then s = 0 end\nreturn Text(string.format("%d:%02d", math.floor(s/60), s % 60))' });
    }

    /* the Ctl node holds every number control */
    const ctlIns = {}; ctl.forEach(c => {
      if (c.type === 'color') { ctlIns[c.id + 'Red'] = c.def[0]; ctlIns[c.id + 'Green'] = c.def[1]; ctlIns[c.id + 'Blue'] = c.def[2]; }
      else if (c.expr) ctlIns[c.id] = { expr: c.expr }; else ctlIns[c.id] = c.def;
    });
    let grp = 10;
    const uc = ctl.map(c => {
      const page = `ICS_ControlPage = ${str(c.page || PG('Match'))}`;
      if (c.hidden) return `\t\t\t\t\t\t${c.id} = { LINKS_Name = ${str(c.name)}, LINKID_DataType = "Number", INPID_InputControl = "SliderControl", IC_Visible = false, ${page}, },`;
      if (c.type === 'check') return `\t\t\t\t\t\t${c.id} = { LINKS_Name = ${str(c.name)}, LINKID_DataType = "Number", INPID_InputControl = "CheckboxControl", INP_Default = ${c.def}, INP_Integer = true, CBC_TriState = false, ${page}, },`;
      if (c.type === 'combo') return `\t\t\t\t\t\t${c.id} = { LINKS_Name = ${str(c.name)}, LINKID_DataType = "Number", INPID_InputControl = "ComboControl", INP_Default = ${c.def}, INP_Integer = true, ${page}, CC_LabelPosition = "Horizontal", ${c.items.map(s => `{ CCS_AddString = ${str(s)} }`).join(', ')}, },`;
      if (c.type === 'color') { c.grp = ++grp; return ['Red', 'Green', 'Blue'].map((ch, k) => `\t\t\t\t\t\t${c.id}${ch} = { LINKS_Name = ${str(k ? ch : c.name)}, LINKID_DataType = "Number", INPID_InputControl = "ColorControl", INP_Default = ${num(c.def[k])}, INP_MinScale = 0, INP_MaxScale = 1, IC_ControlGroup = ${c.grp}, IC_ControlID = ${k}, ${page}, },`).join('\n'); }
      return `\t\t\t\t\t\t${c.id} = { LINKS_Name = ${str(c.name)}, LINKID_DataType = "Number", INPID_InputControl = "SliderControl", INP_Default = ${num(c.def)}, INP_MinScale = ${num(c.min ?? 0)}, INP_MaxScale = ${num(c.max ?? 1)}, INP_MinAllowed = ${num(c.min ?? 0)},${c.int ? ' INP_Integer = true,' : ''} ${page}, },`;
    }).join('\n');
    nodes.unshift(`\t\t\t\tCtl = Background {\n\t\t\t\t\tNameSet = true,\n\t\t\t\t\tInputs = {\n${inputs({ UseFrameFormatSettings: 0, Width: 4, Height: 4, TopLeftAlpha: 0, ...ctlIns })}\n\t\t\t\t\t},\n\t\t\t\t\tViewInfo = OperatorInfo { Pos = { -220, 0 } },\n\t\t\t\t\tUserControls = ordered() {\n${uc}\n\t\t\t\t\t},\n\t\t\t\t},`);

    /* merge chain, bottom to top */
    let prev = 'Base';
    chain.forEach((m, k) => {
      const name = 'Mx' + (k + 1);
      add(name, 'Merge', { Background: { src: prev }, Foreground: { src: m.fg }, PerformDepthMerge: 0,
        Center: m.center ? (m.center.expr ? m.center : m.center) : undefined,
        Size: m.px ? { expr: 'Ctl.PxScale' } : undefined,
        Blend: m.blend ? { expr: m.blend[0] === ':' ? m.blend : `min(1, max(0, ${m.blend}))` } : undefined });
      prev = name;
    });
    if (part === 'bench' || part === 'benchImage') {
      const P0 = L.panels[opts.side ?? 0], pitch = P0.bench[1].rule.y - P0.bench[0].rule.y;
      add('SlotMove', 'Transform', { Input: { src: prev }, Center: { expr: `Point(0.5, 0.5 - Ctl.Slot*${num(pitch / H)})` } });
      prev = 'SlotMove';
    }

    /* Inspector: Match page first, then each player; numbers from Ctl interleaved by page */
    const pages = part === 'all' ? ['Match', 'Player 1', 'Player 2'] : ['Controls'];
    const items = [];
    pages.forEach(pg => {
      pub.filter(x => x.page === pg).forEach(x => items.push(x));
      ctl.filter(c => !c.hidden && (c.page || PG('Match')) === pg).forEach(c => {
        if (c.type === 'color') ['Red', 'Green', 'Blue'].forEach((ch, k) => items.push({ op: 'Ctl', src: c.id + ch, name: k ? undefined : c.name, page: pg, ControlGroup: c.grp, Default: c.def[k] }));
        else items.push({ op: 'Ctl', src: c.id, name: c.name, page: pg, Default: c.def });
      });
    });
    const insts = items.map((x, k) => {
      const parts = [`SourceOp = ${str(x.op)}`, `Source = ${str(x.src)}`];
      if (x.name) parts.push(`Name = ${str(x.name)}`);
      parts.push(`Page = ${str(x.page)}`);
      if (x.ControlGroup) parts.push(`ControlGroup = ${x.ControlGroup}`);
      if (x.Default !== undefined) parts.push(`Default = ${num(x.Default)}`);
      if (x.DefaultText !== undefined) parts.push(`DefaultText = ${str(x.DefaultText)}`);
      return `\t\t\t\tInput${k + 1} = InstanceInput { ${parts.join(', ')}, },`;
    }).join('\n');

    const macro = opts.name || 'TCGOverlay';
    return `{\n\tTools = ordered() {\n\t\t${macro} = MacroOperator {\n\t\t\tCtrlWZoom = false,\n\t\t\tNameSet = true,\n\t\t\tCustomData = { HelpPage = "https://github.com/MuhammedAhmedAli/tcg-overlay/tree/main/resolve", },\n\t\t\tInputs = ordered() {\n${insts}\n\t\t\t},\n\t\t\tOutputs = {\n\t\t\t\tMainOutput1 = InstanceOutput { SourceOp = ${str(prev)}, Source = "Output", },\n\t\t\t},\n\t\t\tViewInfo = GroupInfo { Pos = { 0, 0 } },\n\t\t\tTools = ordered() {\n${nodes.join('\n')}\n\t\t\t},\n\t\t},\n\t},\n\tActiveTool = ${str(macro)}\n}\n`;
  }
  /* the stackable pieces, bottom track first */
  const PARTS = [{ file: 'TCG Overlay (all in one)', part: 'all' }, { file: 'TCG Card Image', effect: true }];
  [['background', '1 Background'], ['match', '2 Match'], ['player', '3 Player'], ['turn', '4 Turn'], ['active', '5 Active'], ['bench', '6 Bench']]
    .forEach(([part, nm]) => { if (part === 'match') PARTS.push({ file: 'TCG ' + nm, part }); else [0, 1].forEach(side => PARTS.push({ file: `TCG ${nm} ${side ? 'R' : 'L'}`, part, side })); });
  /* A Fusion *effect* for a card image clip on the timeline: Resolve hands it the picture fitted into the frame
     (a whole card fills the frame height), so the artwork window sits at a known place. It is scaled to cover
     the chosen slot's box, cropped to it and placed there over a transparent frame. */
  function buildImageEffect(L) {
    const slots = []; // [label, box]
    L.panels.forEach((P, i) => { const s = i ? 'right' : 'left'; slots.push([`Active ${s}`, P.ai]); P.bench.forEach((B, b) => slots.push([`Bench ${b + 1} ${s}`, B.bt])); });
    const pick = f => slots.reduceRight((acc, [, b], k) => `iif(Ctl.Slot == ${k}, ${num(f(b))}, ${acc})`, num(f(slots[0][1])));
    const BX = pick(b => b.x), BY = pick(b => b.y), BW = pick(b => b.w), BH = pick(b => b.h);
    const cardW = H * 0.71875, cardL = (W - cardW) / 2;           // a 736x1024 card fitted to 1080 high
    const ax = cardL + ART.x * cardW, ay = ART.y * H, aw = ART.w * cardW, ah = ART.h * H;
    // artwork centre and size in 1920x1080 pixels, by picture type (0 whole card, 1 already cropped)
    // 0 whole card (artwork window), 1 already cropped (fills the frame), 2 full-art card (whole card, upper middle)
    const kv = (a0, a1, a2) => `iif(Ctl.Kind == 0, ${num(a0)}, iif(Ctl.Kind == 1, ${num(a1)}, ${num(a2)}))`;
    const AX = kv(ax, W / 2, W / 2), AY = kv(ay, H / 2, 0.32 * H), AW = kv(aw, W, cardW), AH = kv(ah, H, 0.45 * H);
    const S = `(Ctl.Zoom*max(${BW}/${AW}, ${BH}/${AH}))`;
    const ctlUC = [
      `Slot = { LINKS_Name = "Slot", LINKID_DataType = "Number", INPID_InputControl = "ComboControl", INP_Default = 0, INP_Integer = true, ICS_ControlPage = "Controls", CC_LabelPosition = "Horizontal", ${slots.map(([l]) => `{ CCS_AddString = ${str(l)} }`).join(', ')}, },`,
      `Kind = { LINKS_Name = "Picture is", LINKID_DataType = "Number", INPID_InputControl = "ComboControl", INP_Default = 0, INP_Integer = true, ICS_ControlPage = "Controls", CC_LabelPosition = "Horizontal", { CCS_AddString = "A whole card" }, { CCS_AddString = "Already cropped artwork" }, { CCS_AddString = "A full-art card" }, },`,
      `Zoom = { LINKS_Name = "Zoom", LINKID_DataType = "Number", INPID_InputControl = "SliderControl", INP_Default = 1, INP_MinScale = 0.5, INP_MaxScale = 3, INP_MinAllowed = 0.1, ICS_ControlPage = "Controls", },`,
      `OffX = { LINKS_Name = "Shift left/right", LINKID_DataType = "Number", INPID_InputControl = "SliderControl", INP_Default = 0, INP_MinScale = -200, INP_MaxScale = 200, ICS_ControlPage = "Controls", },`,
      `OffY = { LINKS_Name = "Shift up/down", LINKID_DataType = "Number", INPID_InputControl = "SliderControl", INP_Default = 0, INP_MinScale = -200, INP_MaxScale = 200, ICS_ControlPage = "Controls", },`,
      `PxScale = { LINKS_Name = "PxScale", LINKID_DataType = "Number", INPID_InputControl = "SliderControl", IC_Visible = false, ICS_ControlPage = "Controls", },`,
    ].map(x => '\t\t\t\t\t\t' + x).join('\n');
    const node = (name, type, ins, pos, extra = '') => `\t\t\t\t${name} = ${type} {\n\t\t\t\t\tNameSet = true,\n\t\t\t\t\tInputs = {\n${inputs(ins)}\n\t\t\t\t\t},\n\t\t\t\t\tViewInfo = OperatorInfo { Pos = { ${pos * 110}, 0 } },${extra}\n\t\t\t\t},`;
    // Transform about the frame centre: a pixel p moves to C + S*(p - centre); put the artwork centre on the box centre
    const cx = `(${BX} + ${BW}/2 + Ctl.OffX)`, cy = `(${BY} + ${BH}/2 - Ctl.OffY)`;
    const nodes = [
      node('Ctl', 'Background', { UseFrameFormatSettings: 0, Width: 4, Height: 4, TopLeftAlpha: 0, Slot: 0, Kind: 0, Zoom: 1, OffX: 0, OffY: 0, PxScale: { expr: `comp:GetPrefs("Comp.FrameFormat.Width")/${W}` } }, -2,
        `\n\t\t\t\t\tUserControls = ordered() {\n${ctlUC}\n\t\t\t\t\t},`),
      node('Fit', 'Transform', { Size: { expr: S }, Center: { expr: `Point((${cx} - ${S}*(${AX} - ${W / 2}))/${W}, 1 - (${cy} - ${S}*(${AY} - ${H / 2}))/${H})` } }, 0),
      node('Cut', 'Crop', { Input: { src: 'Fit' }, XOffset: { expr: `floor(${BX}*Ctl.PxScale)` }, YOffset: { expr: `floor((${H} - ${BY} - ${BH})*Ctl.PxScale)` },
        XSize: { expr: `floor(${BW}*Ctl.PxScale)` }, YSize: { expr: `floor(${BH}*Ctl.PxScale)` } }, 1),
      node('Base', 'Background', { UseFrameFormatSettings: 1, Width: W, Height: H, TopLeftAlpha: 0 }, 1),
      node('Out', 'Merge', { Background: { src: 'Base' }, Foreground: { src: 'Cut' }, PerformDepthMerge: 0,
        Center: { expr: `Point((${BX} + ${BW}/2)/${W}, 1 - (${BY} + ${BH}/2)/${H})` } }, 2),
    ];
    const ins = [['Fit', 'Input', null, 'MainInput1'], ['Ctl', 'Slot', 'Slot'], ['Ctl', 'Kind', 'Picture is'], ['Ctl', 'Zoom', 'Zoom'], ['Ctl', 'OffX', 'Shift left/right'], ['Ctl', 'OffY', 'Shift up/down']]
      .map(([op, src, name, key], k) => `\t\t\t\t${key || 'Input' + k} = InstanceInput { SourceOp = ${str(op)}, Source = ${str(src)},${name ? ` Name = ${str(name)}, Page = "Controls",` : ''} },`).join('\n');
    return `{\n\tTools = ordered() {\n\t\tTCGCardImage = MacroOperator {\n\t\t\tCtrlWZoom = false,\n\t\t\tNameSet = true,\n\t\t\tCustomData = { HelpPage = "https://github.com/MuhammedAhmedAli/tcg-overlay/tree/main/resolve", },\n\t\t\tInputs = ordered() {\n${ins}\n\t\t\t},\n\t\t\tOutputs = {\n\t\t\t\tMainOutput1 = InstanceOutput { SourceOp = "Out", Source = "Output", },\n\t\t\t},\n\t\t\tViewInfo = GroupInfo { Pos = { 0, 0 } },\n\t\t\tTools = ordered() {\n${nodes.join('\n')}\n\t\t\t},\n\t\t},\n\t},\n\tActiveTool = "TCGCardImage"\n}\n`;
  }
  window.TCGFusion = { measure, build, buildImageEffect, PARTS };
})();
