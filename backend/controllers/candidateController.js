const Candidate = require("../models/Candidate");
const axios = require("axios");

// Add Candidate
const addCandidate = async (req, res) => {
  try {
    const { name, email, skills, experience, bio } = req.body;

    const newCandidate = new Candidate({
      name,
      email,
      skills,
      experience,
      bio,
    });

    await newCandidate.save();

    res.status(201).json({
      message: "Candidate added successfully",
      candidate: newCandidate,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error adding candidate",
      error: error.message,
    });
  }
};

// Get All Candidates
const getCandidates = async (req, res) => {
  try {
    const candidates = await Candidate.find().lean();

    res.status(200).json(candidates);
  } catch (error) {
    res.status(500).json({
      message: "Error fetching candidates",
      error: error.message,
    });
  }
};

// Delete Candidate
const deleteCandidate = async (req, res) => {
  try {
    const candidate = await Candidate.findByIdAndDelete(
      req.params.id
    );

    if (!candidate) {
      return res.status(404).json({
        message: "Candidate not found",
      });
    }

    res.status(200).json({
      message: "Candidate deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Error deleting candidate",
      error: error.message,
    });
  }
};

// Match Candidates
const matchCandidates = async (req, res) => {
  try {
    const { requiredSkills, minExperience } = req.body;

    const candidates = await Candidate.find().lean();

    const rankedCandidates = candidates
      .map((candidate) => {
        const matchedSkills = candidate.skills.filter((skill) =>
          requiredSkills.includes(skill)
        );

        const skillScore =
          (matchedSkills.length / requiredSkills.length) * 100;

        let experienceScore = 0;

        if (candidate.experience >= minExperience) {
          experienceScore = 20;
        }

        const totalScore = Math.round(
          skillScore + experienceScore
        );

        let ranking = "Low Match";

        if (totalScore >= 80) {
          ranking = "High Match";
        } else if (totalScore >= 50) {
          ranking = "Medium Match";
        }

        return {
          name: candidate.name,
          email: candidate.email,
          skills: candidate.skills,
          experience: candidate.experience,
          matchedSkills,
          matchScore: totalScore,
          ranking,
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore);

    res.status(200).json(rankedCandidates);
  } catch (error) {
    res.status(500).json({
      message: "Error matching candidates",
      error: error.message,
    });
  }
};

// AI Shortlisting
const aiShortlistCandidates = async (req, res) => {
  try {
    const { requiredSkills, minExperience } = req.body;

    const candidates = await Candidate.find().lean();

    const formattedCandidates = candidates
      .map(
        (candidate, index) => `
${index + 1}. ${candidate.name}
Skills: ${candidate.skills.join(", ")}
Experience: ${candidate.experience} years
Bio: ${candidate.bio}
`
      )
      .join("\n");

    const prompt = `
Job Requirements:
Required Skills: ${requiredSkills.join(", ")}
Minimum Experience: ${minExperience} years

Candidates:
${formattedCandidates}

Rank the best candidates for this job and explain why.
`;

    try {
      const response = await axios.post(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          model: "microsoft/phi-3-mini-128k-instruct:free",
          messages: [
            {
              role: "system",
              content:
                "You are an AI recruitment assistant that ranks candidates professionally.",
            },
            {
              role: "user",
              content: prompt,
            },
          ],
          temperature: 0.7,
          max_tokens: 500,
        },
        {
          headers: {
            Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:5000",
            "X-Title": "Candidate Shortlisting System",
          },
        }
      );

      return res.status(200).json({
        source: "OpenRouter AI",
        aiResponse:
          response.data.choices[0].message.content,
      });
    } catch (aiError) {
      const fallbackResults = candidates
        .map((candidate) => {
          const matchedSkills = candidate.skills.filter((skill) =>
            requiredSkills.includes(skill)
          );

          const skillMatchPercentage = Math.round(
            (matchedSkills.length / requiredSkills.length) * 100
          );

          let recommendation = "";

          if (
            skillMatchPercentage >= 80 &&
            candidate.experience >= minExperience
          ) {
            recommendation =
              "Excellent fit for the role with strong matching skills and sufficient experience.";
          } else if (skillMatchPercentage >= 50) {
            recommendation =
              "Moderately suitable candidate with partial skill match.";
          } else {
            recommendation =
              "Low suitability due to insufficient matching skills.";
          }

          return {
            candidate: candidate.name,
            matchedSkills,
            experience: candidate.experience,
            matchPercentage: skillMatchPercentage,
            recommendation,
          };
        })
        .sort((a, b) => b.matchPercentage - a.matchPercentage);

      return res.status(200).json({
        source: "Fallback Intelligent Ranking System",
        aiAvailable: false,
        message:
          "OpenRouter credits unavailable. Using intelligent fallback recommendation system.",
        results: fallbackResults,
      });
    }
  } catch (error) {
    res.status(500).json({
      message: "AI Shortlisting Failed",
      error: error.message,
    });
  }
};

module.exports = {
  addCandidate,
  getCandidates,
  deleteCandidate,
  matchCandidates,
  aiShortlistCandidates,
};