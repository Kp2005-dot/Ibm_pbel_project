const express = require("express");
const router = express.Router();
const {
  runPipeline,
  getActivity,
  getOutput
} = require("../services/pipelineService");

router.get("/activity", (_req, res) => {
  res.json({ activity: getActivity() });
});

router.get("/output", (_req, res) => {
  res.json({ output: getOutput() });
});

router.post("/pipeline/run", (req, res) => {
  const result = runPipeline(req.body);

  if (!result.ok) {
    return res.status(400).json({
      error: result.error,
      stage: result.stage,
      activity: getActivity()
    });
  }

  return res.status(201).json({
    message: "Pipeline completed successfully.",
    record: result.record,
    activity: getActivity()
  });
});

module.exports = router;
