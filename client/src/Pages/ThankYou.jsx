import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { submitFeedback } from "../services/api";
import FeelifyLogo from "../Components/FeelifyLogo";
import { CheckIcon, SendIcon } from "../Components/Icons";

const RATINGS = ["Spot-on vibe", "Pretty close", "Needs tuning"];

function ThankYou() {
  const location = useLocation();
  const mood = new URLSearchParams(location.search).get("mood") || "";

  const [rating, setRating] = useState("Spot-on vibe");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setError("");
    setSubmitting(true);
    try {
      await submitFeedback({ message, rating, mood });
      setSubmitted(true);
      setMessage("");
    } catch {
      setError("Could not save feedback right now — please ensure the server is running.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: "600px", margin: "1rem auto 0" }}>
      <div className="glass-card" style={{ padding: "2.5rem", textAlign: "center" }}>
        <div style={{ marginBottom: "1.1rem" }}>
          <FeelifyLogo stacked />
        </div>

        <h1 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: "0.5rem" }}>
          Thank you for listening with Feelify
        </h1>
        <p style={{ color: "var(--text-secondary)", marginBottom: "1.5rem" }}>
          We hope your soundtrack met you right where you are. Share how the
          match felt so we can make Feelify even better.
        </p>

        {submitted ? (
          <div style={{ padding: "1.25rem", borderRadius: "20px", background: "var(--grad-pink)" }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", fontWeight: 700, color: "var(--deep-purple)", marginBottom: "0.35rem" }}>
              <CheckIcon size={18} />
              <span>Feedback saved</span>
            </div>
            <p style={{ fontSize: "0.92rem", color: "var(--text-secondary)" }}>
              Thank you for helping tune Feelify&apos;s emotional matching!
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: "0.55rem", marginBottom: "1.25rem" }}>
              {RATINGS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`mood-chip-btn ${rating === item ? "active" : ""}`}
                  onClick={() => setRating(item)}
                >
                  {item}
                </button>
              ))}
            </div>

            <textarea
              className="textarea-glass"
              placeholder="Enjoyed the vibe? Tell us what felt right or what we can refine..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              style={{ marginBottom: "1rem" }}
            />

            {error && (
              <div className="status-notice" style={{ marginBottom: "1rem", textAlign: "left" }}>
                {error}
              </div>
            )}

            <button type="submit" className="btn btn-purple" disabled={submitting} style={{ width: "100%" }}>
              <SendIcon size={16} />
              <span>{submitting ? "Submitting..." : "Submit Feedback"}</span>
            </button>
          </form>
        )}

        <div style={{ display: "flex", justifyContent: "center", gap: "0.75rem", flexWrap: "wrap", marginTop: "1.6rem" }}>
          <Link to="/" className="btn btn-glass">
            Back to Home
          </Link>
          <Link to="/questions" className="btn btn-pink">
            Take Quiz Again
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ThankYou;
