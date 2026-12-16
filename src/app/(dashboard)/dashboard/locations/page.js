"use client";

import React, { useCallback, useEffect, useState } from "react";
import { MapPin, Search, Trash2, X } from "lucide-react";
import Table from "@/components/dashboard/table/Table";
import ConfirmModal from "@/components/ui/ConfirmModal";
import {
  createDistrict,
  createState,
  createSubDistrict,
  deleteDistrict,
  deleteState,
  deleteSubDistrict,
  fetchDistrictsPage,
  fetchStatesPage,
  fetchSubDistrictsPage,
  getDistricts,
  getNewsArea,
  getStates,
  updateNewsArea,
} from "@/utils/services/location.services";

const TABS = [
  { id: "states", label: "States" },
  { id: "districts", label: "Districts" },
  { id: "subDistricts", label: "Sub-districts / Talukas" },
  { id: "newsArea", label: "Homepage News Area" },
];

const LIMIT = 10;

export default function AdminLocationsPage() {
  const [activeTab, setActiveTab] = useState("states");
  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: LIMIT, total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [filterStateId, setFilterStateId] = useState("");
  const [filterDistrictId, setFilterDistrictId] = useState("");

  const [allStates, setAllStates] = useState([]);
  const [filterDistricts, setFilterDistricts] = useState([]);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: "", code: "", state: "", district: "" });
  const [modalDistricts, setModalDistricts] = useState([]);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Default Homepage News Area (Admin)
  const [areaStateId, setAreaStateId] = useState("");
  const [areaDistricts, setAreaDistricts] = useState([]);
  const [areaDistrictIds, setAreaDistrictIds] = useState([]);
  const [savingArea, setSavingArea] = useState(false);

  const showFeedback = (type, message) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback({ type: "", message: "" }), 4000);
  };

  const loadMasterDropdowns = useCallback(async () => {
    const [sts, area] = await Promise.all([
      getStates().catch(() => []),
      getNewsArea().catch(() => ({ state: null, districts: [] })),
    ]);
    setAllStates(sts);
    if (area?.state?._id) {
      setAreaStateId(area.state._id);
      const dists = await getDistricts(area.state._id).catch(() => []);
      setAreaDistricts(dists);
    }
    if (Array.isArray(area?.districts)) {
      setAreaDistrictIds(area.districts.map((d) => d._id).slice(0, 3));
    }
  }, []);

  const handleAreaStateChange = async (nextStateId) => {
    setAreaStateId(nextStateId);
    setAreaDistrictIds([]);
    if (nextStateId) {
      const dists = await getDistricts(nextStateId).catch(() => []);
      setAreaDistricts(dists);
    } else {
      setAreaDistricts([]);
    }
  };

  const toggleAreaDistrict = (districtId) => {
    if (areaDistrictIds.includes(districtId)) {
      setAreaDistrictIds((prev) => prev.filter((id) => id !== districtId));
    } else {
      if (areaDistrictIds.length >= 3) {
        showFeedback("error", "Maximum 3 districts can be selected for the homepage news area.");
        return;
      }
      setAreaDistrictIds((prev) => [...prev, districtId]);
    }
  };

  const handleSaveNewsArea = async () => {
    setSavingArea(true);
    try {
      await updateNewsArea({ state: areaStateId || null, districts: areaDistrictIds });
      showFeedback("success", "Homepage default news area saved.");
    } catch (err) {
      showFeedback("error", err?.response?.data?.message || "Failed to save news area.");
    } finally {
      setSavingArea(false);
    }
  };

  useEffect(() => {
    loadMasterDropdowns();
  }, [loadMasterDropdowns]);

  useEffect(() => {
    if (filterStateId) {
      getDistricts(filterStateId).then(setFilterDistricts).catch(() => setFilterDistricts([]));
    } else {
      setFilterDistricts([]);
    }
    setFilterDistrictId("");
  }, [filterStateId]);

  const loadRows = useCallback(
    async (pageNum = 1) => {
      setLoading(true);
      try {
        const params = { page: pageNum, limit: LIMIT };
        if (search) params.search = search;

        let res;
        if (activeTab === "states") {
          res = await fetchStatesPage(params);
        } else if (activeTab === "districts") {
          if (filterStateId) params.stateId = filterStateId;
          res = await fetchDistrictsPage(params);
        } else {
          if (filterStateId) params.stateId = filterStateId;
          if (filterDistrictId) params.districtId = filterDistrictId;
          res = await fetchSubDistrictsPage(params);
        }

        setRows(res?.data || []);
        if (res?.pagination) setPagination(res.pagination);
      } catch {
        showFeedback("error", "Failed to load locations.");
      } finally {
        setLoading(false);
      }
    },
    [activeTab, search, filterStateId, filterDistrictId]
  );

  useEffect(() => {
    loadRows(1);
  }, [loadRows]);

  const openModal = () => {
    setForm({ name: "", code: "", state: filterStateId || "", district: filterDistrictId || "" });
    if (filterStateId) {
      getDistricts(filterStateId).then(setModalDistricts).catch(() => setModalDistricts([]));
    } else {
      setModalDistricts([]);
    }
    setModalOpen(true);
  };

  const handleModalStateChange = async (stateId) => {
    setForm((p) => ({ ...p, state: stateId, district: "" }));
    if (stateId) {
      const dists = await getDistricts(stateId).catch(() => []);
      setModalDistricts(dists);
    } else {
      setModalDistricts([]);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (activeTab === "states") {
        await createState({ name: form.name, code: form.code });
      } else if (activeTab === "districts") {
        await createDistrict({ name: form.name, state: form.state });
      } else {
        await createSubDistrict({
          name: form.name,
          state: form.state,
          district: form.district,
        });
      }
      setModalOpen(false);
      await loadMasterDropdowns();
      await loadRows(1);
      showFeedback("success", "Location added successfully.");
    } catch (err) {
      showFeedback("error", err?.response?.data?.message || "Failed to add location.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (id) => {
    setDeleteTargetId(id);
  };

  const confirmDelete = async () => {
    if (!deleteTargetId) return;
    setDeleting(true);
    try {
      if (activeTab === "states") await deleteState(deleteTargetId);
      else if (activeTab === "districts") await deleteDistrict(deleteTargetId);
      else await deleteSubDistrict(deleteTargetId);

      setDeleteTargetId(null);
      await loadMasterDropdowns();
      await loadRows(pagination.page);
      showFeedback("success", "Location deleted.");
    } catch (err) {
      showFeedback("error", err?.response?.data?.message || "Could not delete location.");
    } finally {
      setDeleting(false);
    }
  };

  const headers =
    activeTab === "states"
      ? [
          { title: "Sr. No.", minWidth: "70px" },
          { title: "State Name", minWidth: "200px" },
          { title: "Code", minWidth: "100px" },
          { title: "Slug", minWidth: "160px" },
          { title: "Action", minWidth: "90px" },
        ]
      : activeTab === "districts"
      ? [
          { title: "Sr. No.", minWidth: "70px" },
          { title: "District Name", minWidth: "200px" },
          { title: "State", minWidth: "160px" },
          { title: "Slug", minWidth: "180px" },
          { title: "Action", minWidth: "90px" },
        ]
      : [
          { title: "Sr. No.", minWidth: "70px" },
          { title: "Sub-district / Taluka", minWidth: "200px" },
          { title: "District", minWidth: "160px" },
          { title: "State", minWidth: "140px" },
          { title: "Action", minWidth: "90px" },
        ];

  const filterBar = (
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative flex-1 min-w-[200px] max-w-xs">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name..."
          className="h-9 w-full rounded-lg border border-rule bg-paper pl-8 pr-3 text-xs text-ink focus:border-brand focus:outline-none"
        />
      </div>

      {activeTab !== "states" && (
        <select
          value={filterStateId}
          onChange={(e) => setFilterStateId(e.target.value)}
          className="h-9 rounded-lg border border-rule bg-paper px-3 text-xs text-ink focus:border-brand focus:outline-none"
        >
          <option value="">All States</option>
          {allStates.map((st) => (
            <option key={st._id} value={st._id}>
              {st.name}
            </option>
          ))}
        </select>
      )}

      {activeTab === "subDistricts" && (
        <select
          value={filterDistrictId}
          disabled={!filterStateId}
          onChange={(e) => setFilterDistrictId(e.target.value)}
          className="h-9 rounded-lg border border-rule bg-paper px-3 text-xs text-ink focus:border-brand focus:outline-none disabled:opacity-50"
        >
          <option value="">All Districts</option>
          {filterDistricts.map((d) => (
            <option key={d._id} value={d._id}>
              {d.name}
            </option>
          ))}
        </select>
      )}
    </div>
  );

  const addButtonLabel =
    activeTab === "states"
      ? "Add State"
      : activeTab === "districts"
      ? "Add District"
      : "Add Sub-district";

  return (
    <div className="space-y-5">
      {/* Tab Switcher */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setActiveTab(tab.id);
              setSearch("");
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold border transition-colors ${
              activeTab === tab.id
                ? "bg-brand text-white border-brand"
                : "bg-paper-card border-rule text-ink-secondary hover:border-brand"
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      {feedback.message && (
        <div
          className={`rounded-lg border px-4 py-2.5 text-sm ${
            feedback.type === "success"
              ? "border-emerald-300 bg-emerald-50 text-emerald-800"
              : "border-red-300 bg-red-50 text-red-800"
          }`}
        >
          {feedback.message}
        </div>
      )}

      {activeTab === "newsArea" ? (
        <div className="rounded-xl border border-rule bg-paper-card p-6 shadow-editorial space-y-6">
          <div>
            <h2 className="font-serif text-xl font-bold text-ink">
              Default Homepage News Area
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              Select a default State and up to 3 Districts for the homepage district section. Each selected district displays an equal number of stories (logged-in readers with personal preferences see their own selected districts).
            </p>
          </div>

          <div className="max-w-sm">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
              Select State
            </label>
            <select
              value={areaStateId}
              onChange={(e) => handleAreaStateChange(e.target.value)}
              className="h-10 w-full rounded-lg border border-rule bg-paper px-3 text-sm text-ink focus:border-brand focus:outline-none"
            >
              <option value="">-- Select State --</option>
              {allStates.map((st) => (
                <option key={st._id} value={st._id}>
                  {st.name}
                </option>
              ))}
            </select>
          </div>

          {areaDistricts.length > 0 && (
            <div>
              <div className="mb-2.5 flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  Select Districts (Max 3)
                </label>
                <span className="text-xs font-bold text-brand">
                  {areaDistrictIds.length} / 3 selected
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {areaDistricts.map((dist) => {
                  const selected = areaDistrictIds.includes(dist._id);
                  return (
                    <button
                      key={dist._id}
                      type="button"
                      onClick={() => toggleAreaDistrict(dist._id)}
                      className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        selected
                          ? "border-brand bg-brand text-white"
                          : "border-rule bg-paper text-ink-secondary hover:border-brand"
                      }`}
                    >
                      {dist.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <button
            type="button"
            disabled={savingArea}
            onClick={handleSaveNewsArea}
            className="inline-flex items-center rounded-lg bg-brand px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-hover disabled:opacity-60"
          >
            {savingArea ? "Saving..." : "Save Homepage News Area"}
          </button>
        </div>
      ) : (
      <Table
        title="Address & Location Master Data"
        subtitle="Manage hierarchical States, Districts, and Sub-districts for news publishing"
        loading={loading}
        filters={filterBar}
        pagination={pagination}
        onPageChange={(nextPage) => loadRows(nextPage)}
        header={headers}
        columns={headers.length}
        noDataFound={!loading && rows.length === 0}
        addButton={{
          text: addButtonLabel,
          onClick: openModal,
          type: "button",
        }}
      >
        {rows.map((item, idx) => (
          <tr key={item._id} className="hover:bg-paper/70">
            <td className="font-medium text-ink-muted">
              {(pagination.page - 1) * pagination.limit + idx + 1}
            </td>
            <td className="font-semibold text-ink">{item.name}</td>
            {activeTab === "states" && (
              <>
                <td className="font-mono text-xs">{item.code || "--"}</td>
                <td className="font-mono text-xs text-ink-muted">{item.slug}</td>
              </>
            )}
            {activeTab === "districts" && (
              <>
                <td>{item.state?.name || "--"}</td>
                <td className="font-mono text-xs text-ink-muted">{item.slug}</td>
              </>
            )}
            {activeTab === "subDistricts" && (
              <>
                <td>{item.district?.name || "--"}</td>
                <td>{item.state?.name || "--"}</td>
              </>
            )}
            <td>
              <button
                type="button"
                onClick={() => handleDelete(item._id)}
                aria-label="Delete location"
                className="p-1.5 rounded-lg hover:bg-red-50 text-red-600"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </td>
          </tr>
        ))}
      </Table>
      )}

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-rule bg-paper-card p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-rule pb-3 mb-4">
              <h2 className="font-serif text-xl font-bold">{addButtonLabel}</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg hover:bg-paper-subtle"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              {activeTab !== "states" && (
                <div>
                  <label className="block text-sm font-medium mb-1">State *</label>
                  <select
                    required
                    value={form.state}
                    onChange={(e) => handleModalStateChange(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-rule bg-paper text-sm"
                  >
                    <option value="">Select state...</option>
                    {allStates.map((st) => (
                      <option key={st._id} value={st._id}>
                        {st.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {activeTab === "subDistricts" && (
                <div>
                  <label className="block text-sm font-medium mb-1">District *</label>
                  <select
                    required
                    disabled={!form.state}
                    value={form.district}
                    onChange={(e) => setForm((p) => ({ ...p, district: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg border border-rule bg-paper text-sm disabled:opacity-50"
                  >
                    <option value="">Select district...</option>
                    {modalDistricts.map((d) => (
                      <option key={d._id} value={d._id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium mb-1">Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder={`Enter ${
                    activeTab === "states"
                      ? "state"
                      : activeTab === "districts"
                      ? "district"
                      : "sub-district"
                  } name...`}
                  className="w-full px-3.5 py-2 rounded-lg border border-rule bg-paper text-sm"
                />
              </div>

              {activeTab === "states" && (
                <div>
                  <label className="block text-sm font-medium mb-1">
                    State Code (optional)
                  </label>
                  <input
                    type="text"
                    maxLength={10}
                    value={form.code}
                    onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))}
                    placeholder="e.g. MH"
                    className="w-full px-3.5 py-2 rounded-lg border border-rule bg-paper text-sm uppercase"
                  />
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-rule text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-semibold disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      <ConfirmModal
        open={Boolean(deleteTargetId)}
        title="Delete Location"
        message="Are you sure you want to delete this location?"
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTargetId(null)}
      />
    </div>
  );
}
