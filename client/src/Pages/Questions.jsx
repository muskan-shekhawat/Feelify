import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { computeMood, QUESTION_STEPS } from "../data/moods";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, SparkleIcon } from "../Components/Icons";

function Questions() {
  const navigate = useNavigate();
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState({
    feeling: "",
    energy: "",
    activity: "",
  });

  const currentStep = QUESTION_STEPS[stepIndex];
  const currentValue = answers[currentStep.key];
  const isLastStep = stepIndex === QUESTION_STEPS.length - 1;
  const progressPercent = ((stepIndex + 1) / QUESTION_STEPS.length) * 100;

  const selectOption = (value) => {
    setAnswers((prev) => ({ ...prev, [currentStep.key]: value }));
  };

  const handleNext = () => {
    if (!currentValue) return;
    if (!isLastStep) {
      setStepIndex((i) => i + 1);
      return;
    }
    const { mood, reason } = computeMood(answers);
    navigate(`/result?mood=${mood}&reason=${encodeURIComponent(reason)}`);
  };

  const handleBack = () => {
    if (stepIndex > 0) {
      setStepIndex((i) => i - 1);
    }
  };

  return (
    <div className="quiz-container">
      <div className="glass-card quiz-glass-card">
        <div style={{ marginBottom: "1.25rem" }}>
          <span className="pill-badge">
            <SparkleIcon size={13} />
            <span>Mood Check-In</span>
          </span>
        </div>

        <div className="quiz-progress-header">
          <span>
            Question {stepIndex + 1} of {QUESTION_STEPS.length}
          </span>
          <span>{Math.round(progressPercent)}% complete</span>
        </div>

        <div className="quiz-progress-bar" role="progressbar" aria-valuenow={progressPercent} aria-valuemin={0} aria-valuemax={100}>
          <div className="quiz-progress-fill" style={{ width: `${progressPercent}%` }} />
        </div>

        <div key={currentStep.key} style={{ animation: "fade-up 260ms var(--ease-smooth)" }}>
          <h1 style={{ fontSize: "clamp(1.6rem, 3vw, 2.15rem)", fontWeight: 700, marginBottom: "0.4rem" }}>
            {currentStep.title}
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.96rem" }}>
            {currentStep.subtitle}
          </p>

          <div className="quiz-options-grid">
            {currentStep.options.map((opt) => {
              const selected = currentValue === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  className={`quiz-answer-card ${selected ? "selected" : ""}`}
                  onClick={() => selectOption(opt.value)}
                >
                  <img src={opt.icon} alt="" className="quiz-answer-icon" />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: "0.98rem" }}>{opt.label}</div>
                    <div style={{ fontSize: "0.82rem", color: "var(--text-secondary)", marginTop: "0.15rem" }}>
                      {opt.desc}
                    </div>
                  </div>
                  {selected && (
                    <span
                      style={{
                        width: "26px",
                        height: "26px",
                        borderRadius: "50%",
                        background: "var(--grad-purple)",
                        color: "white",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <CheckIcon size={14} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="quiz-nav-footer">
          <button
            type="button"
            className="btn btn-glass"
            onClick={handleBack}
            disabled={stepIndex === 0}
          >
            <ArrowLeftIcon size={16} />
            <span>Back</span>
          </button>

          <button
            type="button"
            className="btn btn-purple"
            onClick={handleNext}
            disabled={!currentValue}
          >
            <span>{isLastStep ? "Reveal My Mood" : "Next Question"}</span>
            <ArrowRightIcon size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default Questions;
