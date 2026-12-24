const $ = (id) => document.getElementById(id);
const form = $("pipelineForm");
const runBtn = $("runBtn");

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function setNotice(message, type = "") {
  const notice = $("notice");
  notice.textContent = message;
  notice.className = `notice ${type}`;
}

function setStages(activity = []) {
  document.querySelectorAll(".stage").forEach((stage) => {
    stage.classList.remove("done", "failed");
    const name = stage.dataset.stage;
    const latest = activity.find((item) => item.stage === name);
    const state = stage.querySelector(".stage-state");
    if (!latest) { state.textContent = "Ready"; return; }
    state.textContent = latest.status;
    if (latest.status === "Completed") stage.classList.add("done");
    if (latest.status === "Failed") stage.classList.add("failed");
  });
}

function renderActivity(items) {
  const container = $("activityList");
  if (!items.length) {
    container.innerHTML = '<p class="empty">No activity yet. Run the pipeline to see backend events.</p>';
    return;
  }
  container.innerHTML = items.map((item) => `
    <article class="activity-item">
      <div class="activity-top">
        <strong>${escapeHtml(item.stage)}</strong>
        <span class="status ${escapeHtml(item.status.toLowerCase())}">${escapeHtml(item.status)}</span>
      </div>
      <p>${escapeHtml(item.message)}</p>
      <time>${new Date(item.time).toLocaleString()}</time>
    </article>
  `).join("");
  setStages(items);
}

async function refreshData() {
  try {
    const [healthRes, activityRes, outputRes] = await Promise.all([
      fetch("/api/health"), fetch("/api/activity"), fetch("/api/output")
    ]);
    if (!healthRes.ok || !activityRes.ok || !outputRes.ok) throw new Error("Backend request failed");
    $("serverStatus").textContent = "Backend online";
    const activityData = await activityRes.json();
    const outputData = await outputRes.json();
    renderActivity(activityData.activity);
    $("outputCount").textContent = `${outputData.output.length} record${outputData.output.length === 1 ? "" : "s"}`;
    $("outputPreview").textContent = outputData.output.length
      ? JSON.stringify(outputData.output, null, 2)
      : "No records delivered yet.";
  } catch (error) {
    $("serverStatus").textContent = "Backend offline";
    setNotice("Cannot reach the backend. Start the server with npm start.", "error");
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  runBtn.disabled = true;
  runBtn.textContent = "Processing…";
  setNotice("Sending record to the backend…");
  try {
    const payload = Object.fromEntries(new FormData(form).entries());
    const response = await fetch("/api/pipeline/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    if (!response.ok) {
      setNotice(data.error || "Pipeline failed.", "error");
    } else {
      setNotice(`Success: record ${data.record.id} was delivered.`, "success");
    }
    await refreshData();
  } catch (error) {
    setNotice("Request failed. Check that the backend is running.", "error");
  } finally {
    runBtn.disabled = false;
    runBtn.innerHTML = 'Run pipeline <span>→</span>';
  }
});

$("sampleBtn").addEventListener("click", () => {
  $("title").value = "PBEL class activity";
  $("department").value = "Computer Science";
  $("source").value = "postman-demo";
  $("message").value = "Learning secure data pipeline concepts with IBM PBEL.";
  setNotice("Sample data loaded. Click Run pipeline when ready.");
});

$("refreshBtn").addEventListener("click", refreshData);
refreshData();
