"use client";

import React, { useEffect, useState } from "react";
import { Property } from "@/types";
import { AdminSettingsPanel } from "@/components/admin/AdminSettingsPanel";
import { Building, Plus, Save, Trash2, LogOut, Image as ImageIcon, Film, ShieldCheck, Loader2 } from "lucide-react";

type Tab = "properties" | "videos" | "settings";

const emptyProperty: Partial<Property> = {
  title: "",
  description: "",
  category: "villas",
  propertyType: "Entire place",
  location: { address: "", city: "", country: "", lat: 0, lng: 0 },
  pricePerNight: 0,
  cleaningFee: 0,
  serviceFeePercent: 10,
  specs: { maxGuests: 2, bedrooms: 1, beds: 1, bathrooms: 1 },
  amenities: [],
  houseRules: [],
  images: [""],
  host: { id: "host_1", name: "Brooksfield Apartments", email: "", role: "host", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80", joinedDate: "2024", isVerified: true },
  isFeatured: false,
  blockedDates: [],
  availableDates: "Contact us for availability",
};

export default function AdminDashboardPage() {
  const [tab, setTab] = useState<Tab>("properties");
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Partial<Property> | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/properties");
      const data = await res.json();
      if (data.success) setProperties(data.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/properties");
        const data = await res.json();
        if (mounted && data.success) setProperties(data.data);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const logout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    window.location.href = "/admin/login";
  };

  const saveProperty = async () => {
    if (!editing?.title) return;
    setSaving(true);
    setMessage(null);
    try {
      const isNew = !editing.id;
      const url = isNew ? "/api/properties" : `/api/properties/${editing.id}`;
      const method = isNew ? "POST" : "PATCH";
      const payload = {
        ...editing,
        images: (editing.images || []).map((s) => s.trim()).filter(Boolean),
        amenities: typeof editing.amenities === "string" ? (editing.amenities as string).split(",").map((s) => s.trim()).filter(Boolean) : (editing.amenities || []),
        houseRules: typeof editing.houseRules === "string" ? (editing.houseRules as string).split("\n").map((s) => s.trim()).filter(Boolean) : (editing.houseRules || []),
      };
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Save failed");
      setMessage("Property saved.");
      setEditing(null);
      await load();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this property?")) return;
    // soft delete by marking rejected/unavailable via status endpoint or patch; use patch
    await fetch(`/api/admin/properties/${id}/status`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "rejected" }) });
    await load();
  };

  const setField = (key: string, value: unknown) => setEditing((p) => ({ ...(p || {}), [key]: value }));
  const setLoc = (key: string, value: unknown) => setEditing((p) => ({ ...(p || {}), location: { ...(p?.location || emptyProperty.location!), [key]: value } }));
  const setSpecs = (key: string, value: unknown) => setEditing((p) => ({ ...(p || {}), specs: { ...(p?.specs || emptyProperty.specs!), [key]: value } }));

  return (
    <div className="pt-28 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-screen bg-[#F7F7F7]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#FF385C] mb-1">
            <ShieldCheck className="w-3.5 h-3.5" /> Private admin
          </div>
          <h1 className="text-2xl font-bold text-[#222222]">Website content management</h1>
          <p className="text-xs text-[#717171] mt-1">Manage properties, media, and site settings. This area is password-protected.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-white rounded-2xl border border-[#EBEBEB]">
            {(["properties","videos","settings"] as Tab[]).map((t) => (
              <button key={t} onClick={() => setTab(t)} className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize ${tab===t?"bg-[#222222] text-white":"text-[#717171] hover:text-[#222222]"}`}>{t}</button>
            ))}
          </div>
          <button onClick={logout} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#EBEBEB] bg-white text-xs font-medium text-[#717171] hover:text-[#222222]"><LogOut className="w-3.5 h-3.5"/>Sign out</button>
        </div>
      </div>

      {message && <div className="mb-4 rounded-xl border border-[#EBEBEB] bg-white px-4 py-3 text-xs text-[#222222]">{message}</div>}

      {tab === "properties" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#222222]">Properties ({properties.length})</h2>
            <button onClick={() => setEditing({ ...emptyProperty })} className="inline-flex items-center gap-2 rounded-xl bg-[#FF385C] text-white px-4 py-2 text-xs font-semibold"><Plus className="w-3.5 h-3.5"/>Add property</button>
          </div>

          {editing && (
            <div className="bg-white rounded-3xl border border-[#EBEBEB] p-6 space-y-4">
              <h3 className="text-sm font-semibold text-[#222222]">{editing.id ? "Edit property" : "New property"}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <label className="text-[11px] text-[#717171]">Title<input className="mt-1 w-full rounded-xl border border-[#EBEBEB] px-3 py-2 text-sm text-[#222222]" value={editing.title||""} onChange={e=>setField("title",e.target.value)} /></label>
                <label className="text-[11px] text-[#717171]">Category<input className="mt-1 w-full rounded-xl border border-[#EBEBEB] px-3 py-2 text-sm text-[#222222]" value={editing.category||""} onChange={e=>setField("category",e.target.value)} placeholder="villas, apartments..." /></label>
                <label className="text-[11px] text-[#717171]">Property type<input className="mt-1 w-full rounded-xl border border-[#EBEBEB] px-3 py-2 text-sm text-[#222222]" value={editing.propertyType||""} onChange={e=>setField("propertyType",e.target.value)} /></label>
                <label className="text-[11px] text-[#717171]">Price per night (USD)<input type="number" className="mt-1 w-full rounded-xl border border-[#EBEBEB] px-3 py-2 text-sm text-[#222222]" value={editing.pricePerNight??0} onChange={e=>setField("pricePerNight",Number(e.target.value))} /></label>
                <label className="text-[11px] text-[#717171]">City<input className="mt-1 w-full rounded-xl border border-[#EBEBEB] px-3 py-2 text-sm text-[#222222]" value={editing.location?.city||""} onChange={e=>setLoc("city",e.target.value)} /></label>
                <label className="text-[11px] text-[#717171]">Country<input className="mt-1 w-full rounded-xl border border-[#EBEBEB] px-3 py-2 text-sm text-[#222222]" value={editing.location?.country||""} onChange={e=>setLoc("country",e.target.value)} /></label>
                <label className="text-[11px] text-[#717171]">Address<input className="mt-1 w-full rounded-xl border border-[#EBEBEB] px-3 py-2 text-sm text-[#222222]" value={editing.location?.address||""} onChange={e=>setLoc("address",e.target.value)} /></label>
                <label className="text-[11px] text-[#717171]">Availability label<input className="mt-1 w-full rounded-xl border border-[#EBEBEB] px-3 py-2 text-sm text-[#222222]" value={editing.availableDates||""} onChange={e=>setField("availableDates",e.target.value)} placeholder="Contact us for availability" /></label>
                <label className="text-[11px] text-[#717171]">Max guests<input type="number" className="mt-1 w-full rounded-xl border border-[#EBEBEB] px-3 py-2 text-sm text-[#222222]" value={editing.specs?.maxGuests??1} onChange={e=>setSpecs("maxGuests",Number(e.target.value))} /></label>
                <label className="text-[11px] text-[#717171]">Bedrooms<input type="number" className="mt-1 w-full rounded-xl border border-[#EBEBEB] px-3 py-2 text-sm text-[#222222]" value={editing.specs?.bedrooms??1} onChange={e=>setSpecs("bedrooms",Number(e.target.value))} /></label>
                <label className="text-[11px] text-[#717171]">Beds<input type="number" className="mt-1 w-full rounded-xl border border-[#EBEBEB] px-3 py-2 text-sm text-[#222222]" value={editing.specs?.beds??1} onChange={e=>setSpecs("beds",Number(e.target.value))} /></label>
                <label className="text-[11px] text-[#717171]">Bathrooms<input type="number" className="mt-1 w-full rounded-xl border border-[#EBEBEB] px-3 py-2 text-sm text-[#222222]" value={editing.specs?.bathrooms??1} onChange={e=>setSpecs("bathrooms",Number(e.target.value))} /></label>
              </div>
              <label className="text-[11px] text-[#717171] block">Description<textarea className="mt-1 w-full rounded-xl border border-[#EBEBEB] px-3 py-2 text-sm text-[#222222] min-h-28" value={editing.description||""} onChange={e=>setField("description",e.target.value)} /></label>
              <label className="text-[11px] text-[#717171] block">Image URLs (one per line)<textarea className="mt-1 w-full rounded-xl border border-[#EBEBEB] px-3 py-2 text-sm text-[#222222] min-h-24 font-mono" value={(editing.images||[]).join("\n")} onChange={e=>setField("images",e.target.value.split("\n"))} /></label>
              <label className="text-[11px] text-[#717171] block">Amenities (comma separated)<input className="mt-1 w-full rounded-xl border border-[#EBEBEB] px-3 py-2 text-sm text-[#222222]" value={Array.isArray(editing.amenities)?editing.amenities.join(", "):(editing.amenities||"")} onChange={e=>setField("amenities",e.target.value)} /></label>
              <label className="text-[11px] text-[#717171] block">House rules / notes (one per line)<textarea className="mt-1 w-full rounded-xl border border-[#EBEBEB] px-3 py-2 text-sm text-[#222222] min-h-20" value={Array.isArray(editing.houseRules)?editing.houseRules.join("\n"):(editing.houseRules||"")} onChange={e=>setField("houseRules",e.target.value)} /></label>
              <div className="flex items-center gap-2">
                <button onClick={saveProperty} disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-[#222222] text-white px-4 py-2.5 text-xs font-semibold disabled:opacity-50">{saving?<Loader2 className="w-3.5 h-3.5 animate-spin"/>:<Save className="w-3.5 h-3.5"/>}Save property</button>
                <button onClick={()=>setEditing(null)} className="px-4 py-2.5 text-xs font-medium text-[#717171]">Cancel</button>
              </div>
            </div>
          )}

          {loading ? <div className="text-xs text-[#717171]">Loading properties…</div> : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {properties.map((p) => (
                <div key={p.id} className="bg-white rounded-2xl border border-[#EBEBEB] p-4 flex gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.images[0]} alt={p.title} className="w-24 h-24 rounded-xl object-cover bg-[#F7F7F7]" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#222222] truncate">{p.title}</p>
                    <p className="text-[11px] text-[#717171] mt-0.5">{p.location.city}, {p.location.country}</p>
                    <p className="text-[11px] text-[#717171] mt-1">${p.pricePerNight}/night · {p.status}</p>
                    <div className="mt-3 flex items-center gap-2">
                      <button onClick={() => setEditing({...p})} className="text-[11px] font-semibold text-[#222222] underline">Edit</button>
                      <button onClick={() => remove(p.id)} className="text-[11px] font-semibold text-rose-600 inline-flex items-center gap-1"><Trash2 className="w-3 h-3"/>Hide</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "videos" && (
        <div className="bg-white rounded-3xl border border-[#EBEBEB] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Film className="w-4 h-4 text-[#FF385C]" />
            <h2 className="text-sm font-semibold text-[#222222]">Original video gallery</h2>
          </div>
          <p className="text-xs text-[#717171] leading-relaxed">
            Videos are managed by file (no upload/processing in the browser). To add your original videos:
          </p>
          <ol className="text-xs text-[#717171] space-y-2 list-decimal pl-5">
            <li>Copy your <span className="font-mono">.mp4</span> files into <span className="font-mono">public/videos/</span> (using VS Code, Finder, or GitHub).</li>
            <li>Open <span className="font-mono">src/data/videos.ts</span> and add an entry with the file path (e.g. <span className="font-mono">/videos/my-video.mp4</span>), title, description, optional thumbnail, and optional <span className="font-mono">propertyId</span>.</li>
            <li>Save and redeploy/refresh. The gallery will show the video automatically.</li>
          </ol>
          <div className="rounded-xl bg-[#F7F7F7] border border-[#EBEBEB] p-4 text-[11px] text-[#717171]">
            <p className="font-semibold text-[#222222] mb-1">Current configured videos ({2})</p>
            <p>Configured in <span className="font-mono">src/data/videos.ts</span>. Place matching MP4 files in <span className="font-mono">public/videos/</span>.</p>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-[#717171]">
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Tip: add a poster image (jpg/webp) in <span className="font-mono">public/videos/</span> and set <span className="font-mono">thumbnail</span> for a polished look.</span>
          </div>
        </div>
      )}

      {tab === "settings" && <AdminSettingsPanel />}
    </div>
  );
}
