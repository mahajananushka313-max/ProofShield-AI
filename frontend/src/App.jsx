
import { useState, useEffect } from "react";
import {
  ShieldCheck, Search, FileText, History, Settings,
  ArrowRight, Loader2, CheckCircle2, XCircle,
  AlertTriangle, HelpCircle, ExternalLink, Sparkles,
  Shield, Globe, RotateCcw, ImagePlus, Trash2
} from "lucide-react";
import "./App.css";

const API_URL = import.meta.env.DEV
  ? "http://127.0.0.1:8000"
  : "";

function App() {
  const [claim, setClaim] = useState("");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [history, setHistory] = useState([]);

  // Screenshot states
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageResult, setImageResult] = useState(null);
  const [imageLoading, setImageLoading] = useState(false);
  const [imageError, setImageError] = useState("");

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  const verdictInfo = {
    SUPPORTED: {
      label: "Supported",
      icon: CheckCircle2,
      className: "supported",
      description: "Available evidence supports this claim."
    },
    CONTRADICTED: {
      label: "Contradicted",
      icon: XCircle,
      className: "contradicted",
      description: "Available evidence contradicts this claim."
    },
    MISLEADING: {
      label: "Misleading",
      icon: AlertTriangle,
      className: "misleading",
      description: "This claim needs additional context."
    },
    INSUFFICIENT_EVIDENCE: {
      label: "Insufficient Evidence",
      icon: HelpCircle,
      className: "insufficient",
      description: "There is not enough evidence to reach a conclusion."
    }
  };

  // TEXT VERIFICATION

  const verifyClaim = async (claimText = claim) => {
    if (!claimText.trim()) {
      setError("Please enter a claim to verify.");
      return;
    }

    setLoading(true);
    setError("");
    setReport(null);

    try {
      const response = await fetch(`${API_URL}/api/verify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ claim: claimText })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Verification failed.");
      }

      setReport(data);

      setHistory(previous => [
        {
          claim: claimText,
          verdict: data.verdict,
          time: new Date().toLocaleTimeString()
        },
        ...previous
      ]);

      setClaim(claimText);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // IMAGE SELECTION

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setImageError("Only JPG, PNG and WEBP images are supported.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setImageError("Image must be smaller than 5 MB.");
      return;
    }

    setImageFile(file);
    setImageResult(null);
    setImageError("");
    setImagePreview(URL.createObjectURL(file));
  };

  // IMAGE ANALYSIS

  const analyzeImage = async () => {
    if (!imageFile) {
      setImageError("Please select an image first.");
      return;
    }

    setImageLoading(true);
    setImageError("");
    setImageResult(null);

    try {
      const formData = new FormData();
      formData.append("file", imageFile);

      const response = await fetch(`${API_URL}/api/analyze-image`, {
        method: "POST",
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Image analysis failed.");
      }

      setImageResult(data);

    } catch (err) {
      setImageError(err.message);
    } finally {
      setImageLoading(false);
    }
  };

  // VERIFY EXTRACTED CLAIM

  const verifyExtractedClaim = (text) => {
    setClaim(text);
    setImageResult(null);
    setReport(null);
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
    verifyClaim(text);
  };

  // CLEAR IMAGE

  const clearImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setImageResult(null);
    setImageError("");

    const input = document.getElementById("image-upload");
    if (input) input.value = "";
  };

  const currentVerdict = report
    ? verdictInfo[report.verdict] || verdictInfo.INSUFFICIENT_EVIDENCE
    : null;

  const VerdictIcon = currentVerdict?.icon;

  return (
    <div className="app">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="brand">
          <div className="brand-icon">
            <ShieldCheck size={25} />
          </div>

          <div>
            <h2>ProofShield</h2>
            <span>AI INTELLIGENCE</span>
          </div>
        </div>

        <div className="nav-section">
          <p className="nav-heading">WORKSPACE</p>

          <div className="nav-item active">
            <Search size={18} />
            <span>Verify Claims</span>
          </div>

          <div className="nav-item">
            <History size={18} />
            <span>Recent Activity</span>
          </div>

          <div className="nav-item">
            <FileText size={18} />
            <span>Reports</span>
          </div>
        </div>

        <div className="sidebar-bottom">

          <div className="security-card">
            <Shield size={20} />
            <h4>Evidence First</h4>
            <p>
              Every conclusion should be backed by verifiable sources.
            </p>
          </div>

          <div className="nav-item">
            <Settings size={18} />
            <span>Settings</span>
          </div>

          <div className="user-profile">
            <div className="avatar">PS</div>
            <div>
              <strong>ProofShield AI</strong>
              <span>Research Assistant</span>
            </div>
          </div>

        </div>
      </aside>

      {/* MAIN */}

      <main className="main">

        <header className="topbar">

          <div>
            <span className="breadcrumb">Workspace / </span>
            <strong>Claim Verification</strong>
          </div>

          <div className="top-right">
            <span className="live-indicator">
              <span className="live-dot"></span>
              AI ENGINE ACTIVE
            </span>
            <div className="top-avatar">AI</div>
          </div>

        </header>

        <section className="content">

          {/* HERO */}

          <div className="hero">

            <div className="hero-label">
              <Sparkles size={15} />
              AI-POWERED EVIDENCE INTELLIGENCE
            </div>

            <h1>
              Don't just trust AI.
              <br />
              <span>Verify it.</span>
            </h1>

            <p>
              Investigate claims, discover evidence and uncover
              the context behind the information you encounter.
            </p>

          </div>

          {/* TEXT INPUT */}

          <section className="input-card">

            <div className="card-heading">

              <div className="heading-icon">
                <Search size={20} />
              </div>

              <div>
                <h3>What would you like to verify?</h3>
                <p>Paste a statement, headline or suspicious claim.</p>
              </div>

            </div>

            <textarea
              value={claim}
              onChange={(e) => setClaim(e.target.value)}
              placeholder="Example: The Earth revolves around the Sun..."
              maxLength={3000}
            />

            <div className="input-footer">

              <span>{claim.length}/3000 characters</span>

              <div className="input-actions">

                <button
                  className="clear-button"
                  onClick={() => {
                    setClaim("");
                    setReport(null);
                    setError("");
                  }}
                  disabled={loading}
                >
                  Clear
                </button>

                <button
                  className="verify-button"
                  onClick={() => verifyClaim()}
                  disabled={loading || !claim.trim()}
                >
                  {loading ? (
                    <>
                      <Loader2 className="spin" size={17} />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <ShieldCheck size={18} />
                      Verify Claim
                      <ArrowRight size={17} />
                    </>
                  )}
                </button>

              </div>

            </div>

          </section>

          {/* SCREENSHOT INTELLIGENCE */}

          <section className="upload-card">

            <div className="card-heading">

              <div className="heading-icon">
                <ImagePlus size={21} />
              </div>

              <div>
                <h3>Screenshot Intelligence</h3>
                <p>
                  Upload suspicious messages, news screenshots or forwards.
                </p>
              </div>

            </div>

            <label htmlFor="image-upload" className="upload-area">

              <input
                id="image-upload"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleImageChange}
              />

              <div className="upload-symbol">
                <ImagePlus size={30} />
              </div>

              <strong>
                {imageFile
                  ? imageFile.name
                  : "Click to upload an image"}
              </strong>

              <span>PNG, JPG or WEBP · Maximum 5 MB</span>

            </label>

            {imagePreview && (

              <div className="preview-container">

                <img
                  src={imagePreview}
                  alt="Selected screenshot preview"
                />

                <button
                  className="remove-image"
                  onClick={clearImage}
                  type="button"
                >
                  <Trash2 size={15} />
                  Remove image
                </button>

              </div>

            )}

            {imageError && (
              <div className="error-box">
                <AlertTriangle size={18} />
                {imageError}
              </div>
            )}

            <button
              className="verify-button upload-button"
              onClick={analyzeImage}
              disabled={!imageFile || imageLoading}
            >

              {imageLoading ? (
                <>
                  <Loader2 className="spin" size={17} />
                  Analyzing Image...
                </>
              ) : (
                <>
                  <Sparkles size={18} />
                  Analyze Screenshot
                  <ArrowRight size={17} />
                </>
              )}

            </button>

            {/* IMAGE RESULTS */}

            {imageResult && (

              <div className="image-results">

                <div className="image-result-heading">
                  <CheckCircle2 size={20} />
                  <h3>Screenshot Analysis Complete</h3>
                </div>

                <h4>Extracted Text</h4>

                <div className="extracted-text">
                  {imageResult.extracted_text || "No readable text found."}
                </div>

                <h4>Detected Claims</h4>

                {imageResult.claims?.length > 0 ? (

                  imageResult.claims.map((item, index) => (

                    <div className="detected-claim" key={index}>

                      <span className="section-label">
                        CLAIM {index + 1} · {item.category}
                      </span>

                      <p>{item.claim}</p>

                      <small>{item.reason}</small>

                      <button
                        className="verify-button"
                        onClick={() => verifyExtractedClaim(item.claim)}
                      >
                        <ShieldCheck size={16} />
                        Verify This Claim
                      </button>

                    </div>

                  ))

                ) : (
                  <p className="empty-text">
                    No independently verifiable claims were detected.
                  </p>
                )}

                <h4>Potential Warning Signs</h4>

                {imageResult.suspicious_indicators?.length > 0 ? (

                  imageResult.suspicious_indicators.map((item, index) => (
                    <p className="indicator" key={index}>
                      • {item}
                    </p>
                  ))

                ) : (
                  <p className="empty-text">
                    No warning signs identified.
                  </p>
                )}

                <h4>Preliminary Assessment</h4>

                <p className="assessment-text">
                  {imageResult.image_assessment}
                </p>

                <p className="disclaimer">
                  Preliminary AI analysis only. Extracted claims
                  must be independently verified using reliable sources.
                </p>

              </div>

            )}

          </section>

          {/* GENERAL ERROR */}

          {error && (
            <div className="error-box">
              <AlertTriangle size={18} />
              {error}
            </div>
          )}

          {/* LOADING */}

          {loading && (
            <div className="loading-card">
              <Loader2 className="spin loading-icon" size={35} />
              <h3>Investigating your claim...</h3>
              <p>
                Searching sources and evaluating available evidence.
                This may take a few moments.
              </p>
            </div>
          )}

          {/* VERIFICATION RESULTS */}

          {report && currentVerdict && (

            <section className="results">

              <div className="results-heading">

                <div>
                  <span className="section-label">ANALYSIS REPORT</span>
                  <h2>Verification Results</h2>
                </div>

                <button
                  className="reset-button"
                  onClick={() => {
                    setReport(null);
                    setClaim("");
                    setError("");
                  }}
                >
                  <RotateCcw size={16} />
                  New Analysis
                </button>

              </div>

              <div className="verdict-card">

                <div className={`verdict-icon ${currentVerdict.className}`}>
                  <VerdictIcon size={30} />
                </div>

                <div className="verdict-content">
                  <span>AI VERDICT</span>
                  <h2>{currentVerdict.label}</h2>
                  <p>{currentVerdict.description}</p>
                </div>

                <div className="source-count">
                  <Globe size={18} />
                  <strong>{report.total_sources ?? 0}</strong>
                  <span>Sources found</span>
                </div>

              </div>

              <div className="claim-result">
                <span className="section-label">ORIGINAL CLAIM</span>
                <p>{report.claim}</p>
              </div>

              <div className="explanation-card">
                <h3>
                  <Sparkles size={18} />
                  AI Explanation
                </h3>
                <p>{report.explanation}</p>
              </div>

              <div className="evidence-grid">

                <div className="evidence-card">
                  <h3>
                    <CheckCircle2 size={19} />
                    Supporting Evidence
                  </h3>

                  {report.supporting_evidence?.length ? (
                    report.supporting_evidence.map((item, index) => (
                      <div className="evidence-item" key={index}>
                        {item}
                      </div>
                    ))
                  ) : (
                    <p className="empty-text">
                      No supporting evidence identified.
                    </p>
                  )}

                </div>

                <div className="evidence-card">
                  <h3>
                    <XCircle size={19} />
                    Contradicting Evidence
                  </h3>

                  {report.contradicting_evidence?.length ? (
                    report.contradicting_evidence.map((item, index) => (
                      <div className="evidence-item" key={index}>
                        {item}
                      </div>
                    ))
                  ) : (
                    <p className="empty-text">
                      No contradicting evidence identified.
                    </p>
                  )}

                </div>

              </div>

              <div className="sources-card">
                <h3>
                  <Globe size={19} />
                  Retrieved Sources
                </h3>

                {report.sources?.length ? (
                  report.sources.map((source, index) => (
                    <a
                      className="source-item"
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      key={index}
                    >
                      <div className="source-number">{index + 1}</div>

                      <div className="source-info">
                        <strong>{source.title || "Untitled source"}</strong>
                        <span>{source.url}</span>
                      </div>

                      <ExternalLink size={17} />
                    </a>
                  ))
                ) : (
                  <p className="empty-text">
                    No cited sources were returned.
                  </p>
                )}

              </div>

              {report.limitations?.length > 0 && (
                <div className="limitations-card">
                  <h3>
                    <AlertTriangle size={18} />
                    Research Limitations
                  </h3>

                  {report.limitations.map((item, index) => (
                    <p key={index}>• {item}</p>
                  ))}
                </div>
              )}

              <p className="disclaimer">
                AI-generated analysis is not a guarantee of factual
                accuracy. Always review original sources and context.
              </p>

            </section>

          )}

          {/* RECENT ACTIVITY */}

          {!report && !loading && (

            <section className="history-section">

              <div className="history-heading">
                <div>
                  <h3>Recent Activity</h3>
                  <p>Your latest verification sessions.</p>
                </div>
              </div>

              {history.length === 0 ? (

                <div className="empty-history">
                  <div className="empty-icon">
                    <FileText size={24} />
                  </div>

                  <h4>No verification history yet</h4>
                  <p>Your analyzed claims will appear here.</p>
                </div>

              ) : (

                history.map((item, index) => (
                  <div className="history-item" key={index}>

                    <div className="history-icon">
                      <FileText size={18} />
                    </div>

                    <div>
                      <strong>{item.claim}</strong>
                      <span>{item.verdict} · {item.time}</span>
                    </div>

                  </div>
                ))

              )}

            </section>

          )}

          <footer>
            <ShieldCheck size={17} />
            <span>ProofShield AI · Evidence over assumptions.</span>
          </footer>

        </section>

      </main>
    </div>
  );
}

export default App;


