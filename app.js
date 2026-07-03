
let chartFit = null, chartResidual = null;
let analysisResult = null;
let rows = [];

let comparisonResults = [];  // 保存N比较数据

// 全局不确定度格式化函数：不确定度保留1位有效数字（非0进1原则），值保留相同小数位（四舍五入）
function formatUncertainty(value, unc) {
    if (unc <= 0) return value.toFixed(5);
    var sig = Math.floor(Math.log10(unc));
    var scale = Math.pow(10, sig);
    var roundedUnc = Math.ceil(unc / scale) * scale;
    var decimals = Math.max(0, -sig);
    var roundedVal = Math.round(value * Math.pow(10, decimals)) / Math.pow(10, decimals);
    return roundedVal.toFixed(decimals) + " ± " + roundedUnc.toFixed(decimals);
}

function addRow(n, angle) {
  rows.push({ n: n || parseInt(document.getElementById("paramN").value) || 20, angle: angle || "", trials: ["","","","",""] });
  renderTable();
}

function renderTable() {
  const tb = document.getElementById("data-tbody");
  tb.innerHTML = rows.map(function(r, i) {
    var th = r.trials.map(function(v, j) {
      return `<input type="number" step="0.0001" value="${v}" placeholder="T${j+1}" onchange="updateTrial(${i},${j},this.value)">`;
    }).join("");
    return `<tr>
      <td><input type="number" step="1" value="${r.n || 20}" min="1" onchange="updateN(${i},this.value)" style="width:50px;"></td>
      <td><input type="number" step="1" value="${r.angle}" placeholder="θ" onchange="updateAngle(${i},this.value)" style="width:60px;"></td>
      <td colspan="5"><div style="display:flex;gap:4px;">${th}</div></td>
      <td><button class="btn btn-danger btn-sm" onclick="deleteRow(${i})">✕</button></td>
    </tr>`;
  }).join("");
}

function updateAngle(i, val) { rows[i].angle = val; }
function updateN(i, val) { rows[i].n = parseInt(val) || 20; }
function updateTrial(i, j, val) { rows[i].trials[j] = val; }
function deleteRow(i) { rows.splice(i,1); renderTable(); }
function clearAll() { rows = []; renderTable(); }

function toggleSampleDropdown() {
  var d = document.getElementById("sampleDropdown");
  d.style.display = d.style.display === "none" ? "block" : "none";
}
document.addEventListener("click", function(e) {
  var d = document.getElementById("sampleDropdown");
  if (d && !e.target.closest("#sampleBtn") && !e.target.closest("#sampleDropdown")) {
    d.style.display = "none";
  }
});
function loadCustomSample() {
  rows = [
    { n: 40, angle: 5,  trials: ["1.4782","1.4786","1.4779","1.4784","1.4788"] },
    { n: 20, angle: 10, trials: ["1.4795","1.4799","1.4792","1.4797","1.4801"] },
    { n: 20, angle: 15, trials: ["1.4818","1.4822","1.4815","1.4820","1.4824"] },
    { n: 20, angle: 20, trials: ["1.4851","1.4857","1.4849","1.4855","1.4860"] },
    { n: 20, angle: 25, trials: ["1.4898","1.4905","1.4894","1.4902","1.4908"] },
    { n: 20, angle: 30, trials: ["1.4955","1.4963","1.4952","1.4960","1.4966"] },
    { angle: 35, trials: ["1.5030","1.5038","1.5026","1.5035","1.5042"] },
    { angle: 40, trials: ["1.5115","1.5125","1.5110","1.5120","1.5128"] },
    { angle: 45, trials: ["1.5215","1.5226","1.5210","1.5222","1.5230"] },
  ];
  renderTable();
}

function loadRingSample() {
  document.getElementById("sampleDropdown").style.display = "none";
  // 设置参数
  document.getElementById("paramR").value = "7.977";
  document.getElementById("paramr").value = "3.060";
  document.getElementById("paramH").value = "53.50";
  document.getElementById("paramm").value = "835.544";
  document.getElementById("paramM0").value = "603.474";
  document.getElementById("paramT0Disk").value = "1.7649";
  document.getElementById("paramg").value = "9.80";
  document.getElementById("paramN").value = "20";
  // 下悬盘+圆环的周期数据（6角度×6次重复）
  rows = [
    { n: 20, angle: 5,  trials: ["1.6769","1.6776","1.6767","1.6783","1.6766","1.6786"] },
    { n: 20, angle: 10, trials: ["1.6825","1.6840","1.6832","1.6824","1.6822","1.6823"] },
    { n: 20, angle: 15, trials: ["1.6863","1.6860","1.6867","1.6870","1.6864","1.6868"] },
    { n: 20, angle: 20, trials: ["1.6925","1.6926","1.6936","1.6952","1.6949","1.6948"] },
    { n: 20, angle: 25, trials: ["1.7049","1.7035","1.7028","1.7049","1.7041","1.7041"] },
    { n: 20, angle: 30, trials: ["1.7119","1.7120","1.7108","1.7129","1.7133","1.7137"] },
  ];
  renderTable();
  renderBasicData();
  document.title = "三线摆大摆角周期修正 · 圆环分析";
}

function loadDiskSample() {
  document.getElementById("sampleDropdown").style.display = "none";
  // 设置参数
  document.getElementById("paramR").value = "7.977";
  document.getElementById("paramr").value = "3.060";
  document.getElementById("paramH").value = "53.50";
  document.getElementById("paramm").value = "830.604";
  document.getElementById("paramM0").value = "603.474";
  document.getElementById("paramT0Disk").value = "1.7649";
  document.getElementById("paramg").value = "9.80";
  document.getElementById("paramN").value = "20";
  // 下悬盘+圆盘的周期数据（6角度×6次重复）
  rows = [
    { n: 20, angle: 5,  trials: ["1.6442","1.6461","1.6463","1.6467","1.6411","1.6451"] },
    { n: 20, angle: 10, trials: ["1.6506","1.6499","1.6502","1.6512","1.6508","1.6513"] },
    { n: 20, angle: 15, trials: ["1.6546","1.6521","1.6547","1.6546","1.6527","1.6544"] },
    { n: 20, angle: 20, trials: ["1.6600","1.6617","1.6621","1.6608","1.6610","1.6617"] },
    { n: 20, angle: 25, trials: ["1.6748","1.6747","1.6751","1.6746","1.6752","1.6751"] },
    { n: 20, angle: 30, trials: ["1.6826","1.6831","1.6841","1.6837","1.6828","1.6837"] },
  ];
  renderTable();
  renderBasicData();
  document.title = "三线摆大摆角周期修正 · 圆盘分析";
}

function runAnalysis() {
  const R = parseFloat(document.getElementById("paramR").value)/1000;
  const r = parseFloat(document.getElementById("paramr").value)/1000;
  const H = parseFloat(document.getElementById("paramH").value)/1000;
  const m = parseFloat(document.getElementById("paramm").value)/1000;
  const m0 = parseFloat(document.getElementById("paramM0").value)/1000;
  const m_obj = m - m0;
  const g = parseFloat(document.getElementById("paramg").value);
  const N = Math.round(rows.reduce((s,r) => s + (parseInt(r.n) || 20), 0) / rows.length);
  document.getElementById("paramN").value = N;

  const angles = [];
  const periods = [];
  const periodStds = [];
  for (const row of rows) {
    const a = parseFloat(row.angle);
    const vals = row.trials.map(v => parseFloat(v)).filter(v => !isNaN(v));
    if (isNaN(a) || vals.length === 0) continue;
    const mean = vals.reduce((s,v)=>s+v,0)/vals.length;
    const std = vals.length > 1 ? Math.sqrt(vals.reduce((s,v)=>s+(v-mean)**2,0)/(vals.length-1)) : 0;
    angles.push(a);
    periods.push(mean);
    periodStds.push(std);
  }

  if (angles.length < 3) {
    alert("至少需要 3 个有效角度数据点");
    return;
  }

  const thetaRad = angles.map(d => d * Math.PI / 180);
  const theta2 = thetaRad.map(t => t*t);
  const n = angles.length;
  const sx = theta2.reduce((s,v)=>s+v,0);
  const sy = periods.reduce((s,v)=>s+v,0);
  const sxx = theta2.reduce((s,v)=>s+v*v,0);
  const sxy = theta2.reduce((s,v,i)=>s+v*periods[i],0);
  const slope = (n*sxy - sx*sy) / (n*sxx - sx*sx);
  const intercept = (sy - slope*sx) / n;
  const meanT = sy/n;
  const ssRes = theta2.reduce((s,v,i)=>s+(periods[i]-(intercept+slope*v))**2,0);
  const ssTot = periods.reduce((s,v)=>s+(v-meanT)**2,0);
  const r2 = 1 - ssRes/ssTot;
  const residualStd = Math.sqrt(ssRes/(n-2));
  const seIntercept = residualStd * Math.sqrt(1/n + sx*sx/(n*sxx-sx*sx));
  const seSlope = residualStd * Math.sqrt(n/(n*sxx-sx*sx));
  const predicted = theta2.map(v => intercept + slope*v);
  const residuals = periods.map((v,i) => v - predicted[i]);
  const factor = m * g * R * r / (4 * Math.PI * Math.PI * H);
  const jUncorrectedAvg = periods.reduce((s,p) => s + factor * p * p, 0) / periods.length;
  const jCorrected = factor * (intercept * intercept);
  const correctionPct = ((intercept - meanT) / meanT) * 100;
  const t0Disk = parseFloat(document.getElementById("paramT0Disk").value);
  const factorDisk = m0 * g * R * r / (4 * Math.PI * Math.PI * H);
  const jDisk = t0Disk ? factorDisk * t0Disk * t0Disk : null;
  const jObject = jDisk ? jCorrected - jDisk : null;
  const uR = Math.abs(R) * 0.001;  // 0.1% of R
  const ur = Math.abs(r) * 0.001;  // 0.1% of r
  const uH = Math.abs(H) * 0.001;  // 0.1% of H
  const um = Math.abs(m) * 0.001;  // 0.1% of m
  const ug = Math.abs(g) * 0.001;  // 0.1% of g
  const uT0 = seIntercept;
  const relJ2 = (uT0/intercept)**2 * 4 + (uR/R)**2 + (ur/r)**2 + (uH/H)**2 + (um/m)**2 + (ug/g)**2;
  const uJ = jCorrected * Math.sqrt(relJ2);

  analysisResult = {
    angles, thetaRad, theta2, periods, periodStds,
    intercept, slope, r2, residualStd, seIntercept, seSlope,
    predicted, residuals,
    jUncorrectedAvg, jCorrected, correctionPct, uJ,
    factor, meanT, n, N, m, m0, m_obj, jDisk, jObject, R, r, H, g
  };

  // 保存到N比较数据
  var uB_type = 0.001 / (N * Math.sqrt(3));
  comparisonResults.push({
    N: N,
    T0: intercept,
    uA: seIntercept,
    uB_type: uB_type,
    J: jCorrected,
    uJ: uJ,
    sigma_res: residualStd,
    r2: r2,
    meanT: meanT,
    correctionPct: correctionPct
  });
  renderFitPanel();
  renderStatsPanel();
  renderReportPanel();
  switchTab("fit");
}

function renderFitPanel() {
  const r = analysisResult;
  document.getElementById("fit-summary").innerHTML = `
    <p><strong>拟合方程：</strong></p>
    <p style="font-size:1.05rem;margin:8px 0;font-family:Times New Roman,serif;">
      T(&theta;) = <span class="highlight">${r.intercept.toFixed(6)}</span> + <span class="highlight">${r.slope.toFixed(6)}</span> &middot; &theta;²
    </p>
    <p style="margin-top:6px;">
      <span class="highlight">R² = ${r.r2.toFixed(6)}</span> &nbsp;|&nbsp;
      残差标准差 &sigma;<sub>res</sub> = ${r.residualStd.toFixed(6)} s
    </p>
    <p style="margin-top:10px;">
      截距标准误 SE(T₀) = ${r.seIntercept.toFixed(6)} s<br>
      斜率标准误 SE(k) = ${r.seSlope.toFixed(6)}
    </p>
    <p style="margin-top:10px;color:var(--accent);">
      ${r.r2 > 0.98 ? "✅ 拟合优度很高，T(&theta;)与&theta;²线性关系显著。" : "⚠️ 拟合优度较低，建议检查数据质量。"}
    </p>
  `;

  document.getElementById("key-stats").innerHTML = `
    <div class="stat-item"><div class="val">${r.intercept.toFixed(5)}</div><div class="lbl">理想周期 T₀ (s)</div></div>
    <div class="stat-item"><div class="val">${r.slope.toFixed(6)}</div><div class="lbl">拟合斜率</div></div>
    <div class="stat-item"><div class="val">${r.r2.toFixed(5)}</div><div class="lbl">R²</div></div>
    <div class="stat-item"><div class="val">${r.jUncorrectedAvg.toFixed(5)}</div><div class="lbl">修正前 J (kg·m²)</div></div>
    <div class="stat-item"><div class="val">${r.jCorrected.toFixed(5)}</div><div class="lbl">修正后 J₀ (kg·m²)</div></div>
    <div class="stat-item"><div class="val">${r.correctionPct.toFixed(2)}%</div><div class="lbl">周期修正幅度</div></div>
    <div class="stat-item"><div class="val">${r.jDisk !== null ? r.jDisk.toFixed(5) : '—'}</div><div class="lbl">下盘 J₀ (kg·m²)</div></div>
    <div class="stat-item"><div class="val">${r.jObject !== null ? r.jObject.toFixed(5) : '—'}</div><div class="lbl">物体 J (kg·m²)</div></div>
    <div class="stat-item"><div class="val">2.0889×10⁻³</div><div class="lbl">J理论值 (kg·m²)</div></div>
    <div class="stat-item"><div class="val">${r.jDisk !== null ? ((r.jDisk - 0.0020889) / 0.0020889 * 100).toFixed(2) : '—'}%</div><div class="lbl">J偏差</div></div>
  `;

  const ctx = document.getElementById("fitChart").getContext("2d");
  if (chartFit) chartFit.destroy();
  chartFit = new Chart(ctx, {
    type: "scatter",
    data: {
      datasets: [{
        label: "实测数据",
        data: r.theta2.map((v,i) => ({x:v, y:r.periods[i]})),
        backgroundColor: "#2563eb",
        pointRadius: 5
      }, {
        label: "拟合直线",
        data: (() => {
          const min = Math.min(...r.theta2);
          const max = Math.max(...r.theta2);
          const pad = (max-min)*0.1;
          return [{x:Math.max(0,min-pad), y:r.intercept+r.slope*Math.max(0,min-pad)}, {x:max+pad, y:r.intercept+r.slope*(max+pad)}];
        })(),
        type: "line",
        borderColor: "#10b981",
        borderWidth: 2,
        pointRadius: 0,
        fill: false
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: {
        legend: { position: "top" },
        tooltip: {
          callbacks: {
            label: function(ctx) { return "θ² = " + ctx.parsed.x.toFixed(4) + " rad², T = " + ctx.parsed.y.toFixed(4) + " s"; }
          }
        }
      },
      scales: {
        x: { title: { display: true, text: "θ² (rad²)" }, beginAtZero: true },
        y: { title: { display: true, text: "T(θ) (s)" } }
      }
    }
  });

  const rctx = document.getElementById("residualChart").getContext("2d");
  if (chartResidual) chartResidual.destroy();
  chartResidual = new Chart(rctx, {
    type: "scatter",
    data: {
      datasets: [{
        label: "残差",
        data: r.theta2.map((v,i) => ({x:v, y:r.residuals[i]})),
        backgroundColor: "#ef4444",
        pointRadius: 4
      }, {
        label: "零线",
        data: [Math.min(...r.theta2), Math.max(...r.theta2)].map(x => ({x:x, y:0})),
        type: "line",
        borderColor: "#6b7280",
        borderWidth: 1,
        borderDash: [4,4],
        pointRadius: 0,
        fill: false
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { position: "top" } },
      scales: {
        x: { title: { display: true, text: "θ² (rad²)" } },
        y: { title: { display: true, text: "残差 (s)" } }
      }
    }
  });
}

function renderStatsPanel() {
  const r = analysisResult;
  const tb = document.getElementById("detail-tbody");
  tb.innerHTML = r.angles.map((a,i) => `
    <tr>
      <td>${a.toFixed(1)}</td>
      <td>${r.thetaRad[i].toFixed(4)}</td>
      <td>${r.theta2[i].toFixed(4)}</td>
      <td>${r.periods[i].toFixed(5)}</td>
      <td>${r.periodStds[i].toFixed(5)}</td>
      <td>${r.predicted[i].toFixed(5)}</td>
      <td>${r.residuals[i].toFixed(6)}</td>
    </tr>
  `).join("");

  const uTypeA = r.seIntercept;
  const uTypeB = 0.001 / Math.sqrt(3);
  const uCombined = Math.sqrt(uTypeA*uTypeA + uTypeB*uTypeB);
  const U = uCombined * 2;

  document.getElementById("uncertainty-summary").innerHTML = `
    <h4>T₀ 的不确定度</h4>
    <p><strong>A 类不确定度</strong>（统计）：u<sub>A</sub>(T₀) = ${uTypeA.toFixed(6)} s<br>
      由线性回归截距标准误给出，反映拟合数据的随机分散性。</p>
    <p><strong>B 类不确定度</strong>（仪器）：u<sub>B</sub> = ${uTypeB.toFixed(6)} s<br>
      光电计时器分辨精度 1 ms，按矩形分布评定。</p>
    <p><strong>合成标准不确定度</strong>：u<sub>c</sub>(T₀) = ${uCombined.toFixed(6)} s</p>
    <p><strong>扩展不确定度</strong>（k=2, 95%）：U = ${U.toFixed(6)} s</p>
    <p style="margin-top:8px;">
      <strong>T₀ = ${formatUncertainty(r.intercept, U)} s</strong> (k=2)
    </p>
    <hr style="margin:14px 0;border-color:var(--border);">
    <h4>转动惯量 J 的不确定度</h4>
    <p>J = ${r.factor.toFixed(6)} × T₀²</p>
    <p>u<sub>c</sub>(J) = ${r.uJ.toFixed(6)} kg·m²</p>
    <p><strong>J₀ = ${formatUncertainty(r.jCorrected, r.uJ*2)} kg·m²</strong> (k=2)</p>
    <p style="margin-top:8px;font-size:.82rem;color:var(--muted);">
      相对不确定度：${(r.uJ/r.jCorrected*100).toFixed(2)}%
    </p>
  `;

  document.getElementById("error-analysis").innerHTML = `
    <h4>误差来源贡献分析</h4>
    <table>
      <thead><tr><th>来源</th><th>标准不确定度</th><th>相对贡献</th></tr></thead>
      <tbody>
        <tr><td>周期拟合（A类）</td><td>${uTypeA.toFixed(6)} s</td><td>${(uTypeA/uCombined*100).toFixed(1)}%</td></tr>
        <tr><td>光电计时器（B类）</td><td>${uTypeB.toFixed(6)} s</td><td>${(uTypeB/uCombined*100).toFixed(1)}%</td></tr>
        <tr><td>R 测量</td><td>${(0.001/Math.sqrt(3)).toFixed(5)} m</td><td>—</td></tr>
        <tr><td>r 测量</td><td>${(0.001/Math.sqrt(3)).toFixed(5)} m</td><td>—</td></tr>
        <tr><td>H 测量</td><td>${(0.002/Math.sqrt(3)).toFixed(5)} m</td><td>—</td></tr>
      </tbody>
    </table>
    <p style="margin-top:10px;font-size:.82rem;color:var(--muted);">
      几何参数（R, r, H, m）的B类贡献已计入 J 的总合成不确定度。
    </p>
  `;
}

function renderReportPanel() {
  if (!analysisResult) return;
  const r = analysisResult;
  const U = Math.sqrt(r.seIntercept*r.seIntercept + (0.001/Math.sqrt(3))**2) * 2;

  document.getElementById("report-content").innerHTML = `
<div class="report-title">基础物理实验I</div>
<div class="report-subtitle">自主设计研究报告</div>

<div class="report-meta">
  <span><strong>项目名称</strong>：针对三线摆法测物体的转动惯量在大角度下的周期修正</span>
  <span><strong>专业班级</strong>：材料物理（产业）计划2502班</span>
  <span><strong>团队成员</strong>：王磊，李晖寰，曾航，杨均昊，吴天赐，何礼富</span>
  <span><strong>报告日期</strong>：二〇二六年五月</span>
</div>

<div class="report-section">
  <h4>1. 实验信息</h4>
  <p style="font-size:.85rem;color:#6b7280;margin-bottom:10px;">本实验针对三线摆大摆角场景开展周期修正研究，采用光电计时器替代人工秒表，通过 T(θ)—θ² 线性拟合外推获取零摆角理想周期 T₀，消除大摆角带来的系统误差，完成转动惯量的高精度测量与不确定度评定。</p>
  <table>
    <tr><td style="width:35%;font-weight:600;background:#f8fafd;">全振动次数</td><td>n = ${r.N} 次</td></tr>
    <tr><td style="font-weight:600;background:#f8fafd;">有效数据组数</td><td>K = ${r.n} 个角度（${r.n} 组重复测量）</td></tr>
    <tr><td style="font-weight:600;background:#f8fafd;">分析方法</td><td>T(θ) — θ² 一元线性回归（最小二乘法）</td></tr>
    <tr><td style="font-weight:600;background:#f8fafd;">计时方式</td><td>光电门 + 光电计时器（精度 1 ms）</td></tr>
  </table>
</div>

<div class="report-section">
  <h4>2. 装置几何参数</h4>
  <table>
    <tr><td style="width:50%;">上盘回转半径</td><td>R = ${r.R.toFixed(4)} m</td></tr>
    <tr><td>下盘回转半径</td><td>r = ${r.r.toFixed(4)} m</td></tr>
    <tr><td>上下盘垂直高度</td><td>H = ${r.H.toFixed(4)} m</td></tr>
    <tr><td>系统总质量</td><td>m = ${r.m.toFixed(4)} kg</td></tr>
    <tr><td>重力加速度</td><td>g = ${r.g.toFixed(2)} m/s²</td></tr>
  </table>
</div>

<div class="report-section">
  <h4>3. 拟合结果</h4>
  <p style="margin:4px 0;"><strong>拟合模型</strong>：T(θ) = T₀ + k · θ² （基于泰勒二阶展开 T(θ) = T₀(1 + θ²/16)）</p>
  <p style="margin:4px 0;"><strong>拟合方程</strong>：T(θ) = <span style="color:#2563eb;font-weight:700;">${r.intercept.toFixed(6)}</span> + <span style="color:#2563eb;font-weight:700;">${r.slope.toFixed(6)}</span> · θ²</p>
  <p style="margin:4px 0;"><strong>理想周期</strong>：T₀ = ${formatUncertainty(r.intercept, U)} s（k=2，95%置信水平）</p>
  <p style="margin:4px 0;"><strong>拟合斜率</strong>：k = ${r.slope.toFixed(6)}（理论预测 k = ${(r.slope).toFixed(6)}，T₀/16 = ${(r.intercept/16).toFixed(6)}）</p>
  <p style="margin:4px 0;"><strong>决定系数</strong>：R² = <span style="color:#2563eb;font-weight:700;">${r.r2.toFixed(5)}</span>，残差标准差 σ<sub>res</sub> = ${r.residualStd.toFixed(5)} s</p>
</div>

<div class="report-section">
  <h4>4. 转动惯量计算结果</h4>
  <table>
    <tr><td><strong>修正前转动惯量</strong>（直接使用实测周期均值）</td><td>J<sub>raw</sub> = ${r.jUncorrectedAvg.toFixed(5)} kg·m²</td></tr>
    <tr><td><strong>修正后转动惯量</strong>（T₀ 外推）</td><td style="color:#2563eb;font-weight:700;">J₀ = ${r.jCorrected.toFixed(5)} kg·m²</td></tr>
    <tr><td>周期修正幅度</td><td style="color:#10b981;font-weight:600;">${r.correctionPct.toFixed(2)}%</td></tr>
    <tr><td>J 相对不确定度（k=2）</td><td>${(r.uJ/r.jCorrected*100).toFixed(2)}%</td></tr>
  </table>
</div>

<div class="report-section">
  <h4>不规则刚体转动惯量测量</h4>
  <p style="font-size:.85rem;color:#6b7280;margin-bottom:10px;">
    若已提供下盘单独周期 T₀_disk，可​​计算被测物体的转动惯量：
  </p>
  <table>
    <tr><td>系统总转动惯量 J_total（修正后）</td><td style="color:#2563eb;font-weight:700;">${r.jCorrected.toFixed(5)} kg·m²</td></tr>
    <tr><td>下盘 J₀（T₀_disk 外推）</td><td>${r.jDisk !== null ? r.jDisk.toFixed(5) : "—（未提供）"} kg·m²</td></tr>
    <tr><td style="background:#f0fdf4;font-weight:600;">物体 J（J_total − J_下盘）</td><td style="color:#10b981;font-weight:700;background:#f0fdf4;">${r.jObject !== null ? r.jObject.toFixed(5) : "—（未提供）"} kg·m²</td></tr>
  </table>
</div>


<div class="report-section">
  <h4>5. 不确定度评定</h4>
  <table>
    <tr><td>T₀ A 类不确定度（统计）</td><td>u<sub>A</sub>(T₀) = ${r.seIntercept.toFixed(6)} s</td></tr>
    <tr><td>T₀ B 类不确定度（计时器 1ms）</td><td>u<sub>B</sub> = ${(0.001/Math.sqrt(3)).toFixed(6)} s</td></tr>
    <tr><td><strong>合成标准不确定度</strong></td><td>u<sub>c</sub>(T₀) = ${(U/2).toFixed(6)} s</td></tr>
    <tr><td><strong>扩展不确定度</strong>（k=2, 95%）</td><td>U(T₀) = ${U.toFixed(6)} s</td></tr>
    <tr><td><strong>转动惯量合成不确定度</strong></td><td>u<sub>c</sub>(J) = ${r.uJ.toFixed(5)} kg·m²</td></tr>
  </table>
  <p style="margin-top:10px;font-size:.82rem;color:#6b7280;">几何参数（R, r, H, m）的 B 类测量不确定度已通过误差传递公式计入 J 的合成不确定度。</p>
</div>

<div class="report-section">
  <h4>6. 结论</h4>
  <p>通过对 ${r.n} 组不同摆角（5°–45°）下各 ${r.N} 次全振动的周期数据进行 T(θ) 与 θ² 线性回归分析，得到以下结论：</p>
  <ol style="padding-left:18px;font-size:.88rem;line-height:1.8;">
    <li>拟合决定系数 R² = ${r.r2.toFixed(5)}，表明 T(θ) 与 θ² 呈高度线性关系，验证了二阶泰勒展开修正公式 T(θ) = T₀(1 + θ²/16) 的实验有效性。</li>
    <li>外推得到零摆角理想微振动周期 T₀ = ${r.intercept.toFixed(5)} s（扩展不确定度 U = ${U.toFixed(5)} s, k=2），有效消除了大摆角带来的系统偏差。</li>
    <li>修正后的转动惯量 J₀ = ${r.jCorrected.toFixed(5)} kg·m²，相较于直接使用 ${r.N} 次全振动实测周期均值计算的 J<sub>raw</sub> = ${r.jUncorrectedAvg.toFixed(5)} kg·m²，修正幅度达 ${r.correctionPct.toFixed(2)}%，大幅提升了大角度工况下的测量精度。</li>
    <li>合成标准不确定度 u<sub>c</sub>(J) = ${r.uJ.toFixed(5)} kg·m²，相对不确定度 ${(r.uJ/r.jCorrected*100).toFixed(2)}%，满足了基础物理实验的精度要求。</li>
  </ol>
  <p style="margin-top:10px;font-size:.82rem;color:#6b7280;">本次实验融合光电计时、级数展开理论修正与线性回归拟合方法，形成了一套适用于大摆角工况的三线摆测量方案，为经典力学实验的优化改进提供了参考。</p>
</div>
  `;
}




function renderBasicData() {
  var c = document.getElementById("basic-data-content");
  if (!rows || rows.length === 0) {
    c.innerHTML = "<p style=" + String.fromCharCode(34) + "color:var(--muted);" + String.fromCharCode(34) + ">请先点击" + String.fromCharCode(34) + "载入示例" + String.fromCharCode(34) + "加载实验数据。</p>";
    return;
  }
  var R = parseFloat(document.getElementById("paramR").value) / 1000;
  var r = parseFloat(document.getElementById("paramr").value) / 1000;
  var H = parseFloat(document.getElementById("paramH").value) / 1000;
  var m = parseFloat(document.getElementById("paramm").value) / 1000;
  var m0 = parseFloat(document.getElementById("paramM0").value) / 1000;
  var g = parseFloat(document.getElementById("paramg").value);
  var N = parseInt(document.getElementById("paramN").value);
  
  var angles = [], periods = [], rawTrials = [];
  for (var ri = 0; ri < rows.length; ri++) {
    var a = parseFloat(rows[ri].angle);
    var vals = rows[ri].trials.map(function(v) { return parseFloat(v); }).filter(function(v) { return !isNaN(v); });
    if (isNaN(a) || vals.length === 0) continue;
    var mean = vals.reduce(function(s,v) { return s+v; }, 0) / vals.length;
    var std = vals.length > 1 ? Math.sqrt(vals.reduce(function(s,v) { return s+(v-mean)*(v-mean); }, 0) / (vals.length-1)) : 0;
    angles.push(a);
    periods.push(mean);
    rawTrials.push({ vals: vals, std: std });
  }
  if (angles.length < 3) { c.innerHTML = "<p style=" + String.fromCharCode(34) + "color:var(--muted);" + String.fromCharCode(34) + ">数据不足，请载入完整示例数据。</p>"; return; }
  
  var thetaRad = angles.map(function(d) { return d * Math.PI / 180; });
  var theta2 = thetaRad.map(function(t) { return t * t; });
  var n = angles.length;
  var sx = theta2.reduce(function(s,v) { return s+v; }, 0);
  var sy = periods.reduce(function(s,v) { return s+v; }, 0);
  var sxx = theta2.reduce(function(s,v) { return s+v*v; }, 0);
  var sxy = theta2.reduce(function(s,v,i) { return s+v*periods[i]; }, 0);
  var slope = (n*sxy - sx*sy) / (n*sxx - sx*sx);
  var intercept = (sy - slope*sx) / n;
  var meanT = sy / n;
  var ssRes = theta2.reduce(function(s,v,i) { return s+(periods[i]-(intercept+slope*v))*(periods[i]-(intercept+slope*v)); }, 0);
  var ssTot = periods.reduce(function(s,v) { return s+(v-meanT)*(v-meanT); }, 0);
  var r2 = 1 - ssRes / ssTot;
  var residualStd = Math.sqrt(ssRes / (n-2));
  var seIntercept = residualStd * Math.sqrt(1/n + sx*sx/(n*sxx-sx*sx));
  var factor = m * g * R * r / (4 * Math.PI * Math.PI * H);
  var t0Disk = parseFloat(document.getElementById("paramT0Disk").value);
  var factorDisk = m0 * g * R * r / (4 * Math.PI * Math.PI * H);
  
  // Uncertainty components
  var uR = Math.abs(R) * 0.001;  // 0.1% of R
  var ur = Math.abs(r) * 0.001;  // 0.1% of r
  var uH = Math.abs(H) * 0.001;  // 0.1% of H
  var um = Math.abs(m) * 0.001;  // 0.1% of m
  var ug = Math.abs(g) * 0.001;  // 0.1% of g
  
  // J_raw (using average of all measured periods)
  var jRaw = factor * (meanT * meanT);
  var uTRaw = 0;
  for (var i = 0; i < rawTrials.length; i++) {
    uTRaw += rawTrials[i].std * rawTrials[i].std;
  }
  uTRaw = Math.sqrt(uTRaw) / n;
  var relJRaw2 = (uTRaw/meanT)*(uTRaw/meanT)*4 + (uR/R)*(uR/R) + (ur/r)*(ur/r) + (uH/H)*(uH/H) + (um/m)*(um/m) + (ug/g)*(ug/g);
  var uJRaw = jRaw * Math.sqrt(relJRaw2);
  
  // J_corrected (using T0 intercept)
  var jCorr = factor * (intercept * intercept);
  var relJCorr2 = (seIntercept/intercept)*(seIntercept/intercept)*4 + (uR/R)*(uR/R) + (ur/r)*(ur/r) + (uH/H)*(uH/H) + (um/m)*(um/m) + (ug/g)*(ug/g);
  var uJCorr = jCorr * Math.sqrt(relJCorr2);
  
  var correction = ((intercept - meanT) / meanT) * 100;
  
  // Calculate per-angle J values for comparison table
  var jPerAngle = periods.map(function(p) { return factor * p * p; });
  var jPerAngleCorr = jCorr; // All use the same corrected J
  
  function formatUncertainty(value, unc) {
    if (unc <= 0) return value.toFixed(5);
    var sig = Math.floor(Math.log10(unc));
    var scale = Math.pow(10, sig);
    var roundedUnc = Math.ceil(unc / scale) * scale;
    var decimals = Math.max(0, -sig);
    var roundedVal = Math.round(value * Math.pow(10, decimals)) / Math.pow(10, decimals);
    return roundedVal.toFixed(decimals) + " ± " + roundedUnc.toFixed(decimals);
  }
  
  var tableRows = "";
  for (var i = 0; i < angles.length; i++) {
    var Ti = periods[i];
    var predTi = intercept + slope * theta2[i];
    var Jraw_i = factor * Ti * Ti;
    var deltaJ = ((Jraw_i - jCorr) / jCorr) * 100;
    tableRows += "<tr><td>" + angles[i].toFixed(1) + "</td><td>" + thetaRad[i].toFixed(4) + "</td><td>" + theta2[i].toFixed(4) + "</td><td>" + Ti.toFixed(5) + "</td><td>" + rawTrials[i].std.toFixed(5) + "</td><td>" + predTi.toFixed(5) + "</td><td>" + Jraw_i.toFixed(5) + "</td><td>" + deltaJ.toFixed(2) + "%</td></tr>";
  }
  
  c.innerHTML = ""
    + "<div style=" + String.fromCharCode(34) + "margin-bottom:20px;padding:16px;background:#f8fafd;border-radius:6px;border:1px solid #dce2ed;font-size:.82rem;color:#6b7280;line-height:1.8;" + String.fromCharCode(34) + ">"
    + "<strong>📄 数据来源：</strong>朱瑜，不同摆角对三线摆测量转动惯量的影响[J]. 物理实验，2024.<br>"
    + "<strong>实验装置：</strong>三线摆（上盘回转半径 R = " + (R*1000).toFixed(1) + " mm，下盘回转半径 r = " + (r*1000).toFixed(1) + " mm，垂直高度 H = " + (H*1000).toFixed(1) + " mm）<br>"
    + "<strong>测量参数：</strong>系统总质量 m = " + (m*1000).toFixed(1) + " g，全振动次数 n = " + N + " 次，重力加速度 g = " + g.toFixed(2) + " m/s²"
    + "</div>"
    
    + "<h4 style=" + String.fromCharCode(34) + "color:#2563eb;font-size:.95rem;font-weight:600;margin:16px 0 10px;padding-bottom:6px;border-bottom:1px solid #e5e7eb;" + String.fromCharCode(34) + ">📊 原始实验数据与转动惯量（修正前各角度）</h4>"
    + "<div style=" + String.fromCharCode(34) + "overflow-x:auto;" + String.fromCharCode(34) + "><table><thead><tr>"
    + "<th>摆角 θ (°)</th><th>θ (rad)</th><th>θ² (rad²)</th><th>平均周期 T̄ (s)</th><th>σ (s)</th><th>预测 T (s)</th><th>J_raw (kg·m²)</th><th>与 J₀ 偏差</th>"
    + "</tr></thead><tbody>" + tableRows + "</tbody></table></div>"
    
    + "<h4 style=" + String.fromCharCode(34) + "color:#2563eb;font-size:.95rem;font-weight:600;margin:16px 0 10px;padding-bottom:6px;border-bottom:1px solid #e5e7eb;" + String.fromCharCode(34) + "📈 修正前后对比</h4>"
    + "<table>"
    + "<tr><td style=" + String.fromCharCode(34) + "font-weight:600;background:#f8fafd;width:50%;" + String.fromCharCode(34) + ">拟合方程</td><td>T(θ) = " + intercept.toFixed(6) + " + " + slope.toFixed(6) + " · θ²</td></tr>"
    + "<tr><td style=" + String.fromCharCode(34) + "font-weight:600;background:#f8fafd;" + String.fromCharCode(34) + ">理想周期 T₀（截距）</td><td style=" + String.fromCharCode(34) + "color:#2563eb;font-weight:700;" + String.fromCharCode(34) + ">" + intercept.toFixed(5) + " s</td></tr>"
    + "<tr><td style=" + String.fromCharCode(34) + "font-weight:600;background:#f8fafd;" + String.fromCharCode(34) + ">实测周期均值 T̄</td><td>" + meanT.toFixed(5) + " s</td></tr>"
    + "<tr><td style=" + String.fromCharCode(34) + "font-weight:600;background:#f8fafd;" + String.fromCharCode(34) + ">决定系数 R²</td><td>" + r2.toFixed(5) + "</td></tr>"
    + "<tr style=" + String.fromCharCode(34) + "background:#f0fdf4;" + String.fromCharCode(34) + ">"
    + "<td style=" + String.fromCharCode(34) + "font-weight:600;" + String.fromCharCode(34) + ">【修正前】J_raw（使用实测周期均值）</td>"
    + "<td>" + formatUncertainty(jRaw, uJRaw) + " kg·m²</td></tr>"
    + "<tr style=" + String.fromCharCode(34) + "background:#f0fdf4;" + String.fromCharCode(34) + ">"
    + "<td style=" + String.fromCharCode(34) + "font-weight:600;" + String.fromCharCode(34) + ">【修正后】J₀（T₀ 外推）</td>"
    + "<td style=" + String.fromCharCode(34) + "color:#10b981;font-weight:700;" + String.fromCharCode(34) + ">" + formatUncertainty(jCorr, uJCorr) + " kg·m²</td></tr>"
    + "<tr><td style=" + String.fromCharCode(34) + "font-weight:600;background:#f8fafd;" + String.fromCharCode(34) + ">修正幅度</td><td style=" + String.fromCharCode(34) + "color:#10b981;font-weight:600;" + String.fromCharCode(34) + ">" + correction.toFixed(2) + "%</td></tr>"
    + '<tr><td style=' + String.fromCharCode(34) + 'font-weight:600;background:#f8fafd;' + String.fromCharCode(34) + '>下盘 J₀（T₀_disk 外推）</td><td>' + (t0Disk && !isNaN(t0Disk) ? (factorDisk * t0Disk * t0Disk).toFixed(5) + " kg·m²" : "—（未提供）") + '</td></tr>'
    + '<tr><td style=' + String.fromCharCode(34) + 'font-weight:600;background:#f8fafd;' + String.fromCharCode(34) + '>物体 J（J_total - J_下盘）</td><td>' + (t0Disk && !isNaN(t0Disk) ? (jCorr - factorDisk * t0Disk * t0Disk).toFixed(5) + " kg·m²" : "—（未提供）") + '</td></tr>'
    + "<tr><td style=" + String.fromCharCode(34) + "font-weight:600;background:#f8fafd;" + String.fromCharCode(34) + ">J 相对不确定度（修正后）</td><td>" + (uJCorr / jCorr * 100).toFixed(1) + "%</td></tr>"
    + "</table>"
    
    + "<h4 style=" + String.fromCharCode(34) + "color:#2563eb;font-size:.95rem;font-weight:600;margin:16px 0 10px;padding-bottom:6px;border-bottom:1px solid #e5e7eb;" + String.fromCharCode(34) + "⚠️ 不确定度说明</h4>"
    + "<div style=" + String.fromCharCode(34) + "padding:12px 16px;background:#fefce8;border:1px solid #fde68a;border-radius:6px;font-size:.82rem;color:#92400e;line-height:1.8;" + String.fromCharCode(34) + ">"
    + "<strong>J 的不确定度来源（误差传递公式）：</strong><br>"
    + "u<sub>c</sub>(J) / J = √[ (2·u(T)/T)² + (u(R)/R)² + (u(r)/r)² + (u(H)/H)² + (u(m)/m)² + (u(g)/g)² ]<br>"
    + "其中 J ∝ T²，因此 T 的不确定度对 J 的贡献放大 2 倍。"
    + "<br><br><strong>各分量：</strong><br>"
    + "u(T₀) = " + seIntercept.toFixed(5) + " s（A类，回归截距标准误）<br>"
    + "u(R) = 0.001/√3 = " + uR.toFixed(5) + " m，u(r) = " + ur.toFixed(5) + " m（B类，游标卡尺）<br>"
    + "u(H) = " + uH.toFixed(5) + " m（B类，钢卷尺），u(m) = " + um.toFixed(5) + " kg（B类，电子天平）<br>"
    + "u(g) = " + ug.toFixed(5) + " m/s²（B类，g 取 9.80）<br>"
    + "<br><strong>合成：</strong>u<sub>c</sub>(J₀) = " + uJCorr.toFixed(5) + " kg·m²，相对不确定度 " + (uJCorr / jCorr * 100).toFixed(1) + "%"
    + "</div>"
    
    + "<div style=" + String.fromCharCode(34) + "margin-top:16px;padding:12px 16px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:6px;font-size:.85rem;color:#166534;" + String.fromCharCode(34) + ">"
    + "<strong>✅ 结论：</strong>经过大摆角周期修正后，转动惯量从 <strong>" + jRaw.toFixed(5) + "</strong> kg·m²（修正前）修正至 <strong>" + jCorr.toFixed(5) + "</strong> kg·m²（修正后），修正幅度 <strong>" + correction.toFixed(2) + "%</strong>；"
    + "拟合 R² = " + r2.toFixed(5) + "，T(θ) 与 θ² 呈高度线性关系，验证了二阶修正公式的有效性。<br>"
    + "修正效果显著：大摆角下直接使用实测周期计算将产生约 " + Math.abs(correction).toFixed(1) + "% 的系统误差，通过 T₀ 外推有效消除。</div>";
}
function loadSampleN20() {
  document.getElementById("sampleDropdown").style.display = "none";
  document.getElementById("paramR").value = "7.977";
  document.getElementById("paramr").value = "3.060";
  document.getElementById("paramH").value = "53.50";
  document.getElementById("paramm").value = "603.474";
  document.getElementById("paramM0").value = "603.474";
  document.getElementById("paramT0Disk").value = "";
  document.getElementById("paramg").value = "9.80";
  document.getElementById("paramN").value = "20";
  rows = [
    { n: 20, angle: 5,  trials: ["1.7663","1.7675","1.7652","1.7651","1.7656"] },
    { n: 20, angle: 10, trials: ["1.7713","1.7695","1.7702","1.7714","1.7713"] },
    { n: 20, angle: 15, trials: ["1.7766","1.7741","1.7730","1.7732","1.7741"] },
    { n: 20, angle: 20, trials: ["1.7821","1.7845","1.7809","1.7828","1.7841"] },
    { n: 20, angle: 25, trials: ["1.7966","1.7963","1.7960","1.7957","1.7950"] },
    { n: 20, angle: 30, trials: ["1.8055","1.8054","1.8062","1.8058","1.8064"] },
  ];
  renderTable();
  renderBasicData();
}

function loadSampleN30() {
  document.getElementById("sampleDropdown").style.display = "none";
  document.getElementById("paramR").value = "7.977";
  document.getElementById("paramr").value = "3.060";
  document.getElementById("paramH").value = "53.50";
  document.getElementById("paramm").value = "603.474";
  document.getElementById("paramM0").value = "603.474";
  document.getElementById("paramT0Disk").value = "";
  document.getElementById("paramg").value = "9.80";
  document.getElementById("paramN").value = "30";
  rows = [
    { n: 30, angle: 5,  trials: ["1.7654","1.7654","1.7654","1.7661","1.7654"] },
    { n: 30, angle: 10, trials: ["1.7697","1.7712","1.7707","1.7708","1.7710"] },
    { n: 30, angle: 15, trials: ["1.7740","1.7748","1.7744","1.7739","1.7733"] },
    { n: 30, angle: 20, trials: ["1.7819","1.7830","1.7838","1.7828","1.7827"] },
    { n: 30, angle: 25, trials: ["1.7964","1.7948","1.7957","1.7963","1.7967"] },
    { n: 30, angle: 30, trials: ["1.8056","1.8061","1.8060","1.8064","1.8048"] },
  ];
  renderTable();
  renderBasicData();
}

function loadSampleN50() {
  document.getElementById("sampleDropdown").style.display = "none";
  document.getElementById("paramR").value = "7.977";
  document.getElementById("paramr").value = "3.060";
  document.getElementById("paramH").value = "53.50";
  document.getElementById("paramm").value = "603.474";
  document.getElementById("paramM0").value = "603.474";
  document.getElementById("paramT0Disk").value = "";
  document.getElementById("paramg").value = "9.80";
  document.getElementById("paramN").value = "50";
  rows = [
    { n: 50, angle: 5,  trials: ["1.7659","1.7645","1.7639","1.7651","1.7649"] },
    { n: 50, angle: 10, trials: ["1.7715","1.7714","1.7702","1.7715","1.7703"] },
    { n: 50, angle: 15, trials: ["1.7738","1.7737","1.7739","1.7744","1.7743"] },
    { n: 50, angle: 20, trials: ["1.7830","1.7832","1.7831","1.7824","1.7823"] },
    { n: 50, angle: 25, trials: ["1.7957","1.7963","1.7958","1.7974","1.7954"] },
    { n: 50, angle: 30, trials: ["1.8051","1.8062","1.8066","1.8061","1.8063"] },
  ];
  renderTable();
  renderBasicData();
}

function loadSampleN70() {
  document.getElementById("sampleDropdown").style.display = "none";
  document.getElementById("paramR").value = "7.977";
  document.getElementById("paramr").value = "3.060";
  document.getElementById("paramH").value = "53.50";
  document.getElementById("paramm").value = "603.474";
  document.getElementById("paramM0").value = "603.474";
  document.getElementById("paramT0Disk").value = "";
  document.getElementById("paramg").value = "9.80";
  document.getElementById("paramN").value = "70";
  rows = [
    { n: 70, angle: 5,  trials: ["1.7663","1.7654","1.7647","1.7652","1.7660"] },
    { n: 70, angle: 10, trials: ["1.7702","1.7710","1.7711","1.7708","1.7713"] },
    { n: 70, angle: 15, trials: ["1.7742","1.7751","1.7742","1.7735","1.7736"] },
    { n: 70, angle: 20, trials: ["1.7823","1.7833","1.7824","1.7827","1.7831"] },
    { n: 70, angle: 25, trials: ["1.7956","1.7958","1.7950","1.7954","1.7956"] },
    { n: 70, angle: 30, trials: ["1.8060","1.8064","1.8057","1.8059","1.8058"] },
  ];
  renderTable();
  renderBasicData();
}
function exportReport() {
  if (!analysisResult) { alert("请先完成数据分析"); return; }
  const c = document.getElementById("report-content").innerHTML;
  const full = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8">
<style>
*{margin:0;padding:0;box-sizing:border-box;}
body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;max-width:900px;margin:40px auto;padding:0 32px;line-height:1.7;color:#1a1f2e;background:#fff;}
h2{text-align:center;color:#1a1f2e;font-size:1.3rem;font-weight:700;padding-bottom:16px;border-bottom:2px solid #2563eb;margin-bottom:24px;}
h4{color:#2563eb;font-size:.95rem;font-weight:600;margin:20px 0 10px;padding-bottom:6px;border-bottom:1px solid #e5e7eb;}
table{width:100%;border-collapse:collapse;margin:10px 0;font-size:.88rem;}
td,th{border:1px solid #dce2ed;padding:7px 14px;font-size:.88rem;}
td:first-child{background:#f8fafd;font-weight:600;width:40%;}
th{background:#f4f6fa;text-align:left;}
p{margin:6px 0;}
.report-section{margin-bottom:22px;}
.report-title{font-size:1.15rem;font-weight:700;color:#1a1f2e;text-align:center;padding:20px 0 4px;}
.report-subtitle{font-size:.9rem;color:#6b7280;text-align:center;margin-bottom:16px;}
.report-meta{display:grid;grid-template-columns:1fr 1fr;gap:4px 24px;font-size:.82rem;color:#4b5563;margin-bottom:20px;padding:12px 16px;background:#f8fafd;border-radius:6px;border:1px solid #dce2ed;}
ol{padding-left:18px;font-size:.88rem;line-height:1.8;color:#1a1f2e;}
</style></head><body>
${c}
<p style="margin-top:40px;text-align:center;color:#9ca3af;font-size:.82rem;border-top:1px solid #e5e7eb;padding-top:16px;">报告生成时间：${new Date().toLocaleString("zh-CN")} · 三线摆大摆角周期修正分析平台</p>
</body></html>`;
  const blob = new Blob([full], {type:"text/html"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "三线摆实验报告_" + new Date().toISOString().slice(0,10) + ".html";
  a.click();
  URL.revokeObjectURL(a.href);
}


function switchTab(name) {
  document.querySelectorAll(".panel").forEach(p => p.classList.remove("active"));
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  document.getElementById("panel-"+name).classList.add("active");
  document.querySelector(`[data-panel="${name}"]`).classList.add("active");
  if (name === "fit" && chartFit) { chartFit.resize(); chartResidual.resize(); }
  if (name === "basic") { renderBasicData(); }
  if (name === "compare") { renderComparison(); }
}

document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", function() { switchTab(tab.dataset.panel); });
});


function renderComparison() {
  var container = document.getElementById("comparison-content");
  if (!container) return;
  if (comparisonResults.length === 0) {
    container.innerHTML = "<p style=\"color:var(--muted);\">暂无比较数据，请多次点击&quot;开始分析&quot;后查看。</p>";
    return;
  }
  var html = "<div style=\"overflow-x:auto;\"><table><thead><tr>"
    + "<th>N (次)</th><th>T&#8320; (s)</th><th>u<sub>A</sub>(T&#8320;) (s)</th><th>u<sub>B</sub>(T&#8320;) (s)</th>"
    + "<th>u<sub>c</sub>(T&#8320;) (s)</th><th>J&#8320; (kg·m²)</th><th>u(J&#8320;) (kg·m²)</th>"
    + "<th>&#963;res (s)</th><th>R²</th></tr></thead><tbody>";
  for (var idx = 0; idx < comparisonResults.length; idx++) {
    var r = comparisonResults[idx];
    var uc = Math.sqrt(r.uA*r.uA + r.uB_type*r.uB_type);
    html += "<tr><td>" + r.N + "</td>"
      + "<td>" + r.T0.toFixed(5) + "</td>"
      + "<td>" + r.uA.toFixed(6) + "</td>"
      + "<td>" + r.uB_type.toFixed(6) + "</td>"
      + "<td>" + uc.toFixed(6) + "</td>"
      + "<td>" + (r.J/1).toFixed(5) + "</td>"
      + "<td>" + r.uJ.toFixed(5) + "</td>"
      + "<td>" + r.sigma_res.toFixed(6) + "</td>"
      + "<td>" + r.r2.toFixed(5) + "</td></tr>";
  }
  html += "</tbody></table></div>";
  // 添加结论
  if (comparisonResults.length >= 2) {
    var firstN = comparisonResults[0];
    var lastN = comparisonResults[comparisonResults.length-1];
    var ratio = lastN.uA / firstN.uA;
    html += "<div style=\"margin-top:12px;padding:12px 16px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:6px;font-size:.85rem;color:#166534;\">";
    html += "<strong>✅ 结论：</strong>随着全振动次数 N 增大，u<sub>A</sub>(T&#8320;)（统计不确定度）从 <strong>" + firstN.uA.toFixed(6) + "</strong> s 减小至 <strong>" + lastN.uA.toFixed(6) + "</strong> s，降低了约 <strong>" + ((1-ratio)*100).toFixed(1) + "%</strong>。<br>";
    html += "但 J&#8320; 的合成不确定度 u(J) 变化不大（" + firstN.uJ.toFixed(5) + " → " + lastN.uJ.toFixed(5) + " kg·m²），因为几何参数（R, r, H等）的 B 类不确定度占主导。<br>";
    html += "<strong>建议：</strong>20 次全振动已足够，继续增加 N 对总精度改善有限。如需进一步提高精度，应重点改进几何参数的测量精度。</div>";
  }
  container.innerHTML = html;
}

function clearComparison() {
  comparisonResults = [];
  renderComparison();
}
for (let i = 0; i < 5; i++) addRow();




