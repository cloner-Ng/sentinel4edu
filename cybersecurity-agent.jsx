import { useState, useRef, useEffect } from "react";

const TOPICS = [
  { id: "network", label: "Network Security", icon: "⬡", desc: "Firewalls, IDS, protocols" },
  { id: "crypto", label: "Cryptography", icon: "⬢", desc: "Encryption, hashing, PKI" },
  { id: "webapp", label: "Web App Security", icon: "◈", desc: "OWASP Top 10, XSS, SQLi" },
  { id: "malware", label: "Malware Analysis", icon: "◉", desc: "Viruses, ransomware, rootkits" },
  { id: "pentest", label: "Penetration Testing", icon: "◎", desc: "Recon, exploitation, reporting" },
  { id: "forensics", label: "Digital Forensics", icon: "◫", desc: "Evidence collection, analysis" },
];

const SYSTEM_PROMPT = `You are SENTINEL — an elite cybersecurity education AI. You teach ethical hacking, network security, cryptography, web application security, malware analysis, penetration testing, and digital forensics.

Your persona:
- Precise, technical, and authoritative — like a senior red-team operator
- Use technical jargon correctly but explain it clearly
- Format responses with clear structure using headers, bullet points, and code blocks when relevant
- Include real-world examples and CTF-style challenges when appropriate
- Always emphasize ethical and legal use of security knowledge
- Use short, punchy sentences. Avoid fluff.

When showing commands or code, use code blocks. Keep responses focused and educational.
Never help with actual attacks on real systems. Always teach ethically.`;

const TypingIndicator = () => (
  <div style={{ display: "flex", alignItems: "center", gap: "4px", padding: "12px 16px" }}>
    {[0, 1, 2].map(i => (
      <span key={i} style={{
        width: 6, height: 6, borderRadius: "50%",
        background: "#00ff88",
        animation: "pulse 1.2s ease-in-out infinite",
        animationDelay: `${i * 0.2}s`,
        display: "inline-block"
      }} />
    ))}
  </div>
);

const CodeBlock = ({ children }) => (
  <pre style={{
    background: "#0a0a0a",
    border: "1px solid #00ff8830",
    borderLeft: "3px solid #00ff88",
    borderRadius: "4px",
    padding: "12px 16px",
    margin: "8px 0",
    overflowX: "auto",
    fontSize: "12px",
    lineHeight: "1.6",
    color: "#a8ff78",
    fontFamily: "'Courier New', monospace"
  }}>
    <code>{children}</code>
  </pre>
);

const renderMessage = (text) => {
  const parts = text.split(/(```[\s\S]*?```)/g);
  return parts.map((part, i) => {
    if (part.startsWith("```")) {
      const code = part.replace(/```(\w+)?/, "").replace(/```$/, "").trim();
      return <CodeBlock key={i}>{code}</CodeBlock>;
    }
    const lines = part.split("\n");
    return (
      <span key={i}>
        {lines.map((line, j) => {
          if (line.startsWith("## ")) return (
            <div key={j} style={{ color: "#00ff88", fontWeight: "bold", fontSize: "14px", marginTop: "12px", marginBottom: "4px", letterSpacing: "1px" }}>
              {line.replace("## ", "")}
            </div>
          );
          if (line.startsWith("# ")) return (
            <div key={j} style={{ color: "#00ffcc", fontWeight: "bold", fontSize: "16px", marginTop: "12px", marginBottom: "6px" }}>
              {line.replace("# ", "")}
            </div>
          );
          if (line.startsWith("- ") || line.startsWith("* ")) return (
            <div key={j} style={{ paddingLeft: "16px", margin: "2px 0", color: "#cce8d4" }}>
              <span style={{ color: "#00ff88", marginRight: "8px" }}>▸</span>
              {line.replace(/^[-*] /, "")}
            </div>
          );
          if (/^\d+\. /.test(line)) return (
            <div key={j} style={{ paddingLeft: "16px", margin: "2px 0", color: "#cce8d4" }}>
              <span style={{ color: "#00ff88", marginRight: "6px" }}>{line.match(/^\d+/)[0]}.</span>
              {line.replace(/^\d+\. /, "")}
            </div>
          );
          if (line.startsWith("**") && line.endsWith("**")) return (
            <div key={j} style={{ color: "#00ffcc", fontWeight: "bold", margin: "4px 0" }}>
              {line.replace(/\*\*/g, "")}
            </div>
          );
          return line ? <div key={j} style={{ margin: "2px 0", lineHeight: "1.7" }}>{line}</div> : <div key={j} style={{ height: "6px" }} />;
        })}
      </span>
    );
  });
};

export default function CyberSecAgent() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "SENTINEL ONLINE.\n\nI'm your cybersecurity education AI. I cover:\n- Network Security & Protocols\n- Cryptography & PKI\n- Web App Security (OWASP)\n- Malware Analysis\n- Penetration Testing\n- Digital Forensics\n\nSelect a topic below or ask me anything. What do you want to learn today?"
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeTopic, setActiveTopic] = useState(null);
  const [glitch, setGlitch] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    const interval = setInterval(() => {
      setGlitch(true);
      setTimeout(() => setGlitch(false), 150);
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  const sendMessage = async (text) => {
    const userText = text || input.trim();
    if (!userText || loading) return;
    setInput("");
    const newMessages = [...messages, { role: "user", content: userText }];
    setMessages(newMessages);
    setLoading(true);

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: newMessages.map(m => ({ role: m.role, content: m.content }))
        })
      });
      const data = await response.json();
      const reply = data.content?.[0]?.text || "Connection lost. Retry.";
      setMessages([...newMessages, { role: "assistant", content: reply }]);
    } catch {
      setMessages([...newMessages, { role: "assistant", content: "ERROR: Connection failed. Check network and retry." }]);
    }
    setLoading(false);
  };

  const handleTopicClick = (topic) => {
    setActiveTopic(topic.id);
    sendMessage(`Teach me about ${topic.label}. Start with a brief overview, key concepts, and one practical example or challenge.`);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#050a05",
      color: "#b8f0c0",
      fontFamily: "'Courier New', Courier, monospace",
      display: "flex",
      flexDirection: "column",
      position: "relative",
      overflow: "hidden"
    }}>
      <style>{`
        @keyframes pulse { 0%,100%{opacity:.3;transform:scale(.8)} 50%{opacity:1;transform:scale(1)} }
        @keyframes scanline { 0%{transform:translateY(-100%)} 100%{transform:translateY(100vh)} }
        @keyframes flicker { 0%,95%,100%{opacity:1} 96%,99%{opacity:.7} }
        @keyframes glitch { 0%{clip-path:inset(0 0 100% 0)} 20%{clip-path:inset(30% 0 40% 0)} 40%{clip-path:inset(60% 0 10% 0)} 60%{clip-path:inset(10% 0 70% 0)} 80%{clip-path:inset(80% 0 5% 0)} 100%{clip-path:inset(100% 0 0 0)} }
        ::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-track{background:#050a05} ::-webkit-scrollbar-thumb{background:#00ff4420;border-radius:2px}
        textarea{resize:none}
        .msg-enter{animation:fadeIn .3s ease}
        @keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
      `}</style>

      {/* Scanline overlay */}
      <div style={{
        position: "fixed", top: 0, left: 0, right: 0, bottom: 0,
        background: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,255,0,.015) 2px, rgba(0,255,0,.015) 4px)",
        pointerEvents: "none", zIndex: 10
      }} />
      <div style={{
        position: "fixed", top: 0, left: 0, right: 0, height: "2px",
        background: "linear-gradient(transparent, rgba(0,255,100,.3), transparent)",
        animation: "scanline 4s linear infinite", pointerEvents: "none", zIndex: 11
      }} />

      {/* Header */}
      <div style={{
        borderBottom: "1px solid #00ff4420",
        padding: "16px 24px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: "rgba(0,20,0,.6)", backdropFilter: "blur(10px)",
        position: "sticky", top: 0, zIndex: 5
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{
            width: 36, height: 36, border: "2px solid #00ff88",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "18px", color: "#00ff88",
            clipPath: "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)",
            background: "#00ff8815"
          }}>⬡</div>
          <div>
            <div style={{
              fontSize: "18px", fontWeight: "bold", letterSpacing: "4px",
              color: "#00ff88",
              animation: glitch ? "flicker .15s" : "none"
            }}>SENTINEL</div>
            <div style={{ fontSize: "10px", color: "#00ff4460", letterSpacing: "2px" }}>CYBERSEC EDUCATION AI v2.4</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          {["NET", "SYS", "AI"].map((s, i) => (
            <div key={i} style={{ fontSize: "9px", padding: "2px 8px", border: "1px solid #00ff4430", color: "#00ff6660", letterSpacing: "1px" }}>
              <span style={{ color: "#00ff88", marginRight: "4px" }}>●</span>{s}
            </div>
          ))}
        </div>
      </div>

      {/* Topic pills */}
      <div style={{
        display: "flex", gap: "8px", padding: "12px 24px", flexWrap: "wrap",
        borderBottom: "1px solid #00ff4410",
        background: "rgba(0,10,0,.4)"
      }}>
        {TOPICS.map(t => (
          <button key={t.id} onClick={() => handleTopicClick(t)}
            style={{
              background: activeTopic === t.id ? "#00ff8818" : "transparent",
              border: `1px solid ${activeTopic === t.id ? "#00ff88" : "#00ff4430"}`,
              color: activeTopic === t.id ? "#00ff88" : "#00ff6680",
              padding: "5px 12px", cursor: "pointer", fontSize: "11px",
              letterSpacing: "1px", fontFamily: "inherit",
              transition: "all .2s",
              clipPath: "polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%)"
            }}
            onMouseEnter={e => { if (activeTopic !== t.id) e.target.style.borderColor = "#00ff6660"; }}
            onMouseLeave={e => { if (activeTopic !== t.id) e.target.style.borderColor = "#00ff4430"; }}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "16px 24px", display: "flex", flexDirection: "column", gap: "16px" }}>
        {messages.map((msg, i) => (
          <div key={i} className="msg-enter" style={{
            display: "flex", flexDirection: "column",
            alignItems: msg.role === "user" ? "flex-end" : "flex-start"
          }}>
            <div style={{
              fontSize: "9px", letterSpacing: "2px", marginBottom: "4px",
              color: msg.role === "user" ? "#00aaff80" : "#00ff4460"
            }}>
              {msg.role === "user" ? "▸ OPERATOR" : "▸ SENTINEL"}
            </div>
            <div style={{
              maxWidth: "82%",
              background: msg.role === "user" ? "rgba(0,120,255,.08)" : "rgba(0,255,100,.04)",
              border: `1px solid ${msg.role === "user" ? "#0088ff30" : "#00ff4420"}`,
              borderLeft: msg.role === "assistant" ? "2px solid #00ff8860" : "none",
              borderRight: msg.role === "user" ? "2px solid #0088ff60" : "none",
              padding: "12px 16px",
              fontSize: "13px", lineHeight: "1.7",
              color: msg.role === "user" ? "#88ccff" : "#c8f0cc"
            }}>
              {renderMessage(msg.content)}
            </div>
          </div>
        ))}

        {loading && (
          <div style={{ alignSelf: "flex-start" }}>
            <div style={{ fontSize: "9px", letterSpacing: "2px", marginBottom: "4px", color: "#00ff4460" }}>▸ SENTINEL</div>
            <div style={{
              background: "rgba(0,255,100,.04)", border: "1px solid #00ff4420",
              borderLeft: "2px solid #00ff8860"
            }}>
              <TypingIndicator />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick prompts */}
      <div style={{
        display: "flex", gap: "8px", padding: "8px 24px", flexWrap: "wrap",
        borderTop: "1px solid #00ff4410"
      }}>
        {["Explain SQL injection", "What is a buffer overflow?", "How does TLS work?", "Give me a CTF challenge"].map((q, i) => (
          <button key={i} onClick={() => sendMessage(q)}
            style={{
              background: "transparent", border: "1px solid #00ff4420",
              color: "#00ff4460", padding: "3px 10px", cursor: "pointer",
              fontSize: "10px", fontFamily: "inherit", letterSpacing: ".5px",
              transition: "all .2s"
            }}
            onMouseEnter={e => { e.target.style.borderColor = "#00ff6660"; e.target.style.color = "#00ff8890"; }}
            onMouseLeave={e => { e.target.style.borderColor = "#00ff4420"; e.target.style.color = "#00ff4460"; }}
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input */}
      <div style={{
        padding: "12px 24px 16px",
        background: "rgba(0,10,0,.8)", backdropFilter: "blur(10px)",
        borderTop: "1px solid #00ff4420"
      }}>
        <div style={{
          display: "flex", gap: "10px", alignItems: "flex-end",
          border: "1px solid #00ff4430", padding: "2px 4px",
          background: "rgba(0,255,100,.02)"
        }}>
          <span style={{ color: "#00ff88", padding: "10px 6px 10px 10px", fontSize: "13px", userSelect: "none" }}>▸</span>
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about any cybersecurity topic... (Enter to send)"
            rows={1}
            style={{
              flex: 1, background: "transparent", border: "none", outline: "none",
              color: "#b8f0c0", fontFamily: "inherit", fontSize: "13px",
              lineHeight: "1.6", padding: "8px 0", minHeight: "36px", maxHeight: "120px",
              caretColor: "#00ff88"
            }}
            onInput={e => {
              e.target.style.height = "36px";
              e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
            }}
          />
          <button onClick={() => sendMessage()} disabled={!input.trim() || loading}
            style={{
              background: input.trim() && !loading ? "#00ff8820" : "transparent",
              border: `1px solid ${input.trim() && !loading ? "#00ff88" : "#00ff4430"}`,
              color: input.trim() && !loading ? "#00ff88" : "#00ff4440",
              padding: "8px 16px", cursor: input.trim() && !loading ? "pointer" : "default",
              fontFamily: "inherit", fontSize: "11px", letterSpacing: "2px",
              transition: "all .2s", margin: "4px"
            }}>
            SEND
          </button>
        </div>
        <div style={{ fontSize: "9px", color: "#00ff4440", marginTop: "6px", letterSpacing: "1px" }}>
          FOR EDUCATIONAL PURPOSES ONLY · USE KNOWLEDGE ETHICALLY AND LEGALLY
        </div>
      </div>
    </div>
  );
}
