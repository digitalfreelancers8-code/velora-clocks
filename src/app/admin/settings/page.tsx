"use client";

import React, { useEffect, useState } from "react";
import { Save, CheckCircle2 } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d) => setSettings(d.settings || {}));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ settings }),
    });
    if (res.ok) setSaved(true);
    setSaving(false);
  };

  return (
    <AdminShell title="Store Settings">
      <form
        onSubmit={handleSave}
        className="bg-white rounded-xl border border-black/10 shadow-sm p-6 max-w-2xl space-y-4 text-xs"
      >
        {saved && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>Store settings saved cleanly.</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-medium mb-1">Store Name</label>
            <input
              type="text"
              value={settings.store_name || ""}
              onChange={(e) => setSettings({ ...settings, store_name: e.target.value })}
              className="w-full border border-black/15 rounded-lg px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Default Currency</label>
            <select
              value={settings.default_currency || "USD"}
              onChange={(e) => setSettings({ ...settings, default_currency: e.target.value })}
              className="w-full border border-black/15 rounded-lg px-3 py-2"
            >
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
              <option value="PKR">PKR</option>
            </select>
          </div>
          <div>
            <label className="block font-medium mb-1">Free Shipping Threshold ($)</label>
            <input
              type="number"
              value={settings.free_shipping_threshold || "250"}
              onChange={(e) =>
                setSettings({ ...settings, free_shipping_threshold: e.target.value })
              }
              className="w-full border border-black/15 rounded-lg px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Flat Shipping Cost ($)</label>
            <input
              type="number"
              value={settings.flat_shipping_cost || "25"}
              onChange={(e) => setSettings({ ...settings, flat_shipping_cost: e.target.value })}
              className="w-full border border-black/15 rounded-lg px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Concierge Contact Email</label>
            <input
              type="email"
              value={settings.contact_email || ""}
              onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
              className="w-full border border-black/15 rounded-lg px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Tax Rate (%)</label>
            <input
              type="number"
              value={settings.tax_rate || "0"}
              onChange={(e) => setSettings({ ...settings, tax_rate: e.target.value })}
              className="w-full border border-black/15 rounded-lg px-3 py-2"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 rounded-lg bg-obsidian text-white font-semibold hover:bg-gold hover:text-obsidian transition-colors flex items-center gap-1.5"
        >
          <Save className="w-3.5 h-3.5" />
          <span>{saving ? "Saving..." : "Save Settings"}</span>
        </button>
      </form>
    </AdminShell>
  );
}
