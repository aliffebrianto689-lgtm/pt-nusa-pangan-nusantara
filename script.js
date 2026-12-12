
const DATA = {
  jagungNasional: 19612435,
  kedelaiNasional: 963183,

  mentah: [
    ["Aceh",205125,47910],
    ["Sumatera Utara",1519407,6549],
    ["Sumatera Barat",602549,353],
    ["Riau",30870,2145],
    ["Jambi",51712,6732],
    ["Sumatera Selatan",289007,16818],
    ["Bengkulu",52785,5388],
    ["Lampung",1502800,9815],
    ["Kepulauan Bangka Belitung",666,1],
    ["Kepulauan Riau",473,15],
    ["DKI Jakarta","...","..."],
    ["Jawa Barat",959933,98938],
    ["Jawa Tengah",3212392,129794],
    ["DI Yogyakarta",299084,18822],
    ["Jawa Timur",6131163,344998],
    ["Banten",11870,7291],
    ["Bali",40603,7259],
    ["Nusa Tenggara Barat",959973,125036],
    ["Nusa Tenggara Timur",685081,3615],
    ["Kalimantan Barat",103742,2637],
    ["Kalimantan Tengah",8189,1262],
    ["Kalimantan Selatan",128505,10536],
    ["Kalimantan Timur",8379,1519],
    ["Kalimantan Utara",1032,2239],
    ["Sulawesi Utara",300490,6685],
    ["Sulawesi Tengah",131123,13270],
    ["Sulawesi Selatan",1528413,67192],
    ["Sulawesi Tenggara",68141,12799],
    ["Gorontalo",643512,3203],
    ["Sulawesi Barat",100811,4218],
    ["Maluku",13947,707],
    ["Maluku Utara",11728,475],
    ["Papua Barat",2264,1439],
    ["Papua",6665,3522],
    ["Indonesia",19612435,963183]
  ]
};

const fmt = new Intl.NumberFormat("id-ID");
const number = value =>
  value === "..." || value === null || value === undefined
    ? "..."
    : fmt.format(value);

const percent = value =>
  `${Number(value).toFixed(2).replace(".", ",")}%`;

const PROVINCES = DATA.mentah
  .filter(row => row[0] !== "Indonesia" && typeof row[1] === "number")
  .map(row => ({
    provinsi: row[0],
    jagung: row[1],
    kedelai: row[2]
  }));

const PROCESSED = PROVINCES.map(p => ({
  ...p,
  kontribusiJagung: p.jagung / DATA.jagungNasional * 100,
  kontribusiKedelai: p.kedelai / DATA.kedelaiNasional * 100,
  total: p.jagung + p.kedelai
}));

PROCESSED.sort((a,b) => b.total - a.total);

PROCESSED.forEach((p, index) => {
  p.peringkatTotal = index + 1;
});

const CORN_RANK = [...PROCESSED].sort((a,b) => b.jagung - a.jagung);
const SOY_RANK = [...PROCESSED].sort((a,b) => b.kedelai - a.kedelai);

PROCESSED.forEach(p => {
  p.peringkatJagung = CORN_RANK.findIndex(x => x.provinsi === p.provinsi) + 1;
  p.peringkatKedelai = SOY_RANK.findIndex(x => x.provinsi === p.provinsi) + 1;
});

let charts = {};
let clusterResults = [];
let clusterChart = null;

document.addEventListener("DOMContentLoaded", () => {
  initializeNavigation();
  initializeTabs();
  initializeDashboard();
  initializeDataTables();
  initializeRegional();
  initializeMachineLearning();
  initializeTradeSimulation();
  initializeReports();
  initializeMobileMenu();
});

/* =====================================
   NAVIGATION
===================================== */

function initializeNavigation() {
  const links = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll(".page-section");

  function showSection(id) {
    sections.forEach(section => {
      section.classList.toggle("active", section.id === id);
    });

    links.forEach(link => {
      const active = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("active", active);

      if (active) {
        const label = link.textContent.trim();
        document.getElementById("currentPage").textContent =
          label.toUpperCase();
      }
    });

    history.replaceState(null, "", `#${id}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  links.forEach(link => {
    link.addEventListener("click", event => {
      event.preventDefault();
      showSection(link.getAttribute("href").slice(1));
    });
  });

  const initial = location.hash.replace("#", "");
  const validInitial = [...sections].some(s => s.id === initial);

  showSection(validInitial ? initial : "overview");
}

/* =====================================
   TABS
===================================== */

function initializeTabs() {
  const buttons = document.querySelectorAll(".tab-button");
  const contents = document.querySelectorAll(".tab-content");

  buttons.forEach(button => {
    button.addEventListener("click", () => {
      const target = button.dataset.tab;

      buttons.forEach(b => b.classList.remove("active"));
      contents.forEach(c => c.classList.remove("active"));

      button.classList.add("active");
      document.getElementById(target).classList.add("active");
    });
  });
}

/* =====================================
   DASHBOARD
===================================== */

function initializeDashboard() {
  document.getElementById("totalProduction").textContent =
    number(DATA.jagungNasional + DATA.kedelaiNasional);

  document.getElementById("cornProduction").textContent =
    number(DATA.jagungNasional);

  document.getElementById("soyProduction").textContent =
    number(DATA.kedelaiNasional);

  document.getElementById("provinceCount").textContent =
    PROVINCES.length;

  document.getElementById("commodityCornNumber").textContent =
    number(DATA.jagungNasional);

  document.getElementById("commoditySoyNumber").textContent =
    number(DATA.kedelaiNasional);

  const shareCorn =
    DATA.jagungNasional /
    (DATA.jagungNasional + DATA.kedelaiNasional) * 100;

  const shareSoy = 100 - shareCorn;

  document.querySelector(".legend-list div:first-child strong").textContent =
    percent(shareCorn);

  document.querySelector(".legend-list div:last-child strong").textContent =
    percent(shareSoy);

  const eastJava = PROCESSED.find(p => p.provinsi === "Jawa Timur");

  document.getElementById("overviewInsight").textContent =
    `Jawa Timur menempati peringkat pertama untuk kedua komoditas. ` +
    `Produksi jagung mencapai ${number(eastJava.jagung)} ton ` +
    `dan kedelai ${number(eastJava.kedelai)} ton berdasarkan data 2015.`;

  if (typeof Chart === "undefined") {
    document.querySelectorAll(".chart-wrap").forEach(el => {
      el.innerHTML =
        '<p class="chart-fallback">Grafik memerlukan koneksi internet untuk memuat Chart.js.</p>';
    });
    return;
  }

  Chart.defaults.font.family = "'DM Sans', sans-serif";
  Chart.defaults.color = "#87938a";

  createProductionChart();
  createCompositionChart();
  createComparisonChart();
}

function createProductionChart() {
  const canvas = document.getElementById("provinceChart");
  const select = document.getElementById("chartCommodity");

  function getTop(key) {
    return [...PROCESSED]
      .sort((a,b) => b[key] - a[key])
      .slice(0,10);
  }

  const initial = getTop("jagung");

  charts.production = new Chart(canvas, {
    type: "bar",
    data: {
      labels: initial.map(p => p.provinsi),
      datasets: [{
        label: "Produksi",
        data: initial.map(p => p.jagung),
        backgroundColor: "#39865b",
        borderRadius: 5,
        maxBarThickness: 22
      }]
    },
    options: {
      indexAxis: "y",
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: context => `${number(context.raw)} ton`
          }
        }
      },
      scales: {
        x: {
          grid: { color: "#edf1ed" },
          ticks: {
            font: { size: 9 },
            callback: value => `${(value / 1000000).toFixed(1)} jt`
          }
        },
        y: {
          grid: { display: false },
          ticks: { font: { size: 9 } }
        }
      }
    }
  });

  select.addEventListener("change", () => {
    const key = select.value;
    const rows = getTop(key);

    charts.production.data.labels =
      rows.map(p => p.provinsi);

    charts.production.data.datasets[0].data =
      rows.map(p => p[key]);

    charts.production.data.datasets[0].backgroundColor =
      key === "jagung" ? "#39865b" : "#d1a64d";

    charts.production.update();
  });
}

function createCompositionChart() {
  charts.composition = new Chart(
    document.getElementById("compositionChart"),
    {
      type: "doughnut",
      data: {
        labels: ["Jagung", "Kedelai"],
        datasets: [{
          data: [DATA.jagungNasional, DATA.kedelaiNasional],
          backgroundColor: ["#39865b", "#d1a64d"],
          borderWidth: 0,
          hoverOffset: 5
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "72%",
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: c => `${c.label}: ${number(c.raw)} ton`
            }
          }
        }
      }
    }
  );
}

function createComparisonChart() {
  const top = [...PROCESSED]
    .sort((a,b) => b.total - a.total)
    .slice(0,8);

  charts.comparison = new Chart(
    document.getElementById("comparisonChart"),
    {
      type: "bar",
      data: {
        labels: top.map(p => p.provinsi),
        datasets: [
          {
            label: "Jagung",
            data: top.map(p => p.jagung),
            backgroundColor: "#39865b",
            borderRadius: 4
          },
          {
            label: "Kedelai",
            data: top.map(p => p.kedelai),
            backgroundColor: "#d1a64d",
            borderRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: "bottom" },
          tooltip: {
            callbacks: {
              label: c => `${c.dataset.label}: ${number(c.raw)} ton`
            }
          }
        },
        scales: {
          x: { ticks: { font: { size: 9 } } },
          y: {
            ticks: {
              callback: value => `${(value/1000000).toFixed(1)} jt`
            }
          }
        }
      }
    }
  );
}

/* =====================================
   DATA TABLES
===================================== */

function initializeDataTables() {
  renderRawTable(DATA.mentah);
  renderProcessedTable(PROCESSED);

  document.getElementById("rawSearch").addEventListener("input", e => {
    const q = e.target.value.toLowerCase();

    const filtered = DATA.mentah.filter(row =>
      row[0].toLowerCase().includes(q)
    );

    renderRawTable(filtered);
  });

  const updateProcessed = () => {
    const q = document.getElementById("processedSearch")
      .value.toLowerCase();

    const sort = document.getElementById("processedSort").value;

    const rows = PROCESSED.filter(p =>
      p.provinsi.toLowerCase().includes(q)
    );

    const keys = {
      total: "total",
      jagung: "jagung",
      kedelai: "kedelai",
      rankCorn: "peringkatJagung",
      rankSoy: "peringkatKedelai"
    };

    const key = keys[sort];

    rows.sort((a,b) => {
      if (sort.startsWith("rank")) {
        return a[key] - b[key];
      }
      return b[key] - a[key];
    });

    renderProcessedTable(rows);
  };

  document.getElementById("processedSearch")
    .addEventListener("input", updateProcessed);

  document.getElementById("processedSort")
    .addEventListener("change", updateProcessed);

  document.getElementById("downloadRaw").addEventListener("click", () => {
    downloadCSV(
      "data-mentah-produksi-2015.csv",
      ["Provinsi", "Produksi Jagung (Ton)", "Produksi Kedelai (Ton)"],
      DATA.mentah
    );
  });

  document.getElementById("downloadProcessed")
    .addEventListener("click", downloadProcessed);
}

function renderRawTable(rows) {
  const body = document.getElementById("rawTableBody");

  body.innerHTML = rows.map((row, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>
        ${escapeHTML(row[0])}
        ${row[0] === "Indonesia"
          ? '<span class="table-badge">NASIONAL</span>'
          : ""}
      </td>
      <td class="num">${number(row[1])}</td>
      <td class="num">${number(row[2])}</td>
    </tr>
  `).join("");

  document.getElementById("rawCount").textContent =
    `${rows.length} baris data`;
}

function renderProcessedTable(rows) {
  const body = document.getElementById("processedTableBody");

  body.innerHTML = rows.map(p => `
    <tr>
      <td>${escapeHTML(p.provinsi)}</td>
      <td class="num">${number(p.jagung)}</td>
      <td class="num">${number(p.kedelai)}</td>
      <td class="num">${percent(p.kontribusiJagung)}</td>
      <td class="num">${percent(p.kontribusiKedelai)}</td>
      <td class="rank-cell">#${p.peringkatJagung}</td>
      <td class="rank-cell">#${p.peringkatKedelai}</td>
      <td class="num"><strong>${number(p.total)}</strong></td>
    </tr>
  `).join("");

  document.getElementById("processedCount").textContent =
    `${rows.length} provinsi`;
}

/* =====================================
   DATA QUALITY
===================================== */

function initializeQuality() {
  const numericCount = PROVINCES.length * 2;
  const missingCount = 2;

  const names = DATA.mentah
    .filter(r => r[0] !== "Indonesia")
    .map(r => r[0]);

  const duplicates = names.length - new Set(names).size;

  document.getElementById("validNumberCount").textContent =
    numericCount;

  document.getElementById("missingCount").textContent =
    missingCount;

  document.getElementById("duplicateCount").textContent =
    duplicates;

  const sumCorn = PROVINCES.reduce((s,p) => s + p.jagung, 0);
  const sumSoy = PROVINCES.reduce((s,p) => s + p.kedelai, 0);

  const report = [
    `Jumlah nilai numerik: ${numericCount} nilai dari 33 provinsi.`,
    `Data tidak tersedia: DKI Jakarta memiliki dua nilai bertanda "...".`,
    `Pemeriksaan duplikasi nama provinsi: ${duplicates} duplikasi ditemukan.`,
    `Penjumlahan jagung per provinsi: ${number(sumCorn)} ton; berbeda 1 ton dari total nasional.`,
    `Penjumlahan kedelai per provinsi: ${number(sumSoy)} ton; berbeda 1 ton dari total nasional.`,
    `Total nasional tetap menggunakan angka yang tercantum pada sumber data.`
  ];

  document.getElementById("qualityReport").innerHTML =
    report.map((item, i) => `
      <div class="quality-report-item">
        <span>0${i + 1}</span>
        <p>${escapeHTML(item)}</p>
      </div>
    `).join("");
}

/* =====================================
   REGIONAL INTELLIGENCE
===================================== */

function initializeRegional() {
  const select = document.getElementById("provinceSelect");

  select.innerHTML = [...PROCESSED]
    .sort((a,b) => a.provinsi.localeCompare(b.provinsi))
    .map(p => `<option value="${escapeHTML(p.provinsi)}">${escapeHTML(p.provinsi)}</option>`)
    .join("");

  select.addEventListener("change", () => {
    renderProvinceDetail(select.value);
  });

  document.getElementById("regionalCommodity")
    .addEventListener("change", e => {
      renderRegionalRanking(e.target.value);
    });

  renderRegionalRanking("jagung");
  renderProvinceDetail("Jawa Timur");
  select.value = "Jawa Timur";
}

function renderRegionalRanking(key) {
  const sorted = [...PROCESSED]
    .sort((a,b) => b[key] - a[key])
    .slice(0,10);

  const max = sorted[0][key];

  document.getElementById("regionalRanking").innerHTML =
    sorted.map((p, i) => `
      <div class="ranking-item">
        <span class="ranking-number">${String(i + 1).padStart(2,"0")}</span>
        <div>
          <div class="ranking-name">${escapeHTML(p.provinsi)}</div>
          <div class="ranking-bar">
            <span style="width:${p[key] / max * 100}%"></span>
          </div>
        </div>
        <span class="ranking-value">${number(p[key])}</span>
      </div>
    `).join("");
}

function renderProvinceDetail(name) {
  const p = PROCESSED.find(x => x.provinsi === name);
  if (!p) return;

  document.getElementById("provinceDetail").innerHTML = `
    <h3>${escapeHTML(p.provinsi)}</h3>
    <div class="province-detail-row">
      <span>Produksi Jagung</span>
      <strong>${number(p.jagung)} ton</strong>
    </div>
    <div class="province-detail-row">
      <span>Produksi Kedelai</span>
      <strong>${number(p.kedelai)} ton</strong>
    </div>
    <div class="province-detail-row">
      <span>Total Dua Komoditas</span>
      <strong>${number(p.total)} ton</strong>
    </div>
    <div class="province-detail-row">
      <span>Kontribusi Jagung</span>
      <strong>${percent(p.kontribusiJagung)}</strong>
    </div>
    <div class="province-detail-row">
      <span>Kontribusi Kedelai</span>
      <strong>${percent(p.kontribusiKedelai)}</strong>
    </div>
    <div class="province-detail-row">
      <span>Peringkat Jagung</span>
      <strong>#${p.peringkatJagung}</strong>
    </div>
    <div class="province-detail-row">
      <span>Peringkat Kedelai</span>
      <strong>#${p.peringkatKedelai}</strong>
    </div>
  `;
}

/* =====================================
   MACHINE LEARNING: K-MEANS
===================================== */

function initializeMachineLearning() {
  document.getElementById("runClustering")
    .addEventListener("click", runKMeans);

  document.getElementById("downloadClusters")
    .addEventListener("click", downloadClusterResults);

  runKMeans();
}

function standardizeData(rows) {
  const columns = ["jagung", "kedelai"];

  const means = {};
  const deviations = {};

  columns.forEach(key => {
    means[key] = rows.reduce((s,p) => s + p[key], 0) / rows.length;

    const variance = rows.reduce(
      (s,p) => s + Math.pow(p[key] - means[key], 2), 0
    ) / rows.length;

    deviations[key] = Math.sqrt(variance) || 1;
  });

  return rows.map(p => ({
    ...p,
    x: (p.jagung - means.jagung) / deviations.jagung,
    y: (p.kedelai - means.kedelai) / deviations.kedelai
  }));
}

function distance(a,b) {
  return Math.sqrt(
    Math.pow(a.x - b.x, 2) +
    Math.pow(a.y - b.y, 2)
  );
}

function initializeCentroids(points, k) {
  const sorted = [...points].sort((a,b) => a.x - b.x);

  const centroids = [];

  for (let i = 0; i < k; i++) {
    const index = Math.floor(
      (i + .5) * sorted.length / k
    );

    centroids.push({
      x: sorted[index].x,
      y: sorted[index].y
    });
  }

  return centroids;
}

function runKMeans() {
  const k = Number(document.getElementById("clusterCount").value);

  const points = standardizeData(PROCESSED);

  let centroids = initializeCentroids(points, k);
  let assignments = new Array(points.length).fill(-1);
  let iterations = 0;
  let changed = true;

  while (changed && iterations < 100) {
    changed = false;
    iterations++;

    points.forEach((point, index) => {
      let nearest = 0;
      let minDistance = Infinity;

      centroids.forEach((centroid, c) => {
        const d = distance(point, centroid);

        if (d < minDistance) {
          minDistance = d;
          nearest = c;
        }
      });

      if (assignments[index] !== nearest) {
        assignments[index] = nearest;
        changed = true;
      }
    });

    centroids = centroids.map((centroid, index) => {
      const members = points.filter(
        (_, i) => assignments[i] === index
      );

      if (!members.length) return centroid;

      return {
        x: members.reduce((s,p) => s + p.x, 0) / members.length,
        y: members.reduce((s,p) => s + p.y, 0) / members.length
      };
    });
  }

  clusterResults = points.map((p, i) => ({
    ...p,
    cluster: assignments[i] + 1
  }));

  const silhouette = calculateSilhouette(clusterResults);

  document.getElementById("mlProvinceCount").textContent =
    points.length;

  document.getElementById("mlClusterCount").textContent = k;
  document.getElementById("mlIterations").textContent = iterations;
  document.getElementById("silhouetteScore").textContent =
    silhouette.toFixed(3);

  renderClusterTable();
  renderClusterProfiles();
  renderClusterChart();

  const button = document.getElementById("runClustering");
  button.textContent = "✓ Model Berhasil Dijalankan";
  setTimeout(() => {
    button.textContent = "▶ Jalankan K-Means";
  }, 1800);
}

function calculateSilhouette(rows) {
  const clusters = [...new Set(rows.map(p => p.cluster))];

  if (clusters.length < 2) return 0;

  const scores = rows.map(point => {
    const own = rows.filter(
      p => p.cluster === point.cluster && p.provinsi !== point.provinsi
    );

    if (!own.length) return 0;

    const a = own.reduce(
      (s,p) => s + distance(point,p), 0
    ) / own.length;

    let b = Infinity;

    clusters
      .filter(c => c !== point.cluster)
      .forEach(cluster => {
        const other = rows.filter(p => p.cluster === cluster);

        if (!other.length) return;

        const avg = other.reduce(
          (s,p) => s + distance(point,p), 0
        ) / other.length;

        b = Math.min(b, avg);
      });

    if (!Number.isFinite(b)) return 0;

    return (b - a) / Math.max(a,b);
  });

  return scores.reduce((s,v) => s + v, 0) / scores.length;
}

function renderClusterTable() {
  const sorted = [...clusterResults].sort((a,b) =>
    a.cluster - b.cluster || b.jagung - a.jagung
  );

  document.getElementById("clusterTableBody").innerHTML =
    sorted.map(p => `
      <tr>
        <td>${escapeHTML(p.provinsi)}</td>
        <td class="num">${number(p.jagung)}</td>
        <td class="num">${number(p.kedelai)}</td>
        <td><span class="table-badge">Cluster ${p.cluster}</span></td>
      </tr>
    `).join("");
}

function renderClusterProfiles() {
  const k = Number(document.getElementById("clusterCount").value);
  const container = document.getElementById("clusterProfiles");

  container.innerHTML = "";

  for (let c = 1; c <= k; c++) {
    const members = clusterResults.filter(p => p.cluster === c);

    if (!members.length) continue;

    const avgCorn =
      members.reduce((s,p) => s + p.jagung, 0) / members.length;

    const avgSoy =
      members.reduce((s,p) => s + p.kedelai, 0) / members.length;

    const profile = document.createElement("div");
    profile.className = "cluster-profile";

    profile.innerHTML = `
      <strong>Cluster ${c} · ${members.length} Provinsi</strong>
      <p>
        Rata-rata jagung: ${number(Math.round(avgCorn))} ton.<br>
        Rata-rata kedelai: ${number(Math.round(avgSoy))} ton.<br>
        Anggota: ${members.map(p => escapeHTML(p.provinsi)).join(", ")}.
      </p>
    `;

    container.appendChild(profile);
  }
}

function renderClusterChart() {
  if (typeof Chart === "undefined") return;

  const colors = [
    "#28764d",
    "#d1a64d",
    "#6b8da5",
    "#a56d85",
    "#8d9b50"
  ];

  const k = Number(document.getElementById("clusterCount").value);

  const datasets = [];

  for (let c = 1; c <= k; c++) {
    const members = clusterResults.filter(p => p.cluster === c);

    datasets.push({
      label: `Cluster ${c}`,
      data: members.map(p => ({
        x: p.jagung,
        y: p.kedelai,
        province: p.provinsi
      })),
      backgroundColor: colors[c - 1],
      pointRadius: 6,
      pointHoverRadius: 9
    });
  }

  if (clusterChart) {
    clusterChart.destroy();
  }

  clusterChart = new Chart(
    document.getElementById("clusterChart"),
    {
      type: "scatter",
      data: { datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          tooltip: {
            callbacks: {
              label: context => {
                const p = context.raw;
                return `${p.province}: Jagung ${number(p.x)}, Kedelai ${number(p.y)} ton`;
              }
            }
          },
          legend: { position: "bottom" }
        },
        scales: {
          x: {
            title: { display: true, text: "Produksi Jagung (Ton)" },
            ticks: {
              callback: value => `${(value/1000000).toFixed(1)} jt`
            }
          },
          y: {
            title: { display: true, text: "Produksi Kedelai (Ton)" },
            ticks: {
              callback: value => `${(value/1000).toFixed(0)} rb`
            }
          }
        }
      }
    }
  );
}

function downloadClusterResults() {
  if (!clusterResults.length) {
    alert("Jalankan model terlebih dahulu.");
    return;
  }

  downloadCSV(
    "hasil-kmeans-nusa-pangan.csv",
    ["Provinsi","Produksi Jagung","Produksi Kedelai","Cluster"],
    clusterResults.map(p => [
      p.provinsi,
      p.jagung,
      p.kedelai,
      p.cluster
    ])
  );
}

/* =====================================
   TRADE SIMULATION
===================================== */

function initializeTradeSimulation() {
  document.getElementById("runTradeSimulation")
    .addEventListener("click", runTradeSimulation);
}

function runTradeSimulation() {
  const commodity =
    document.getElementById("tradeCommodity").value;

  const count =
    Number(document.getElementById("tradeTop").value);

  const rows = [...PROCESSED]
    .sort((a,b) => b[commodity] - a[commodity])
    .slice(0,count);

  const container = document.getElementById("tradeResult");

  container.innerHTML = `
    <div class="eyebrow">SIMULATION RESULTS</div>
    <h3 style="font-family:Manrope;margin-bottom:12px">
      Wilayah Potensial ${commodity === "jagung" ? "Jagung" : "Kedelai"}
    </h3>
    ${rows.map((p,i) => `
      <div class="trade-result-item">
        <div>
          <strong>${i+1}. ${escapeHTML(p.provinsi)}</strong>
          <br>
          <span>Kontribusi: ${
            percent(
              commodity === "jagung"
                ? p.kontribusiJagung
                : p.kontribusiKedelai
            )
          }</span>
        </div>
        <strong>${number(p[commodity])} ton</strong>
      </div>
    `).join("")}
    <p class="table-note">
      Hasil ini merupakan pemeringkatan berdasarkan produksi 2015,
      bukan bukti surplus atau ketersediaan komoditas untuk diperdagangkan.
    </p>
  `;
}

/* =====================================
   REPORT CENTER
===================================== */

function initializeReports() {
  document.getElementById("reportRaw").addEventListener("click", () => {
    downloadCSV(
      "laporan-data-mentah.csv",
      ["Provinsi","Jagung","Kedelai"],
      DATA.mentah
    );
  });

  document.getElementById("reportProcessed")
    .addEventListener("click", downloadProcessed);

  document.getElementById("printReport")
    .addEventListener("click", () => window.print());
}

function downloadProcessed() {
  downloadCSV(
    "laporan-data-olahan.csv",
    [
      "Provinsi",
      "Jagung",
      "Kedelai",
      "Kontribusi Jagung (%)",
      "Kontribusi Kedelai (%)",
      "Peringkat Jagung",
      "Peringkat Kedelai",
      "Total"
    ],
    PROCESSED.map(p => [
      p.provinsi,
      p.jagung,
      p.kedelai,
      p.kontribusiJagung.toFixed(2),
      p.kontribusiKedelai.toFixed(2),
      p.peringkatJagung,
      p.peringkatKedelai,
      p.total
    ])
  );
}

function downloadCSV(filename, headers, rows) {
  const csv = [headers, ...rows]
    .map(row =>
      row.map(value =>
        `"${String(value ?? "").replaceAll('"','""')}"`
      ).join(",")
    ).join("\r\n");

  const blob = new Blob(
    ["\ufeff" + csv],
    { type: "text/csv;charset=utf-8;" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  link.click();

  URL.revokeObjectURL(url);
}

/* =====================================
   MOBILE MENU
===================================== */

function initializeMobileMenu() {
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("overlay");

  function closeMenu() {
    sidebar.classList.remove("open");
    overlay.classList.remove("show");
  }

  document.getElementById("menuToggle").addEventListener("click", () => {
    sidebar.classList.toggle("open");
    overlay.classList.toggle("show");
  });

  overlay.addEventListener("click", closeMenu);

  document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", closeMenu);
  });
}

/* =====================================
   HELPERS
===================================== */

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// Jalankan pemeriksaan kualitas setelah halaman siap.
document.addEventListener("DOMContentLoaded", initializeQuality);
