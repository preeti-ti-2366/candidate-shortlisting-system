const express = require("express");

const {
  addCandidate,
  getCandidates,
  deleteCandidate,
  matchCandidates,
  aiShortlistCandidates,
} = require("../controllers/candidateController");

const router = express.Router();

router.post("/", addCandidate);

router.get("/", getCandidates);

router.delete("/:id", deleteCandidate);

router.post("/match", matchCandidates);

router.post("/ai-shortlist", aiShortlistCandidates);

module.exports = router;