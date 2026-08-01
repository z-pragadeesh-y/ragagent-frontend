import React, { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send, Plus, FileText, X, ChevronRight, Search,
  GitBranch, Database, ScanSearch, Sparkles, ShieldCheck,
  ShieldAlert, CheckCircle2, Paperclip, MessageSquare, Layers, Zap,
} from "lucide-react";

const API_BASE = "https://ragagent-backend-643122500993.us-central1.run.app";

const COLORS = {
  bg: "#08080f",
  sidebarBg: "#0b0b14",
  surface: "#14141f",
  surface2: "rgba(255,255,255,0.035)",
  glass: "rgba(255,255,255,0.045)",
  border: "#26263a",
  borderStrong: "#3a3a56",
  textPrimary: "#eceafc",
  textSecondary: "#9391ab",
  textMuted: "#5c5a72",
  purple: "#a855f7",
  purpleBright: "#c084fc",
  purpleDim: "rgba(168,85,247,0.14)",
  purpleBorder: "rgba(168,85,247,0.4)",
  cyan: "#22d3ee",
  cyanBright: "#67e8f9",
  cyanDim: "rgba(34,211,238,0.14)",
  emerald: "#34d399",
  rose: "#fb7185",
  amber: "#fbbf24",
};

// Priority 2: maps the REAL node keys the backend streams over SSE
// (main.py's NODE_STAGE_META) to an icon. This replaces the old fixed
// 6-stage STAGES array + setTimeout-driven fake progress - the Inspector
// now renders exactly the nodes that actually ran, in the order they
// actually ran, for THIS question (direct_answer questions skip retrieval
// entirely; out_of_scope stops early; a failed grading pass shows
// reformulate_query -> retrieve appearing a second time).
const NODE_META = {
  rewrite: { icon: Sparkles },
  injection_guard: { icon: ShieldAlert },
  router: { icon: GitBranch },
  direct_answer: { icon: MessageSquare },
  retrieve: { icon: Search },
  decompose_retrieve: { icon: Search },
  check_relevance: { icon: ScanSearch },
  grade_documents: { icon: ScanSearch },
  reformulate_query: { icon: Zap },
  generate: { icon: Database },
  citation: { icon: FileText },
  scope_guard: { icon: ShieldCheck },
  out_of_scope: { icon: Search }, // Priority 4: real Tavily web search, not a fixed refusal anymore
  update_history: { icon: Layers },
};

const UPLOAD_STAGES = ["Uploading", "Processing", "Chunking", "Embedding", "Indexed"];

/* ---------------- Ambient animated background ---------------- */
function AmbientBackground() {
  const particles = React.useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: 1 + Math.random() * 2.5,
        duration: 14 + Math.random() * 16,
        delay: Math.random() * 8,
        color: i % 2 === 0 ? COLORS.purple : COLORS.cyan,
      })),
    []
  );

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 0 }}>
      {/* moving gradient mesh */}
      <motion.div
        animate={{
          background: [
            "radial-gradient(circle at 20% 30%, rgba(168,85,247,0.10), transparent 45%), radial-gradient(circle at 80% 70%, rgba(34,211,238,0.09), transparent 45%)",
            "radial-gradient(circle at 70% 20%, rgba(168,85,247,0.10), transparent 45%), radial-gradient(circle at 30% 80%, rgba(34,211,238,0.09), transparent 45%)",
            "radial-gradient(circle at 20% 30%, rgba(168,85,247,0.10), transparent 45%), radial-gradient(circle at 80% 70%, rgba(34,211,238,0.09), transparent 45%)",
          ],
        }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        style={{ position: "absolute", inset: 0 }}
      />
      {/* subtle grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.05,
          backgroundImage:
            "linear-gradient(rgba(168,85,247,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(168,85,247,0.6) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage: "radial-gradient(ellipse at center, black 0%, transparent 75%)",
        }}
      />
      {/* floating particles */}
      {particles.map((p) => (
        <motion.div
          key={p.id}
          style={{
            position: "absolute",
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            borderRadius: "50%",
            background: p.color,
            boxShadow: `0 0 ${p.size * 4}px ${p.color}`,
          }}
          animate={{ y: [0, -30, 0], opacity: [0.15, 0.6, 0.15] }}
          transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}

/* ---------------- AI Core Orb ---------------- */
function AICoreOrb({ active }) {
  return (
    <div style={{ position: "relative", height: 28, width: 28, flexShrink: 0 }}>
      <motion.div
        animate={active ? { rotate: 360 } : { rotate: 0 }}
        transition={{ duration: 3, repeat: active ? Infinity : 0, ease: "linear" }}
        style={{
          position: "absolute",
          inset: -4,
          borderRadius: "50%",
          background: `conic-gradient(from 0deg, ${COLORS.purple}, ${COLORS.cyan}, ${COLORS.purple})`,
          opacity: active ? 0.7 : 0.35,
          filter: "blur(3px)",
        }}
      />
      <motion.div
        animate={
          active
            ? { scale: [1, 1.15, 1], opacity: [0.9, 1, 0.9] }
            : { scale: [1, 1.06, 1], opacity: [0.75, 0.95, 0.75] }
        }
        transition={{ duration: active ? 0.9 : 3.2, repeat: Infinity, ease: "easeInOut" }}
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          background: `linear-gradient(135deg, ${COLORS.purple}, ${COLORS.cyan})`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: active
            ? `0 0 18px ${COLORS.purple}, 0 0 30px rgba(34,211,238,0.4)`
            : `0 0 10px rgba(168,85,247,0.4)`,
        }}
      >
        <Sparkles size={14} color="#08080f" />
      </motion.div>
      {active && (
        <motion.div
          animate={{ scale: [1, 2.2], opacity: [0.5, 0] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            border: `1px solid ${COLORS.cyan}`,
          }}
        />
      )}
    </div>
  );
}

/* ---------------- Thinking indicator ---------------- */
function ThinkingWave() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 4, height: 18 }}>
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.div
          key={i}
          animate={{ height: [4, 16, 4], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1, repeat: Infinity, delay: i * 0.12, ease: "easeInOut" }}
          style={{
            width: 3,
            borderRadius: 2,
            background: `linear-gradient(180deg, ${COLORS.cyan}, ${COLORS.purple})`,
          }}
        />
      ))}
    </div>
  );
}

/* ---------------- Pipeline Inspector (Priority 2: driven by real SSE node events) ---------------- */
// `nodes` is the live, variable-length list built from actual "node" SSE
// events for the CURRENT question: [{ key, label, data }, ...] in the exact
// order the backend's graph.stream() produced them. `active` means the
// stream hasn't sent "final"/"cache_hit" yet, so the last node is still
// "current" (pulsing) rather than done. There is no fixed stage count
// anymore - a direct_answer turn renders a short list, a reformulate_query
// retry renders retrieve appearing twice, matching what actually happened.
function PipelineInspector({ active, nodes, cacheHit, summary }) {
  if (cacheHit) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 0" }}>
        <Zap size={13} color={COLORS.emerald} />
        <span style={{ fontSize: 12.5, color: COLORS.emerald }}>Answered from semantic cache - no pipeline nodes ran</span>
      </div>
    );
  }
  if (!nodes || nodes.length === 0) {
    return (
      <div style={{ fontSize: 12.5, color: COLORS.textMuted, padding: "4px 0" }}>
        Waiting for the first pipeline event…
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 2, marginBottom: 6 }}>
        {nodes.map((node, i) => {
          const isCurrent = active && i === nodes.length - 1;
          const isPast = !isCurrent;
          return (
            <React.Fragment key={`${node.key}-${i}`}>
              <motion.div
                animate={isCurrent ? { scale: [1, 1.25, 1] } : {}}
                transition={{ duration: 0.9, repeat: isCurrent ? Infinity : 0 }}
                style={{
                  height: 7,
                  width: 7,
                  borderRadius: "50%",
                  background: isPast ? COLORS.cyan : COLORS.purple,
                  boxShadow: isPast ? `0 0 8px ${COLORS.cyan}` : `0 0 10px ${COLORS.purple}`,
                  transition: "background 0.3s, box-shadow 0.3s",
                }}
              />
              {i < nodes.length - 1 && (
                <div style={{ flex: 1, height: 1.5, position: "relative", background: COLORS.border, overflow: "hidden" }}>
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    style={{
                      position: "absolute",
                      inset: 0,
                      transformOrigin: "left",
                      background: `linear-gradient(90deg, ${COLORS.cyan}, ${COLORS.purple})`,
                    }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
        {nodes.map((node, i) => {
          const meta = NODE_META[node.key] || {};
          const Icon = meta.icon || Layers;
          const isCurrent = active && i === nodes.length - 1;
          const isPast = !isCurrent;
          return (
            <div key={`${node.key}-${i}`} style={{ display: "flex", alignItems: "center", gap: 10, padding: "4px 0" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  height: 18,
                  width: 18,
                  flexShrink: 0,
                  color: isPast ? COLORS.cyan : COLORS.purpleBright,
                }}
              >
                {isPast ? <CheckCircle2 size={13} /> : <Icon size={12} />}
              </div>
              <span
                style={{
                  fontSize: 12.5,
                  color: isPast ? COLORS.cyanBright : COLORS.purpleBright,
                  transition: "color 0.3s",
                }}
              >
                {node.label}
                {isCurrent && (
                  <motion.span animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.1, repeat: Infinity }} style={{ marginLeft: 4 }}>
                    …
                  </motion.span>
                )}
                {node.key === "retrieve" || node.key === "decompose_retrieve" ? (
                  <span style={{ color: COLORS.textMuted, marginLeft: 6 }}>
                    {typeof node.data?.doc_count === "number" ? `(${node.data.doc_count} chunks)` : ""}
                  </span>
                ) : null}
                {node.key === "grade_documents" && typeof node.data?.grading_passed === "boolean" ? (
                  <span style={{ color: node.data.grading_passed ? COLORS.emerald : COLORS.rose, marginLeft: 6 }}>
                    {node.data.grading_passed ? "passed" : "failed"}
                  </span>
                ) : null}
                {node.key === "router" && node.data?.route_category ? (
                  <span style={{ color: COLORS.textMuted, marginLeft: 6 }}>({node.data.route_category})</span>
                ) : null}
                {node.key === "out_of_scope" ? (
                  <span style={{ color: node.data?.used_web_search ? COLORS.cyanBright : COLORS.rose, marginLeft: 6 }}>
                    {node.data?.used_web_search ? `(${node.data.doc_count} web results)` : "(no results found)"}
                  </span>
                ) : null}
              </span>
            </div>
          );
        })}
      </div>

      {summary && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginTop: 12, paddingTop: 12, borderTop: `1px solid ${COLORS.border}`, display: "flex", flexDirection: "column", gap: 8 }}
        >
          <Row label="Route">
            <Pill color={COLORS.cyanBright} bg={COLORS.cyanDim}>{summary.route_category || "n/a"}</Pill>
          </Row>
          <Row label="Injection guard">
            <StatusBadge ok={!summary.is_injection} okText="clear" badText="blocked" />
          </Row>
          <Row label="Scope guard">
            <StatusBadge ok={!summary.scope_flagged} okText="clear" badText="flagged" />
          </Row>
          {summary.from_cache && (
            <Row label="Source">
              <Pill color={COLORS.amber} bg="rgba(251,191,36,0.12)">cache hit</Pill>
            </Row>
          )}
        </motion.div>
      )}
    </div>
  );
}

function Row({ label, children }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 12 }}>
      <span style={{ color: COLORS.textMuted }}>{label}</span>
      {children}
    </div>
  );
}

function Pill({ children, color, bg }) {
  return (
    <span style={{ fontFamily: "monospace", fontSize: 11, color, background: bg, borderRadius: 999, padding: "2px 8px" }}>
      {children}
    </span>
  );
}

function StatusBadge({ ok, okText, badText }) {
  const color = ok ? COLORS.emerald : COLORS.rose;
  return (
    <span style={{ display: "flex", alignItems: "center", gap: 4, fontFamily: "monospace", fontSize: 11, color }}>
      {ok ? <ShieldCheck size={12} /> : <ShieldAlert size={12} />}
      {ok ? okText : badText}
    </span>
  );
}

/* ---------------- Citations ---------------- */
function Citations({ citations }) {
  const [open, setOpen] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  if (!citations || citations.length === 0) return null;
  return (
    <div style={{ marginTop: 12 }}>
      <motion.button
        whileHover={{ x: 2 }}
        onClick={() => setOpen((o) => !o)}
        style={{
          display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 500,
          color: COLORS.purpleBright, background: "none", border: "none", cursor: "pointer", padding: 0,
        }}
      >
        <ChevronRight size={14} style={{ transform: open ? "rotate(90deg)" : "none", transition: "transform 0.25s" }} />
        {citations.length} source{citations.length > 1 ? "s" : ""}
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            style={{ overflow: "hidden" }}
          >
            <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 6 }}>
              {citations.map((c, idx) => (
                <motion.div
                  key={c.index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05, duration: 0.3 }}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  style={{
                    borderRadius: 10,
                    border: `1px solid ${hoveredIdx === idx ? COLORS.purpleBorder : COLORS.border}`,
                    background: hoveredIdx === idx ? "rgba(168,85,247,0.06)" : "rgba(255,255,255,0.02)",
                    padding: "9px 12px",
                    fontSize: 12,
                    boxShadow: hoveredIdx === idx ? `0 0 14px rgba(168,85,247,0.15)` : "none",
                    transition: "border 0.25s, background 0.25s, box-shadow 0.25s",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ background: COLORS.purpleDim, color: COLORS.purpleBright, fontFamily: "monospace", fontSize: 10, borderRadius: 4, padding: "1px 6px" }}>
                      {c.index}
                    </span>
                    <span style={{ color: COLORS.textSecondary, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {c.document_title || c.source}
                    </span>
                    {c.domain_tag && (
                      <span
                        style={{
                          marginLeft: "auto", borderRadius: 999, padding: "1px 8px", fontSize: 10, fontFamily: "monospace",
                          background: c.domain_tag === "uploaded" ? COLORS.cyanDim : "rgba(255,255,255,0.05)",
                          color: c.domain_tag === "uploaded" ? COLORS.cyanBright : COLORS.textMuted,
                        }}
                      >
                        {c.domain_tag}
                      </span>
                    )}
                  </div>
                  <AnimatePresence>
                    {hoveredIdx === idx && c.section_title && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        style={{ marginTop: 4, paddingLeft: 24, color: COLORS.textMuted, overflow: "hidden" }}
                      >
                        {c.section_title}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------------- Upload progress ---------------- */
function UploadProgress({ stage }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11 }}>
      {UPLOAD_STAGES.map((s, i) => (
        <React.Fragment key={s}>
          <span style={{ color: i <= stage ? COLORS.cyanBright : COLORS.textMuted, fontFamily: "monospace" }}>
            {s}
          </span>
          {i < UPLOAD_STAGES.length - 1 && (
            <motion.div
              animate={i < stage ? { opacity: [0.3, 1, 0.3] } : {}}
              transition={{ duration: 1, repeat: Infinity }}
              style={{ width: 10, height: 1, background: i < stage ? COLORS.cyan : COLORS.border }}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

/* ---------------- Main App ---------------- */
export default function RAGAgentUI() {
  const [threadId, setThreadId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadStage, setUploadStage] = useState(0);
  const [history, setHistory] = useState([]);
  const [sendPulse, setSendPulse] = useState(false);
  // Priority 2: real per-node pipeline state, filled in as SSE "node"
  // events arrive from /chat/stream - replaces the old fake stageIndex timer.
  const [executedNodes, setExecutedNodes] = useState([]);
  const [cacheHit, setCacheHit] = useState(false);
  const fileInputRef = useRef(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  const startNewChat = () => {
    if (messages.length > 0) {
      setHistory((h) => [
        { id: threadId || Date.now(), preview: messages[0]?.content?.slice(0, 48) || "New conversation" },
        ...h,
      ]);
    }
    setThreadId(null);
    setMessages([]);
    setLastResult(null);
    setUploadedFile(null);
  };

  const handleUpload = async (file) => {
    if (!file) return;
    setUploading(true);
    setUploadStage(0);
    const stageTimer = setInterval(() => {
      setUploadStage((s) => (s < 3 ? s + 1 : s));
    }, 450);
    try {
      const form = new FormData();
      form.append("file", file);
      if (threadId) form.append("thread_id", threadId);
      const res = await fetch(`${API_BASE}/upload`, { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Upload failed");

      // Backend now returns immediately with status "processing" instead of
      // waiting for ingestion to finish inline (this removed the old 504
      // timeout on large PDFs). Poll /upload/status until it's actually ready.
      setThreadId(data.thread_id);

      const POLL_INTERVAL_MS = 2500;
      const MAX_POLL_MS = 5 * 60 * 1000; // 5 min ceiling so a stuck poll doesn't run forever
      const startTime = Date.now();

      // eslint-disable-next-line no-constant-condition
      while (true) {
        if (Date.now() - startTime > MAX_POLL_MS) {
          throw new Error("Ingestion is taking longer than expected. Please try again shortly.");
        }
        await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
        const statusRes = await fetch(`${API_BASE}/upload/status/${data.thread_id}`);
        const statusData = await statusRes.json();
        if (!statusRes.ok) throw new Error(statusData.detail || "Could not check upload status");

        if (statusData.status === "ready") {
          setUploadStage(4);
          setUploadedFile({ name: statusData.filename, chunks: statusData.chunks_stored });
          setMessages((m) => [
            ...m,
            { role: "system", content: `Attached "${statusData.filename}" — ${statusData.chunks_stored} chunk${statusData.chunks_stored > 1 ? "s" : ""} indexed for this conversation.` },
          ]);
          break;
        }
        if (statusData.status === "error") {
          throw new Error(statusData.error || "Ingestion failed");
        }
        // status === "processing" - keep polling, advance the visual stage a bit
        setUploadStage((s) => (s < 3 ? s + 1 : s));
      }
    } catch (err) {
      setMessages((m) => [...m, { role: "system", content: `Upload failed: ${err.message}` }]);
    } finally {
      clearInterval(stageTimer);
      setTimeout(() => setUploading(false), 500);
    }
  };

  const sendMessage = useCallback(async () => {
    const question = input.trim();
    if (!question || loading) return;
    setSendPulse(true);
    setTimeout(() => setSendPulse(false), 400);
    setInput("");
    setMessages((m) => [...m, { role: "user", content: question }]);
    setLoading(true);
    setLastResult(null);
    setExecutedNodes([]);
    setCacheHit(false);

    // Priority 2: /chat/stream sends real Server-Sent Events as the graph
    // actually executes ({"type":"node",...} per node, then one
    // {"type":"final"|"cache_hit"|"error",...}). fetch()'s streaming body
    // reader is used instead of EventSource because EventSource can't send
    // a POST body (needed for question + thread_id).
    try {
      const res = await fetch(`${API_BASE}/chat/stream`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, thread_id: threadId }),
      });
      if (!res.ok || !res.body) {
        throw new Error("The backend returned an unexpected response.");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let finalData = null;

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        // SSE frames are separated by a blank line; each frame's payload
        // line is "data: {...}". Keep any trailing partial frame in buffer.
        const frames = buffer.split("\n\n");
        buffer = frames.pop();

        for (const frame of frames) {
          const line = frame.trim();
          if (!line.startsWith("data:")) continue;
          const raw = line.slice(5).trim();
          if (raw === "[DONE]") continue;

          const event = JSON.parse(raw);
          if (event.type === "node") {
            setExecutedNodes((prev) => [...prev, { key: event.node, label: event.label, data: event.data }]);
          } else if (event.type === "cache_hit") {
            setCacheHit(true);
            finalData = event;
          } else if (event.type === "final") {
            finalData = event;
          } else if (event.type === "error") {
            throw new Error(event.error || "Pipeline error");
          }
        }
      }

      if (!finalData || typeof finalData.answer !== "string") {
        throw new Error("Stream ended without a final answer.");
      }
      setThreadId(finalData.thread_id);
      setLastResult(finalData);
      setMessages((m) => [...m, { role: "assistant", content: finalData.answer, citations: finalData.citations }]);
    } catch (err) {
      setMessages((m) => [...m, { role: "system", content: "Couldn't reach the backend. Check your connection and try again." }]);
    } finally {
      setLoading(false);
    }
  }, [input, loading, threadId]);

  const examplePrompts = [
    "What are the main risks of climate change?",
    "What does the IMF forecast for global growth?",
    "What is Retrieval-Augmented Generation?",
    "What does WHO say about life expectancy?",
  ];

  return (
    <div style={{ position: "relative", display: "flex", height: "100vh", width: "100%", overflow: "hidden", background: COLORS.bg, color: COLORS.textPrimary, fontFamily: "'Inter', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600&family=Inter:wght@400;500&family=JetBrains+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        textarea:focus { outline: none; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-thumb { background: ${COLORS.border}; border-radius: 3px; }
        .glow-btn { transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease; }
        .glow-btn:hover { transform: scale(1.03); box-shadow: 0 0 16px rgba(168,85,247,0.35); }
        .sidebar-item { position: relative; transition: background 0.2s ease, color 0.2s ease, padding-left 0.2s ease; }
        .sidebar-item:hover { background: rgba(255,255,255,0.04); padding-left: 12px; color: ${COLORS.textPrimary}; }
      `}</style>

      <AmbientBackground />

      {/* Sidebar */}
      <motion.aside
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.4 }}
        style={{
          position: "relative", zIndex: 1, width: 256, flexShrink: 0, display: "flex", flexDirection: "column",
          borderRight: `1px solid ${COLORS.border}`,
          background: `linear-gradient(180deg, ${COLORS.sidebarBg}, rgba(11,11,20,0.9))`,
          backdropFilter: "blur(12px)",
          padding: "16px 12px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 8px", marginBottom: 24 }}>
          <AICoreOrb active={loading} />
          <span style={{ fontFamily: "'Chakra Petch', sans-serif", fontSize: 15, fontWeight: 600, letterSpacing: 0.3 }}>
            RAGAgent
          </span>
        </div>

        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={startNewChat}
          className="glow-btn"
          style={{
            display: "flex", alignItems: "center", justifyContent: "center", gap: 8, borderRadius: 10,
            border: `1px solid ${COLORS.purpleBorder}`, background: COLORS.purpleDim, padding: "8px 0",
            fontSize: 13, fontWeight: 500, color: COLORS.purpleBright, marginBottom: 20, cursor: "pointer",
          }}
        >
          <Plus size={16} /> New conversation
        </motion.button>

        <div style={{ padding: "0 8px", fontSize: 11, fontWeight: 500, letterSpacing: 1, textTransform: "uppercase", color: COLORS.textMuted, marginBottom: 8 }}>
          Recent
        </div>
        <div style={{ flex: 1, overflowY: "auto" }}>
          {history.length === 0 && (
            <div style={{ padding: "24px 8px", textAlign: "center", fontSize: 12, color: COLORS.textMuted }}>
              Your conversations will appear here.
            </div>
          )}
          {history.map((h) => (
            <div key={h.id} className="sidebar-item" style={{ display: "flex", alignItems: "center", gap: 8, borderRadius: 8, padding: "8px", fontSize: 13, color: COLORS.textSecondary }}>
              <MessageSquare size={14} color={COLORS.textMuted} style={{ flexShrink: 0 }} />
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{h.preview}</span>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 16, borderTop: `1px solid ${COLORS.border}`, paddingTop: 12, padding: "12px 8px 0", fontSize: 11, color: COLORS.textMuted }}>
          AI policy · climate · economics · public health · AI research
        </div>
      </motion.aside>

      {/* Main chat */}
      <div style={{ position: "relative", zIndex: 1, display: "flex", flex: 1, flexDirection: "column" }}>
        <div ref={scrollRef} style={{ flex: 1, overflowY: "auto", padding: "32px 24px" }}>
          <div style={{ margin: "0 auto", maxWidth: 640, display: "flex", flexDirection: "column", gap: 20 }}>
            {messages.length === 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ marginTop: 64, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}
              >
                <motion.div
                  animate={{ boxShadow: ["0 0 20px rgba(168,85,247,0.15)", "0 0 34px rgba(34,211,238,0.22)", "0 0 20px rgba(168,85,247,0.15)"] }}
                  transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
                  style={{
                    marginBottom: 16, display: "flex", alignItems: "center", justifyContent: "center", height: 56, width: 56,
                    borderRadius: 16, background: "linear-gradient(135deg, rgba(168,85,247,0.2), rgba(34,211,238,0.2))",
                    border: `1px solid ${COLORS.purpleBorder}`,
                  }}
                >
                  <Sparkles size={24} color={COLORS.purpleBright} />
                </motion.div>
                <h1 style={{ fontFamily: "'Chakra Petch', sans-serif", fontSize: 20, fontWeight: 600, margin: 0 }}>
                  Ask about AI policy, climate, economics, public health, or AI research
                </h1>
                <p style={{ marginTop: 8, maxWidth: 420, fontSize: 13, color: COLORS.textSecondary }}>
                  Grounded in cited sources — or attach your own document to ask about anything else.
                </p>
                <div style={{ marginTop: 24, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, width: "100%", maxWidth: 480 }}>
                  {examplePrompts.map((ex) => (
                    <motion.button
                      key={ex}
                      whileHover={{ scale: 1.02, borderColor: COLORS.purpleBorder, boxShadow: "0 0 14px rgba(168,85,247,0.18)" }}
                      onClick={() => setInput(ex)}
                      style={{
                        borderRadius: 10, border: `1px solid ${COLORS.border}`, background: "rgba(255,255,255,0.02)",
                        padding: "10px 12px", textAlign: "left", fontSize: 12, color: COLORS.textSecondary, cursor: "pointer",
                        transition: "border-color 0.2s, box-shadow 0.2s",
                      }}
                    >
                      {ex}
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {messages.map((msg, i) => {
              const isUser = msg.role === "user";
              const isSystem = msg.role === "system";
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  style={
                    isUser
                      ? { marginLeft: "auto", maxWidth: "80%", borderRadius: "16px 16px 4px 16px", background: `linear-gradient(135deg, ${COLORS.purple}, #7e22ce)`, padding: "10px 16px", fontSize: 14, color: "white", boxShadow: "0 4px 20px rgba(168,85,247,0.25)" }
                      : isSystem
                      ? { margin: "0 auto", maxWidth: "90%", borderRadius: 8, border: `1px solid ${COLORS.border}`, background: "rgba(255,255,255,0.02)", padding: "8px 12px", textAlign: "center", fontSize: 12, color: COLORS.textMuted }
                      : {
                          maxWidth: "85%", borderRadius: "16px 16px 16px 4px", border: `1px solid ${COLORS.border}`,
                          background: COLORS.glass, backdropFilter: "blur(10px)", padding: "12px 16px", fontSize: 14,
                          lineHeight: 1.6, color: COLORS.textPrimary, boxShadow: "inset 0 1px 0 rgba(255,255,255,0.04), 0 6px 24px rgba(0,0,0,0.3)",
                        }
                  }
                >
                  {msg.role === "assistant" ? (
                    <>
                      <div style={{ whiteSpace: "pre-wrap" }}>{(msg.content || "").split("\n\nReferences:")[0]}</div>
                      <Citations citations={msg.citations} />
                    </>
                  ) : (
                    <div style={{ whiteSpace: "pre-wrap" }}>{msg.content}</div>
                  )}
                </motion.div>
              );
            })}

            {loading && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  maxWidth: "85%", borderRadius: "16px 16px 16px 4px", border: `1px solid ${COLORS.purpleBorder}`,
                  background: COLORS.glass, backdropFilter: "blur(10px)", padding: "14px 16px",
                  boxShadow: "0 0 24px rgba(168,85,247,0.12)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                  <ThinkingWave />
                  <span style={{ fontSize: 12, color: COLORS.textMuted }}>Thinking…</span>
                </div>
                <PipelineInspector active nodes={executedNodes} cacheHit={cacheHit} summary={null} />
              </motion.div>
            )}

            {!loading && lastResult && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                style={{
                  maxWidth: "85%", borderRadius: 12, border: `1px solid ${COLORS.border}`,
                  background: "rgba(0,0,0,0.25)", backdropFilter: "blur(8px)", padding: "12px 16px",
                }}
              >
                <div style={{ marginBottom: 4, display: "flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 500, letterSpacing: 1, textTransform: "uppercase", color: COLORS.textMuted }}>
                  <Layers size={12} /> Pipeline inspector
                </div>
                <PipelineInspector active={false} nodes={executedNodes} cacheHit={cacheHit} summary={lastResult} />
              </motion.div>
            )}
          </div>
        </div>

        {/* Composer */}
        <div style={{ borderTop: `1px solid ${COLORS.border}`, background: "rgba(11,11,20,0.85)", backdropFilter: "blur(14px)", padding: "16px 24px" }}>
          <div style={{ margin: "0 auto", maxWidth: 640 }}>
            {uploading && (
              <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 8 }}>
                <UploadProgress stage={uploadStage} />
              </motion.div>
            )}
            {uploadedFile && !uploading && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ marginBottom: 8, display: "flex", alignItems: "center", gap: 8, borderRadius: 8, border: "1px solid rgba(34,211,238,0.3)", background: COLORS.cyanDim, padding: "6px 12px", fontSize: 12, color: COLORS.cyanBright }}
              >
                <FileText size={14} />
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{uploadedFile.name}</span>
                <span style={{ opacity: 0.7 }}>· {uploadedFile.chunks} chunks</span>
                <button onClick={() => setUploadedFile(null)} style={{ marginLeft: "auto", background: "none", border: "none", color: COLORS.cyanBright, opacity: 0.7, cursor: "pointer" }}>
                  <X size={14} />
                </button>
              </motion.div>
            )}
            <div
              style={{
                display: "flex", alignItems: "flex-end", gap: 8, borderRadius: 16,
                border: `1px solid ${COLORS.border}`, background: COLORS.glass, backdropFilter: "blur(8px)",
                padding: "8px 12px", transition: "border-color 0.2s, box-shadow 0.2s",
              }}
              onFocus={(e) => { e.currentTarget.style.borderColor = COLORS.purpleBorder; e.currentTarget.style.boxShadow = "0 0 18px rgba(168,85,247,0.15)"; }}
              onBlur={(e) => { e.currentTarget.style.borderColor = COLORS.border; e.currentTarget.style.boxShadow = "none"; }}
            >
              <input ref={fileInputRef} type="file" accept=".pdf,.txt,.md" style={{ display: "none" }} onChange={(e) => handleUpload(e.target.files?.[0])} />
              <motion.button
                whileHover={{ scale: 1.1 }}
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                title="Attach a document"
                style={{
                  display: "flex", alignItems: "center", justifyContent: "center", height: 32, width: 32, flexShrink: 0,
                  borderRadius: 8, background: "none", border: "none", color: COLORS.textMuted, cursor: "pointer", marginBottom: 2,
                }}
              >
                {uploading ? (
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}>
                    <Zap size={16} color={COLORS.cyanBright} />
                  </motion.div>
                ) : (
                  <Paperclip size={16} />
                )}
              </motion.button>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder="Ask a question…"
                rows={1}
                style={{
                  maxHeight: 128, flex: 1, resize: "none", background: "transparent", border: "none",
                  padding: "6px 0", fontSize: 14, color: COLORS.textPrimary, fontFamily: "'Inter', sans-serif",
                }}
              />
              <motion.button
                animate={sendPulse ? { scale: [1, 1.25, 1] } : {}}
                whileHover={input.trim() && !loading ? { scale: 1.08 } : {}}
                onClick={sendMessage}
                disabled={!input.trim() || loading}
                style={{
                  display: "flex", alignItems: "center", justifyContent: "center", height: 32, width: 32, flexShrink: 0,
                  borderRadius: 8, background: !input.trim() || loading ? COLORS.border : `linear-gradient(135deg, ${COLORS.purple}, ${COLORS.cyan})`,
                  border: "none", color: !input.trim() || loading ? COLORS.textMuted : "#08080f",
                  cursor: !input.trim() || loading ? "default" : "pointer", marginBottom: 2,
                  boxShadow: !input.trim() || loading ? "none" : "0 0 14px rgba(168,85,247,0.35)",
                }}
              >
                <Send size={16} />
              </motion.button>
            </div>
            <div style={{ marginTop: 8, textAlign: "center", fontSize: 11, color: COLORS.textMuted }}>
              Answers are grounded in cited sources. Attach a document to ask beyond the built-in knowledge base.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
