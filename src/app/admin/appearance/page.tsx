"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Save,
  ExternalLink,
  CheckCircle2,
} from "lucide-react";
import { AdminShell } from "@/components/AdminShell";

interface BlockItem {
  id: string;
  blockKey: string;
  title: string;
  visible: boolean;
  sortOrder: number;
  content: Record<string, string>;
}

export default function AdminAppearancePage() {
  const [blocks, setBlocks] = useState<BlockItem[]>([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    fetch("/api/admin/blocks")
      .then((r) => r.json())
      .then((d) => setBlocks(d.blocks || []));
  }, []);

  const moveBlock = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= blocks.length) return;
    const next = [...blocks];
    [next[idx], next[target]] = [next[target], next[idx]];
    setBlocks(next.map((b, i) => ({ ...b, sortOrder: i + 1 })));
    setSelectedIdx(target);
  };

  const toggleVisibility = (idx: number) => {
    setBlocks((prev) =>
      prev.map((b, i) => (i === idx ? { ...b, visible: !b.visible } : b))
    );
  };

  const updateContentField = (key: string, value: string) => {
    setBlocks((prev) =>
      prev.map((b, i) =>
        i === selectedIdx ? { ...b, content: { ...b.content, [key]: value } } : b
      )
    );
  };

  const handleSave = async () => {
    setSaving(true);
    setSavedMsg("");
    const res = await fetch("/api/admin/blocks", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ blocks }),
    });
    if (res.ok) {
      const data = await res.json();
      setBlocks(data.blocks);
      setSavedMsg("Homepage blocks published live to storefront.");
    }
    setSaving(false);
  };

  const activeBlock = blocks[selectedIdx];

  return (
    <AdminShell
      title="Gutenberg Homepage Block Customizer"
      actions={
        <div className="flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            className="px-3 py-2 rounded-lg bg-white border border-black/15 text-xs font-medium flex items-center gap-1"
          >
            <span>Preview Store</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 rounded-lg bg-obsidian text-white text-xs font-semibold hover:bg-gold hover:text-obsidian transition-colors flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? "Publishing..." : "Save Changes"}</span>
          </button>
        </div>
      }
    >
      {savedMsg && (
        <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{savedMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Block Navigator Tree */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-black/10 shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 bg-alabaster border-b border-black/10 text-xs font-semibold uppercase tracking-wider">
            Homepage Sections Order
          </div>
          <div className="divide-y divide-black/5">
            {blocks.map((blk, idx) => (
              <div
                key={blk.id}
                onClick={() => setSelectedIdx(idx)}
                className={`p-4 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                  idx === selectedIdx ? "bg-gold/10 border-l-4 border-l-gold" : "hover:bg-alabaster/60"
                }`}
              >
                <div>
                  <p className="font-semibold text-sm">{blk.title}</p>
                  <p className="text-[11px] font-mono text-muted">{blk.blockKey}</p>
                </div>
                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => toggleVisibility(idx)}
                    title={blk.visible ? "Hide section" : "Show section"}
                    className={`p-1.5 rounded hover:bg-black/5 ${
                      blk.visible ? "text-emerald-700" : "text-muted"
                    }`}
                  >
                    {blk.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => moveBlock(idx, -1)}
                    disabled={idx === 0}
                    className="p-1.5 rounded hover:bg-black/5 disabled:opacity-30"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => moveBlock(idx, 1)}
                    disabled={idx === blocks.length - 1}
                    className="p-1.5 rounded hover:bg-black/5 disabled:opacity-30"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Selected Block Inspector */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-black/10 shadow-sm p-6 space-y-4">
          {!activeBlock ? (
            <p className="text-xs text-muted">Select a block to customize.</p>
          ) : (
            <>
              <div className="flex items-center justify-between pb-3 border-b border-black/10">
                <div>
                  <h2 className="font-semibold text-base">{activeBlock.title}</h2>
                  <p className="text-xs text-muted font-mono">{activeBlock.blockKey}</p>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                    activeBlock.visible
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-gray-200 text-gray-700"
                  }`}
                >
                  {activeBlock.visible ? "VISIBLE" : "HIDDEN"}
                </span>
              </div>

              <div className="space-y-3.5 text-xs">
                {Object.entries(activeBlock.content || {}).map(([fieldKey, fieldVal]) => (
                  <div key={fieldKey}>
                    <label className="block font-semibold uppercase text-[10px] text-muted mb-1">
                      {fieldKey.replace(/([A-Z])/g, " $1")}
                    </label>
                    {String(fieldVal).length > 75 ? (
                      <textarea
                        rows={3}
                        value={fieldVal}
                        onChange={(e) => updateContentField(fieldKey, e.target.value)}
                        className="w-full border border-black/15 rounded-lg px-3 py-2 focus:outline-none focus:border-gold"
                      />
                    ) : (
                      <input
                        type="text"
                        value={fieldVal}
                        onChange={(e) => updateContentField(fieldKey, e.target.value)}
                        className="w-full border border-black/15 rounded-lg px-3 py-2 focus:outline-none focus:border-gold"
                      />
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
