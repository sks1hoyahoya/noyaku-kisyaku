/* Pure calculation logic (no DOM) – shared by the UI and Node tests.
 * Units: water/liquid = L, chemical = ml, area = a (are), ratio = 倍.
 * Every function returns {ok:true, ...values} or {ok:false, error:"日本語メッセージ"}. */
(function (root) {
  'use strict';

  /** Parse a text field. Returns {empty:true} | {error} | {value}. */
  function parseField(text, label) {
    var t = String(text == null ? '' : text).trim().replace(/,/g, '');
    // convert full-width digits/punctuation to half-width
    t = t.replace(/[０-９．]/g, function (c) {
      return c === '．' ? '.' : String.fromCharCode(c.charCodeAt(0) - 0xFEE0);
    });
    if (t === '') return { empty: true };
    if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(t)) return { error: label + 'は数字で入力してください' };
    var v = Number(t);
    if (!isFinite(v)) return { error: label + 'の値が大きすぎます' };
    if (v < 0) return { error: label + 'は0より大きい数を入力してください（マイナスは使えません）' };
    if (v === 0) return { error: label + 'に0は使えません。0より大きい数を入力してください' };
    return { value: v };
  }

  /** Round to 1 decimal; drop ".0" for display. */
  function fmt(n) {
    var r = Math.round(n * 10) / 10;
    if (r === 0 && n > 0) r = Math.round(n * 100) / 100; // keep tiny values visible
    return Number.isInteger(r) ? String(r) : String(r);
  }

  /** Mode 1: ratio + (water or chemical) -> the missing one. */
  function normal(ratioText, waterText, chemText) {
    var r = parseField(ratioText, '希釈倍率');
    if (r.empty) return { ok: false, error: '希釈倍率を入力してください' };
    if (r.error) return { ok: false, error: r.error };
    var w = parseField(waterText, '水量'), c = parseField(chemText, '薬量');
    if (w.error) return { ok: false, error: w.error };
    if (c.error) return { ok: false, error: c.error };
    if (w.empty && c.empty) return { ok: false, error: '水量（L）か薬量（ml）のどちらかを入力してください' };
    if (!w.empty && !c.empty) return { ok: false, error: '水量と薬量の両方が入力されています。片方だけ入力してください（両方なら「除草剤用」で倍率を計算できます）' };
    if (!w.empty) {
      var chem = w.value * 1000 / r.value;
      return { ok: true, target: 'chem', chem: chem, water: w.value, ratio: r.value,
               text: '薬量 ' + fmt(chem) + ' ml' };
    }
    var water = c.value * r.value / 1000;
    return { ok: true, target: 'water', water: water, chem: c.value, ratio: r.value,
             text: '水量 ' + fmt(water) + ' L' };
  }

  /** Mode 2: water + chemical -> ratio. */
  function herbicide(waterText, chemText) {
    var w = parseField(waterText, '水量'), c = parseField(chemText, '薬量');
    if (w.empty) return { ok: false, error: '水量（L）を入力してください' };
    if (w.error) return { ok: false, error: w.error };
    if (c.empty) return { ok: false, error: '薬量（ml）を入力してください' };
    if (c.error) return { ok: false, error: c.error };
    var ratio = w.value * 1000 / c.value; // c>0 guaranteed (divide-by-zero guarded in parseField)
    return { ok: true, ratio: ratio, text: fmt(ratio) + ' 倍' };
  }

  /** Mode 3: L/10a + area(a) + ratio -> total liquid and chemical. */
  function spray(per10aText, areaText, ratioText) {
    var p = parseField(per10aText, '10aあたりの散布液量'), a = parseField(areaText, '面積'),
        r = parseField(ratioText, '希釈倍率');
    if (p.empty) return { ok: false, error: '10aあたりの散布液量（L/10a）を入力してください' };
    if (p.error) return { ok: false, error: p.error };
    if (a.empty) return { ok: false, error: '散布する面積（a）を入力してください' };
    if (a.error) return { ok: false, error: a.error };
    if (r.empty) return { ok: false, error: '希釈倍率を入力してください' };
    if (r.error) return { ok: false, error: r.error };
    var liquid = p.value * (a.value / 10);
    var chem = liquid * 1000 / r.value;
    return { ok: true, liquid: liquid, chem: chem,
             text: '希釈後液量 ' + fmt(liquid) + ' L / 薬量 ' + fmt(chem) + ' ml' };
  }

  var api = { parseField: parseField, fmt: fmt, normal: normal, herbicide: herbicide, spray: spray };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Calc = api;
})(typeof window !== 'undefined' ? window : this);
