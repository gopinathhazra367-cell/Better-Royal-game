let actIn=null;function pk(k){if(!actIn)actIn=document.getElementById("num1");if(k==="C")actIn.value="";else if(k==="D")actIn.value=actIn.value.slice(0,-1);else if(k!=="."||!actIn.value.includes("."))actIn.value+=k;}
let actIn=null;function pk(k){if(!actIn)actIn=document.getElementById("num1");if(k==="C")actIn.value="";else if(k==="D")actIn.value=actIn.value.slice(0,-1);else if(k!=="."||!actIn.value.includes("."))actIn.value+=k;}

let activeInput = null;
window.addEventListener('DOMContentLoaded', () => { activeInput = document.getElementById('num1'); });
function pressKey(k) {
  if (!activeInput) activeInput = document.getElementById('num1');
  if (k === 'CLR') { activeInput.value = ''; return; }
  if (k === 'DEL') { activeInput.value = activeInput.value.slice(0, -1); return; }
  if (k === '.' && activeInput.value.includes('.')) return;
  activeInput.value += k;
}
let stepsData = [], currentStepIdx = 0;
window.onload = () => {
  const savedKey = localStorage.getItem('gemini_key');
  if (savedKey) document.getElementById('apiKey').value = savedKey;
};
let isBn = true;
function toggleLang() { isBn = !isBn; document.getElementById('langBtn').innerText = isBn ? '🌐 সংখ্যা: ১২৩' : '🌐 Digits: 123'; solveAction(); }
function toBn(s) { return isBn ? s.toString().replace(/[0-9]/g, m => '০১২৩৪৫৬৭৮৯'[m]) : s.toString(); }
function resetBoard() { stepsData = []; currentStepIdx = 0; document.getElementById('paper').innerHTML = ''; document.getElementById('explainBox').innerText = "প্রস্তুত! প্রশ্ন বা সংখ্যা দিয়ে শুরু করুন।"; }

function updateInputs() {
  resetBoard();
  const m = document.getElementById('mode').value;
  document.getElementById('aiBox').style.display = (m === 'ai') ? 'block' : 'none';
  document.getElementById('numBox').style.display = (m === 'ai') ? 'none' : 'flex';
  const n1 = document.getElementById('num1'), n2 = document.getElementById('num2');
  n2.style.display = (m === 'circle' || m === 'sphere') ? 'none' : 'block';
  if (m === 'pyth') { n1.value = 3; n2.value = 4; }
  else if (m === 'circle' || m === 'sphere') { n1.value = 7; }
  else if (m === 'div') { n1.value = 104; n2.value = 5; }
}

async function solveWithAI() {
  const query = document.getElementById('aiQuery').value.trim();
  const key = document.getElementById('apiKey').value.trim();
  if (!query) { alert("অঙ্কের প্রশ্নটি লিখুন!"); return; }
  if (!key) { alert("অনলাইন সমাধানের জন্য আপনার Gemini API Key দিন!"); return; }
  localStorage.setItem('gemini_key', key);

  resetBoard();
  document.getElementById('explainBox').innerText = "🌐 ইন্টারনেট থেকে ক্লাস ১০-এর নিয়মে সমাধান তৈরি হচ্ছে...";
  document.getElementById('paper').innerText = "অপেক্ষা করুন, খাতায় লেখা হচ্ছে...";

  try {
    const prompt = `তুমি পশ্চিমবঙ্গ মাধ্যমিক (Class 10 WBBSE) গণিতের শিক্ষক। নিচের অঙ্ক বা জ্যামিতি প্রশ্নটি খাতায় হাতে-কলমে করার মতো করে ধাপে ধাপে বাংলায় সমাধান করে দাও। জ্যামিতি হলে প্রয়োজনে টেক্সট ডায়াগ্রাম এঁকে দেখাও। অপ্রয়োজনীয় কথা লিখবে না, সরাসরি খাতার সমাধান লিখবে:\n\nপ্রশ্ন: ${query}`;
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    });
    const data = await res.json();
    if (data.error) throw new Error(data.error.message);
    const ans = data.candidates[0].content.parts[0].text.replace(/\*\*/g, '');
    document.getElementById('paper').innerHTML = '';
    const lines = ans.split('\n');
    stepsData = lines.filter(l => l.trim() !== '').map(l => ({ text: l, msg: "অনলাইন AI সমাধান সম্পন্ন!" }));
    while (nextStep()) {}
  } catch (e) {
    document.getElementById('paper').innerText = "";
    document.getElementById('explainBox').innerText = "❌ ত্রুটি: ইন্টারনেট সংযোগ বা API Key চেক করুন (" + e.message + ")";
  }
}

function drawShape(type, v1, v2) {
  const c = document.createElement('canvas'); c.width = 240; c.height = 130;
  const ctx = c.getContext('2d'); ctx.strokeStyle = '#0b3d91'; ctx.fillStyle = '#0b3d91'; ctx.lineWidth = 2.5; ctx.font = 'bold 14px sans-serif';
  if (type === 'pyth') { ctx.beginPath(); ctx.moveTo(60, 20); ctx.lineTo(60, 105); ctx.lineTo(180, 105); ctx.closePath(); ctx.stroke(); ctx.fillText(`a=${toBn(v1)}`, 10, 65); ctx.fillText(`b=${toBn(v2)}`, 100, 125); }
  else if (type === 'circle' || type === 'sphere') { ctx.beginPath(); ctx.arc(120, 65, 45, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(120, 65); ctx.lineTo(165, 65); ctx.stroke(); ctx.fillText(`r=${toBn(v1)}`, 125, 60); }
  else if (type === 'rect') { ctx.strokeRect(50, 25, 140, 75); ctx.fillText(`${toBn(v1)} × ${toBn(v2)}`, 90, 120); }
  else if (type === 'cone') { ctx.beginPath(); ctx.moveTo(120, 15); ctx.lineTo(75, 105); ctx.moveTo(120, 15); ctx.lineTo(165, 105); ctx.stroke(); ctx.beginPath(); ctx.ellipse(120, 105, 45, 12, 0, 0, Math.PI * 2); ctx.stroke(); }
  else if (type === 'cyl') { ctx.strokeRect(80, 25, 80, 80); ctx.beginPath(); ctx.ellipse(120, 25, 40, 10, 0, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.ellipse(120, 105, 40, 10, 0, 0, Math.PI * 2); ctx.stroke(); }
  return c;
}

function genOffline(mode, n1, n2) {
  let a = parseFloat(n1), b = parseFloat(n2 || "0"), pi = 22/7;
  if (mode === 'pyth') return [{ draw: drawShape('pyth', a, b), msg: "পিথাগোরাসের উপপাদ্য" }, { text: `অতিভুজ = √(${toBn(a)}² + ${toBn(b)}²) = ${toBn(+(Math.sqrt(a*a+b*b)).toFixed(2))}`, msg: "সমাধান সম্পন্ন" }];
  if (mode === 'circle') return [{ draw: drawShape('circle', a, 0), msg: "বৃত্তের হিসাব" }, { text: `পরিধি = ${toBn(+(2*pi*a).toFixed(2))}\nক্ষেত্রফল = ${toBn(+(pi*a*a).toFixed(2))}`, msg: "সমাধান সম্পন্ন" }];
  if (mode === 'rect') return [{ draw: drawShape('rect', a, b), msg: "আয়তক্ষেত্র" }, { text: `ক্ষেত্রফল = ${toBn(a*b)}, পরিসীমা = ${toBn(2*(a+b))}`, msg: "সমাধান সম্পন্ন" }];
  if (mode === 'sphere') return [{ draw: drawShape('sphere', a, 0), msg: "গোলক" }, { text: `ক্ষেত্রফল = ${toBn(+(4*pi*a*a).toFixed(2))}\nআয়তন = ${toBn(+((4/3)*pi*a*a*a).toFixed(2))}`, msg: "সমাধান সম্পন্ন" }];
  if (mode === 'cone') return [{ draw: drawShape('cone', a, b), msg: "শঙ্কু" }, { text: `তির্যক উচ্চতা = ${toBn(+(Math.sqrt(a*a+b*b)).toFixed(2))}\nআয়তন = ${toBn(+((1/3)*pi*a*a*b).toFixed(2))}`, msg: "সমাধান সম্পন্ন" }];
  if (mode === 'cyl') return [{ draw: drawShape('cyl', a, b), msg: "চোঙ" }, { text: `বক্রতল = ${toBn(+(2*pi*a*b).toFixed(2))}\nআয়তন = ${toBn(+(pi*a*a*b).toFixed(2))}`, msg: "সমাধান সম্পন্ন" }];
  if (mode === 'add' || mode === 'sub') {
    let p1 = n1.split('.'), p2 = n2.split('.'), dec = Math.max((p1[1]||'').length, (p2[1]||'').length);
    let r = (mode === 'add') ? (BigInt(p1[0]+(p1[1]||'').padEnd(dec,'0')) + BigInt(p2[0]+(p2[1]||'').padEnd(dec,'0'))) : (BigInt(p1[0]+(p1[1]||'').padEnd(dec,'0')) - BigInt(p2[0]+(p2[1]||'').padEnd(dec,'0')));
    let st = r.toString().padStart(dec+1, '0'), ans = dec > 0 ? st.slice(0,-dec)+'.'+st.slice(-dec) : st;
    let w = Math.max(n1.length, n2.length, ans.length) + 2;
    let l1 = toBn(n1.padStart(w)), l2 = (mode==='add'?'+':'-') + toBn(n2.padStart(w-1)), dash = "-".repeat(w);
    let steps = [{ text: `${l1}\n${l2}\n${dash}`, msg: "ডানদিক (এককের ঘর) থেকে শুরু" }];
    for (let k = 1; k <= ans.length; k++) {
      let part = " ".repeat(w - k) + ans.slice(-k);
      steps.push({ text: `${l1}\n${l2}\n${dash}\n${toBn(part)}`, msg: `ডানদিক থেকে ${toBn(k)} নম্বর ঘর সমাধান` });
    }
    steps[steps.length-1].msg = `উত্তর = ${toBn(ans)}`;
    return steps;
  }
  if (mode === 'mul') {
    let ansStr = String(+(a * b).toFixed(4)), s2 = String(Math.floor(Math.abs(b)));
    let w = Math.max(n1.length, n2.length + 2, ansStr.length) + 1;
    let l1 = toBn(n1.padStart(w)), l2 = "×" + toBn(n2.padStart(w - 1)), dash = "-".repeat(w);
    let steps = [{ text: `${l1}\n${l2}\n${dash}`, msg: "ডানদিক (এককের ঘর) থেকে গুণ শুরু" }];
    let acc = `${l1}\n${l2}\n${dash}`;
    for (let i = s2.length - 1; i >= 0; i--) {
      let d = parseInt(s2[i]), p = Math.round(Math.abs(a) * d * 10000) / 10000;
      let shift = s2.length - 1 - i;
      let raw = String(p) + (shift > 0 ? "×".repeat(shift) : "");
      acc += "\n" + toBn(raw.padStart(w));
      steps.push({ text: acc, msg: `ডানদিকের ${toBn(d)} দিয়ে গুণ` });
    }
    if (s2.length > 1) {
      acc += `\n${dash}\n${toBn(ansStr.padStart(w))}`;
      steps.push({ text: acc, msg: "ডানদিক থেকে যোগ করে চূড়ান্ত গুণফল" });
    } else {
      steps[steps.length-1].msg = "গুণ সম্পন্ন";
    }
    return steps;
  }
  if (mode === 'div') {
    if (b === 0) return [{ text: "শূন্য দিয়ে ভাগ করা যায় না!", msg: "ভুল সংখ্যা" }];
    let dividend = Math.abs(a), divisor = Math.abs(b);
    let qStr = "", rem = 0, started = false, decAdded = false;
    let sDiv = String(dividend);
    let steps = [{ text: `${toBn(divisor)} ) ${toBn(dividend)} (`, msg: "ভাগ শুরু" }];
    let idx = 0, decCount = 0;
    while (idx < sDiv.length || (rem !== 0 && decCount < 3)) {
      let ch = "";
      if (idx < sDiv.length) {
        ch = sDiv[idx++];
        if (ch === ".") {
          if (!started) { qStr += "0"; started = true; }
          qStr += "."; decAdded = true;
          continue;
        }
      } else {
        if (!decAdded) {
          if (!started) { qStr += "0"; started = true; }
          qStr += "."; decAdded = true;
        }
        ch = "0"; decCount++;
      }
      rem = rem * 10 + parseInt(ch);
      if (rem < divisor && !started) continue;
      started = true;
      let qDigit = Math.floor(rem / divisor);
      let prod = qDigit * divisor;
      let newRem = rem - prod;
      qStr += qDigit;
      steps[0].text = `${toBn(divisor)} ) ${toBn(dividend)} ( ${toBn(qStr)}`;
      let pad = " ".repeat(String(divisor).length + 3);
      steps.push({
        text: `${pad}${toBn(rem)}\n${pad}-${toBn(prod)}\n${pad}-----\n${pad}${toBn(newRem)}`,
        msg: `${toBn(rem)}-এর মধ্যে ${toBn(divisor)} যায় ${toBn(qDigit)} বার (ভাগফল: ${toBn(qStr)})`
      });
      rem = newRem;
    }
    steps.push({ text: `চূড়ান্ত ভাগফল = ${toBn(qStr)}${rem > 0 ? ", অবশিষ্ট = " + toBn(rem) : ""}`, msg: "ভাগ সম্পন্ন" });
    return steps;
  }
  return [];
}

function nextStep() {
  if (currentStepIdx >= stepsData.length) return false;
  const s = stepsData[currentStepIdx], p = document.getElementById('paper');
  document.getElementById('explainBox').innerText = s.msg;
  if (s.draw) p.appendChild(s.draw);
  if (s.text) { const d = document.createElement('div'); d.className = 'step-line'; d.innerText = s.text; p.appendChild(d); }
  currentStepIdx++; return true;
}

function solveAction() {
  const m = document.getElementById('mode').value;
  if (m === 'ai') { solveWithAI(); return; }
  resetBoard();
  stepsData = genOffline(m, document.getElementById('num1').value, document.getElementById('num2').value);
  while (nextStep()) {}
}
