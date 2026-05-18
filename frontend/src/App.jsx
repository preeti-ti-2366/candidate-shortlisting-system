import { useEffect, useState } from "react";
import axios from "axios";

function App() {
  // Candidate Form State
  const [candidate, setCandidate] = useState({
    name: "",
    email: "",
    skills: "",
    experience: "",
    bio: "",
  });

  // Loading States
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);

  // All Candidates
  const [candidates, setCandidates] = useState([]);

  // Job Matching Form
  const [jobData, setJobData] = useState({
    requiredSkills: "",
    minExperience: "",
  });

  // Shortlisted Results
  const [shortlistedCandidates, setShortlistedCandidates] =
    useState([]);

  // AI Results
  const [aiResults, setAiResults] = useState(null);

  // Fetch Candidates
  const fetchCandidates = async () => {
    try {
      const response = await axios.get(
        "https://candidate-shortlisting-system-backend-dcpq.onrender.com/api/candidates"
      );

      setCandidates(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchCandidates();
  }, []);

  // Candidate Form Input
  const handleChange = (e) => {
    setCandidate({
      ...candidate,
      [e.target.name]: e.target.value,
    });
  };

  // Add Candidate
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);

    try {
      const formattedCandidate = {
        ...candidate,

        skills: candidate.skills
          .split(",")
          .map((skill) => skill.trim()),

        experience: Number(candidate.experience),
      };

      const response = await axios.post(
        "https://candidate-shortlisting-system-backend-dcpq.onrender.com/api/candidates",
        formattedCandidate
      );

      alert(response.data.message);

      setCandidate({
        name: "",
        email: "",
        skills: "",
        experience: "",
        bio: "",
      });

      fetchCandidates();
    } catch (error) {
      console.log(error.response?.data || error.message);

      alert(
        error.response?.data?.message ||
          "Error adding candidate"
      );
    } finally {
      setLoading(false);
    }
  };

  // Delete Candidate
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this candidate?"
    );

    if (!confirmDelete) return;

    try {
      const response = await axios.delete(
        `https://candidate-shortlisting-system-backend-dcpq.onrender.com/api/candidates/${id}`
      );

      alert(response.data.message);

      fetchCandidates();
    } catch (error) {
      console.log(error);
      alert("Error deleting candidate");
    }
  };

  // Job Form Input
  const handleJobChange = (e) => {
    setJobData({
      ...jobData,
      [e.target.name]: e.target.value,
    });
  };

  // Match Candidates
  const handleShortlist = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post(
        "https://candidate-shortlisting-system-backend-dcpq.onrender.com/api/candidates/match",
        {
          requiredSkills: jobData.requiredSkills
            .split(",")
            .map((skill) => skill.trim()),

          minExperience: Number(
            jobData.minExperience
          ),
        }
      );

      setShortlistedCandidates(response.data);
    } catch (error) {
      console.log(error);
      alert("Error shortlisting candidates");
    }
  };

  // AI Shortlisting
  const handleAiShortlist = async () => {
    setAiLoading(true);

    try {
      const response = await axios.post(
        "https://candidate-shortlisting-system-backend-dcpq.onrender.com/api/candidates/ai-shortlist",
        {
          requiredSkills: jobData.requiredSkills
            .split(",")
            .map((skill) => skill.trim()),

          minExperience: Number(
            jobData.minExperience
          ),
        }
      );

      setAiResults(response.data);
    } catch (error) {
      console.log(error);
      alert("AI shortlisting failed");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="container mt-5">
      <h1 className="text-center mb-5">
        Candidate Shortlisting System
      </h1>

      {/* Add Candidate Form */}

      <div className="card p-4 shadow mb-5">
        <h3 className="mb-4">Add Candidate</h3>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="name"
            placeholder="Candidate Name"
            className="form-control mb-3"
            value={candidate.name}
            onChange={handleChange}
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Email"
            className="form-control mb-3"
            value={candidate.email}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="skills"
            placeholder="Skills (comma separated)"
            className="form-control mb-3"
            value={candidate.skills}
            onChange={handleChange}
            required
          />

          <input
            type="number"
            name="experience"
            placeholder="Experience in years"
            className="form-control mb-3"
            value={candidate.experience}
            onChange={handleChange}
            required
          />

          <textarea
            name="bio"
            placeholder="Bio / Projects"
            className="form-control mb-3"
            rows="4"
            value={candidate.bio}
            onChange={handleChange}
          ></textarea>

          <button
            className="btn btn-primary w-100"
            disabled={loading}
          >
            {loading
              ? "Adding Candidate..."
              : "Add Candidate"}
          </button>
        </form>
      </div>

      {/* Candidate List */}

      <h2 className="mb-4">All Candidates</h2>

      <div className="row mb-5">
        {candidates.map((candidate) => (
          <div
            className="col-md-6 mb-4"
            key={candidate._id}
          >
            <div className="card shadow p-3 h-100">
              <h4>{candidate.name}</h4>

              <p>
                <strong>Email:</strong>{" "}
                {candidate.email}
              </p>

              <p>
                <strong>Skills:</strong>{" "}
                {candidate.skills.join(", ")}
              </p>

              <p>
                <strong>Experience:</strong>{" "}
                {candidate.experience} years
              </p>

              <p>
                <strong>Bio:</strong>{" "}
                {candidate.bio}
              </p>

              <button
                className="btn btn-danger mt-2"
                onClick={() =>
                  handleDelete(candidate._id)
                }
              >
                Delete Candidate
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Job Matching Form */}

      <div className="card p-4 shadow mb-5">
        <h3 className="mb-4">
          Shortlist Candidates
        </h3>

        <form onSubmit={handleShortlist}>
          <input
            type="text"
            name="requiredSkills"
            placeholder="Required Skills"
            className="form-control mb-3"
            value={jobData.requiredSkills}
            onChange={handleJobChange}
            required
          />

          <input
            type="number"
            name="minExperience"
            placeholder="Minimum Experience"
            className="form-control mb-3"
            value={jobData.minExperience}
            onChange={handleJobChange}
            required
          />

          <button className="btn btn-success w-100 mb-3">
            Basic Shortlisting
          </button>
        </form>

        <button
          className="btn btn-dark w-100"
          onClick={handleAiShortlist}
          disabled={aiLoading}
        >
          {aiLoading
            ? "Generating AI Recommendations..."
            : "AI Shortlisting"}
        </button>
      </div>

      {/* Shortlisted Candidates */}

      <h2 className="mb-4">
        Basic Shortlisted Candidates
      </h2>

      <div className="row mb-5">
        {shortlistedCandidates.map((candidate, index) => (
          <div
            className="col-md-6 mb-4"
            key={index}
          >
            <div className="card shadow p-3 h-100 border-success">
              <h4>{candidate.name}</h4>

              <p>
                <strong>Match Score:</strong>{" "}
                {candidate.matchScore}%
              </p>

              <p>
                <strong>Ranking:</strong>{" "}
                {candidate.ranking}
              </p>

              <p>
                <strong>Matched Skills:</strong>{" "}
                {candidate.matchedSkills.join(", ")}
              </p>

              <p>
                <strong>Experience:</strong>{" "}
                {candidate.experience} years
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* AI Results */}

      {aiResults && (
        <div className="card p-4 shadow mb-5 border-dark">
          <h2 className="mb-3">
            AI Recommendation System
          </h2>

          <p>
            <strong>Source:</strong>{" "}
            {aiResults.source}
          </p>

          {aiResults.aiResponse && (
            <div className="alert alert-info">
              <pre
                style={{
                  whiteSpace: "pre-wrap",
                }}
              >
                {aiResults.aiResponse}
              </pre>
            </div>
          )}

          {aiResults.results && (
            <div>
              {aiResults.results.map(
                (result, index) => (
                  <div
                    key={index}
                    className="card p-3 mb-3"
                  >
                    <h5>{result.candidate}</h5>

                    <p>
                      <strong>
                        Match Percentage:
                      </strong>{" "}
                      {result.matchPercentage}%
                    </p>

                    <p>
                      <strong>
                        Recommendation:
                      </strong>{" "}
                      {result.recommendation}
                    </p>
                  </div>
                )
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default App;