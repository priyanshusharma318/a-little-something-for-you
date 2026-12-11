"use client";

import { useEffect, useRef, useState } from "react";
import { Terminal as TerminalIcon, Trash2, CornerDownLeft } from "lucide-react";
import { sixFiguresConfig } from "@/config/sixFiguresConfig";
import { soundEngine } from "@/lib/audio";
import { fireMiniConfetti } from "@/lib/celebration";

interface TerminalEntry {
  id: number;
  command: string;
  output: string;
}

const QUICK_COMMANDS = [
  "help",
  "analyze happiness",
  "predict success",
  "run birthday.exe",
  "show future",
  "unlock surprise",
];

export function AnalystTerminal() {
  const [entries, setEntries] = useState<TerminalEntry[]>([
    {
      id: 0,
      command: "init",
      output: sixFiguresConfig.terminal.welcomeBanner,
    },
  ]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [typedText, setTypedText] = useState<string>("");
  const [isTyping, setIsTyping] = useState(false);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const nextIdRef = useRef(1);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries, typedText]);

  const executeCommand = (rawCmd: string) => {
    const cmd = rawCmd.trim().toLowerCase();
    if (!cmd) return;

    setInput("");
    setHistory((prev) => [cmd, ...prev]);
    setHistoryIdx(-1);

    if (cmd === "clear") {
      soundEngine.playFlip();
      setEntries([]);
      setIsTyping(false);
      setTypedText("");
      return;
    }

    const response =
      sixFiguresConfig.terminal.responses[cmd] ??
      `Command '${cmd}' not found. Type 'help' to see available commands.`;

    if (cmd === "unlock surprise") {
      soundEngine.playCelebration();
      fireMiniConfetti(0.5, 0.55);
    } else {
      soundEngine.playSparkle();
    }

    const entryId = nextIdRef.current++;
    setEntries((prev) => [...prev, { id: entryId, command: cmd, output: "" }]);
    setIsTyping(true);
    setTypedText("");

    let pos = 0;
    const interval = window.setInterval(() => {
      pos += 2;
      const slice = response.slice(0, pos);
      setTypedText(slice);
      setEntries((prev) =>
        prev.map((item) => (item.id === entryId ? { ...item, output: slice } : item))
      );

      if (pos >= response.length) {
        window.clearInterval(interval);
        setIsTyping(false);
      }
    }, 18);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIdx = Math.min(history.length - 1, historyIdx + 1);
      setHistoryIdx(nextIdx);
      setInput(history[nextIdx]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIdx <= 0) {
        setHistoryIdx(-1);
        setInput("");
      } else {
        const nextIdx = historyIdx - 1;
        setHistoryIdx(nextIdx);
        setInput(history[nextIdx]);
      }
    }
  };

  return (
    <div className="rounded-3xl bg-[#241335] border-2 border-violet-300/40 shadow-2xl overflow-hidden text-left">
      {/* Terminal Window Bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-[#1b0d29] border-b border-violet-300/20">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-pink-300/85" />
          <span className="w-3 h-3 rounded-full bg-amber-200/85" />
          <span className="w-3 h-3 rounded-full bg-violet-300/85" />
          <span className="ml-2 inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-pink-100/90">
            <TerminalIcon className="w-3.5 h-3.5 text-violet-300" />
            {sixFiguresConfig.terminal.title}
          </span>
        </div>

        <button
          type="button"
          onClick={() => executeCommand("clear")}
          className="inline-flex items-center gap-1 rounded-full bg-white/10 hover:bg-white/20 px-3 py-1 text-[11px] font-medium text-pink-100 cursor-pointer"
        >
          <Trash2 className="w-3 h-3" />
          <span>Clear</span>
        </button>
      </div>

      {/* Quick Command Chips (great for mobile) */}
      <div className="flex flex-wrap gap-1.5 px-4 py-2.5 bg-[#1f1030] border-b border-violet-300/15">
        {QUICK_COMMANDS.map((cmd) => (
          <button
            key={cmd}
            type="button"
            disabled={isTyping}
            onClick={() => executeCommand(cmd)}
            className="rounded-full bg-violet-400/15 hover:bg-pink-400/25 border border-violet-300/30 px-3 py-1 text-[11px] font-mono text-pink-100 cursor-pointer disabled:opacity-50 transition-colors"
          >
            {cmd}
          </button>
        ))}
      </div>

      {/* Terminal Output Area */}
      <div
        ref={scrollRef}
        className="p-4 sm:p-5 h-64 overflow-y-auto font-mono text-xs sm:text-sm space-y-3 text-pink-50"
      >
        {entries.length === 0 && (
          <p className="text-violet-300/70 italic">
            Console cleared. Type &apos;help&apos; or tap any command chip above.
          </p>
        )}

        {entries.map((entry) => (
          <div key={entry.id} className="space-y-1">
            <div className="flex items-center gap-2 text-violet-300">
              <span className="text-pink-300">{sixFiguresConfig.terminal.promptLabel}</span>
              <span>{entry.command}</span>
            </div>
            <pre className="whitespace-pre-wrap font-mono text-amber-100/95 pl-2 border-l-2 border-pink-300/40 leading-relaxed">
              {entry.output}
            </pre>
          </div>
        ))}
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!isTyping) executeCommand(input);
        }}
        className="flex items-center gap-2 px-4 py-3 bg-[#1b0d29] border-t border-violet-300/20"
      >
        <span className="font-mono text-xs text-pink-300 shrink-0 hidden sm:inline">
          {sixFiguresConfig.terminal.promptLabel}
        </span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a command (e.g. help, predict success)..."
          aria-label="Analyst terminal command input"
          className="flex-1 bg-transparent font-mono text-xs sm:text-sm text-white placeholder:text-violet-300/50 focus:outline-none"
        />
        <button
          type="submit"
          disabled={isTyping || !input.trim()}
          className="inline-flex items-center gap-1 rounded-full bg-pink-300 text-slate-950 px-3.5 py-1.5 text-xs font-bold cursor-pointer disabled:opacity-45"
        >
          <CornerDownLeft className="w-3.5 h-3.5" />
          <span>Run</span>
        </button>
      </form>
    </div>
  );
}
