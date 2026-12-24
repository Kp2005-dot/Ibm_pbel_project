const activity = [];
const output = [];
const MAX_ITEMS = 30;

function log(stage, status, message) {
  activity.unshift({
    id: `log-${Date.now()}-${Math.random().toString(16).slice(2, 7)}`,
    time: new Date().toISOString(),
    stage,
    status,
    message
  });
  if (activity.length > MAX_ITEMS) activity.pop();
}

function fail(stage, message) {
  log(stage, "Failed", message);
  return { ok: false, stage, error: message };
}

function runPipeline(input) {
  log("Ingestion", "Completed", "JSON record received by backend.");

  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return fail("Validation", "Request body must be a JSON object.");
  }

  const required = ["title", "department", "message"];
  const missing = required.filter((key) =>
    typeof input[key] !== "string" || !input[key].trim()
  );

  if (missing.length) {
    return fail("Validation", `Missing or invalid required field(s): ${missing.join(", ")}.`);
  }

  if (required.some((key) => input[key].length > 500)) {
    return fail("Validation", "Required text fields must be 500 characters or fewer.");
  }

  log("Validation", "Completed", "Required fields and basic data types are valid.");

  const record = {
    id: `doc-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
    title: input.title.trim(),
    department: input.department.trim().replace(/\s+/g, " ").toLowerCase(),
    message: input.message.trim(),
    source: typeof input.source === "string" && input.source.trim()
      ? input.source.trim().slice(0, 100)
      : "browser-workstation",
    processedAt: new Date().toISOString(),
    pipelineStatus: "delivered"
  };

  log("Transformation", "Completed", "Text normalized and processing metadata added.");
  output.unshift(record);
  if (output.length > MAX_ITEMS) output.pop();

  log("Delivery", "Completed", `Record ${record.id} added to the demo output store.`);
  log("Security", "Info", "Request passed through configured HTTP security middleware.");

  return { ok: true, record };
}

function getActivity() {
  return activity;
}

function getOutput() {
  return output;
}

module.exports = { runPipeline, getActivity, getOutput };
