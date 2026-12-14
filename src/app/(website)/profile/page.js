"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  BellOff,
  Bookmark,
  Calendar,
  CheckCircle2,
  Loader2,
  LogOut,
  MapPin,
  Settings,
  Sliders,
  Trash2,
  User,
} from "lucide-react";
import Container from "@/components/ui/Container";
import {
  getBookmarks,
  getReaderProfile,
  removeBookmark,
  updateReaderPreferences,
  updateReaderProfile,
  changeReaderPassword,
  deleteReaderAccount,
} from "@/utils/services/reader.services";
import { getStates, getDistricts, getSubDistricts } from "@/utils/services/location.services";
import { fetchCategories, fetchTags } from "@/utils/services/dashboard.services";
import { logoutUser } from "@/utils/services/auth.services";
import { getToken, saveUser } from "@/utils/helper/localStorage";
import { usePushNotifications } from "@/utils/hooks/usePushNotifications";
import { getArticleUrl } from "@/components/news/NewsCard";

const TABS = [
  { id: "overview", label: "Profile Overview", icon: User },
  { id: "saved", label: "Saved Articles", icon: Bookmark },
  { id: "preferences", label: "News Preferences", icon: Sliders },
  { id: "settings", label: "Account Settings", icon: Settings },
];

export default function ReaderProfilePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  // Profile form
  const [profileForm, setProfileForm] = useState({
    name: "",
    bio: "",
    mobile: "",
    image: "",
  });
  const [savingProfile, setSavingProfile] = useState(false);

  // Bookmarks
  const [bookmarks, setBookmarks] = useState([]);
  const [loadingBookmarks, setLoadingBookmarks] = useState(false);

  // Preferences master data & selections
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [subDistricts, setSubDistricts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [prefs, setPrefs] = useState({
    states: [],
    districts: [],
    subDistricts: [],
    categories: [],
    tags: [],
  });
  const [savingPrefs, setSavingPrefs] = useState(false);

  // Password form
  const [pwForm, setPwForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [savingPw, setSavingPw] = useState(false);

  const push = usePushNotifications();

  const showFeedback = (type, message) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback({ type: "", message: "" }), 4000);
  };

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
      return;
    }

    const loadInitial = async () => {
      try {
        const [profileData, stateList, catRes, tagRes] = await Promise.all([
          getReaderProfile(),
          getStates(),
          fetchCategories().catch(() => ({ data: { data: [] } })),
          fetchTags().catch(() => ({ data: { data: [] } })),
        ]);

        setUser(profileData);
        saveUser(profileData);
        setProfileForm({
          name: profileData.name || "",
          bio: profileData.bio || "",
          mobile: profileData.mobile || "",
          image: profileData.image || "",
        });

        const p = profileData.preferences || {};
        const selectedStates = (p.states || []).map((s) => s._id || s);
        const selectedDistricts = (p.districts || []).map((d) => d._id || d);
        const selectedSubDistricts = (p.subDistricts || []).map((sd) => sd._id || sd);

        setPrefs({
          states: selectedStates,
          districts: selectedDistricts,
          subDistricts: selectedSubDistricts,
          categories: (p.categories || []).map((c) => c._id || c),
          tags: (p.tags || []).map((t) => t._id || t),
        });

        setStates(stateList);
        setCategories(catRes?.data?.data || []);
        setTags(tagRes?.data?.data || []);

        if (selectedStates.length > 0) {
          const distLists = await Promise.all(selectedStates.map((sid) => getDistricts(sid)));
          setDistricts(distLists.flat());
        }
        if (selectedDistricts.length > 0) {
          const subLists = await Promise.all(
            selectedDistricts.map((did) => getSubDistricts(did))
          );
          setSubDistricts(subLists.flat());
        }
      } catch {
        router.replace("/login");
      } finally {
        setLoading(false);
      }
    };

    loadInitial();
  }, [router]);

  useEffect(() => {
    if (activeTab === "saved" && user) {
      setLoadingBookmarks(true);
      getBookmarks()
        .then((res) => setBookmarks(res.data || []))
        .catch(() => {})
        .finally(() => setLoadingBookmarks(false));
    }
  }, [activeTab, user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await updateReaderProfile(profileForm);
      setUser(res.data);
      saveUser(res.data);
      showFeedback("success", "Profile updated successfully.");
    } catch (err) {
      showFeedback("error", err?.response?.data?.message || "Failed to update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleRemoveBookmark = async (newsId) => {
    try {
      await removeBookmark(newsId);
      setBookmarks((prev) => prev.filter((item) => item._id !== newsId));
      showFeedback("success", "Removed from saved articles.");
    } catch {
      showFeedback("error", "Could not remove bookmark.");
    }
  };

  const togglePrefItem = async (key, id) => {
    const current = prefs[key];
    const next = current.includes(id)
      ? current.filter((item) => item !== id)
      : [...current, id];

    const updated = { ...prefs, [key]: next };

    if (key === "states") {
      if (next.length > 0) {
        const distLists = await Promise.all(next.map((sid) => getDistricts(sid)));
        const validDistricts = distLists.flat();
        setDistricts(validDistricts);
        const validIds = new Set(validDistricts.map((d) => d._id));
        updated.districts = updated.districts.filter((dId) => validIds.has(dId));
      } else {
        setDistricts([]);
        updated.districts = [];
      }
      setSubDistricts([]);
      updated.subDistricts = [];
    }

    if (key === "districts") {
      if (next.length > 0) {
        const subLists = await Promise.all(next.map((did) => getSubDistricts(did)));
        const validSubs = subLists.flat();
        setSubDistricts(validSubs);
        const validSubIds = new Set(validSubs.map((s) => s._id));
        updated.subDistricts = updated.subDistricts.filter((sId) => validSubIds.has(sId));
      } else {
        setSubDistricts([]);
        updated.subDistricts = [];
      }
    }

    setPrefs(updated);
  };

  const handleSavePreferences = async () => {
    setSavingPrefs(true);
    try {
      const res = await updateReaderPreferences(prefs);
      setUser(res.data);
      saveUser(res.data);
      showFeedback("success", "News preferences saved and synced.");
    } catch (err) {
      showFeedback("error", err?.response?.data?.message || "Failed to save preferences.");
    } finally {
      setSavingPrefs(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      showFeedback("error", "New passwords do not match.");
      return;
    }
    setSavingPw(true);
    try {
      await changeReaderPassword(pwForm);
      setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      showFeedback("success", "Password updated successfully.");
    } catch (err) {
      showFeedback("error", err?.response?.data?.message || "Failed to update password.");
    } finally {
      setSavingPw(false);
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    router.push("/");
  };

  const handleDeleteAccount = async () => {
    if (
      !window.confirm(
        "Are you sure you want to permanently delete your reader account and saved bookmarks?"
      )
    ) {
      return;
    }
    try {
      await deleteReaderAccount();
      await logoutUser();
      router.push("/");
    } catch {
      showFeedback("error", "Failed to delete account.");
    }
  };

  if (loading) {
    return (
      <Container className="py-16">
        <div className="flex items-center justify-center gap-2 text-[var(--color-ink-muted)]">
          <Loader2 className="w-5 h-5 animate-spin" />
          Loading your reader dashboard...
        </div>
      </Container>
    );
  }

  return (
    <Container className="py-10">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[var(--color-rule)] pb-6">
        <div className="flex items-center gap-4">
          <img
            src={
              user?.image ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(
                user?.name || "Reader"
              )}&background=B91C1C&color=fff`
            }
            alt={user?.name || "Reader"}
            className="w-16 h-16 rounded-full object-cover border-2 border-brand/20"
          />
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold">{user?.name}</h1>
            <p className="text-sm text-[var(--color-ink-muted)]">{user?.email}</p>
            <span className="inline-block mt-1 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider rounded-full bg-brand/10 text-brand">
              {user?.role || "reader"}
            </span>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--color-rule)] hover:bg-[var(--color-paper-subtle)] text-sm font-medium self-start sm:self-auto"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>

      {feedback.message && (
        <div
          role="alert"
          className={`mb-6 px-4 py-3 rounded-lg text-sm flex items-center gap-2 border ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-300 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-200"
              : "bg-red-50 border-red-300 text-red-800 dark:bg-red-950/40 dark:border-red-800 dark:text-red-200"
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {feedback.message}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Tabs */}
        <aside className="lg:col-span-1 space-y-1.5">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? "bg-brand text-white"
                    : "bg-[var(--color-paper-card)] border border-[var(--color-rule)] hover:bg-[var(--color-paper-subtle)]"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </aside>

        {/* Tab Content */}
        <div className="lg:col-span-3">
          {activeTab === "overview" && (
            <div className="bg-[var(--color-paper-card)] border border-[var(--color-rule)] rounded-2xl p-6">
              <h2 className="font-serif text-xl font-bold mb-4">Edit Profile</h2>
              <form onSubmit={handleProfileSave} className="space-y-4 max-w-xl">
                <div>
                  <label className="block text-sm font-medium mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper)] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Avatar Image URL</label>
                  <input
                    type="url"
                    value={profileForm.image}
                    onChange={(e) => setProfileForm({ ...profileForm, image: e.target.value })}
                    placeholder="https://..."
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper)] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Mobile Number</label>
                  <input
                    type="tel"
                    value={profileForm.mobile}
                    onChange={(e) => setProfileForm({ ...profileForm, mobile: e.target.value })}
                    placeholder="+91 ..."
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper)] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Bio</label>
                  <textarea
                    rows={3}
                    value={profileForm.bio}
                    onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                    placeholder="Tell us about your reading interests..."
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper)] text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="px-5 py-2.5 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-semibold disabled:opacity-60"
                >
                  {savingProfile ? "Saving..." : "Save Profile"}
                </button>
              </form>
            </div>
          )}

          {activeTab === "saved" && (
            <div className="bg-[var(--color-paper-card)] border border-[var(--color-rule)] rounded-2xl p-6">
              <h2 className="font-serif text-xl font-bold mb-4">Saved News & Articles</h2>
              {loadingBookmarks ? (
                <p className="text-sm text-[var(--color-ink-muted)]">Loading saved stories...</p>
              ) : bookmarks.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-[var(--color-rule)] rounded-xl">
                  <Bookmark className="w-8 h-8 mx-auto text-[var(--color-ink-muted)] mb-2" />
                  <p className="text-sm text-[var(--color-ink-muted)] mb-3">
                    You haven&apos;t saved any articles yet.
                  </p>
                  <Link href="/" className="text-sm font-semibold text-brand hover:underline">
                    Explore latest news
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {bookmarks.map((item) => (
                    <div
                      key={item._id}
                      className="flex flex-col sm:flex-row gap-4 p-4 rounded-xl border border-[var(--color-rule)] bg-[var(--color-paper)]"
                    >
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full sm:w-32 h-24 object-cover rounded-lg shrink-0"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 text-xs text-brand font-semibold uppercase mb-1">
                          <span>{item.category?.name || "News"}</span>
                        </div>
                        <Link
                          href={getArticleUrl(item)}
                          className="font-serif text-lg font-bold hover:text-brand line-clamp-2"
                        >
                          {item.name}
                        </Link>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--color-ink-muted)] mt-2">
                          {item.author_name && <span>By {item.author_name}</span>}
                          {item.publish_date && (
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5" />
                              {new Date(item.publish_date).toLocaleDateString("en-IN")}
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => handleRemoveBookmark(item._id)}
                        aria-label="Remove bookmark"
                        className="self-start p-2 rounded-lg text-[var(--color-ink-muted)] hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "preferences" && (
            <div className="bg-[var(--color-paper-card)] border border-[var(--color-rule)] rounded-2xl p-6 space-y-6">
              <div>
                <h2 className="font-serif text-xl font-bold">News & Regional Preferences</h2>
                <p className="text-sm text-[var(--color-ink-muted)] mt-1">
                  Personalize your news feed and push notifications by region, category, and topic.
                </p>
              </div>

              {/* States */}
              <div>
                <h3 className="text-sm font-semibold mb-2 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-brand" /> Preferred States
                </h3>
                <div className="flex flex-wrap gap-2">
                  {states.map((st) => {
                    const selected = prefs.states.includes(st._id);
                    return (
                      <button
                        key={st._id}
                        type="button"
                        onClick={() => togglePrefItem("states", st._id)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                          selected
                            ? "bg-brand text-white border-brand"
                            : "bg-[var(--color-paper)] border-[var(--color-rule)] hover:border-brand"
                        }`}
                      >
                        {st.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Districts */}
              {districts.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold mb-2">Preferred Districts</h3>
                  <div className="flex flex-wrap gap-2">
                    {districts.map((dist) => {
                      const selected = prefs.districts.includes(dist._id);
                      return (
                        <button
                          key={dist._id}
                          type="button"
                          onClick={() => togglePrefItem("districts", dist._id)}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                            selected
                              ? "bg-brand text-white border-brand"
                              : "bg-[var(--color-paper)] border-[var(--color-rule)] hover:border-brand"
                          }`}
                        >
                          {dist.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Sub-districts */}
              {subDistricts.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold mb-2">Preferred Sub-districts</h3>
                  <div className="flex flex-wrap gap-2">
                    {subDistricts.map((sub) => {
                      const selected = prefs.subDistricts.includes(sub._id);
                      return (
                        <button
                          key={sub._id}
                          type="button"
                          onClick={() => togglePrefItem("subDistricts", sub._id)}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                            selected
                              ? "bg-brand text-white border-brand"
                              : "bg-[var(--color-paper)] border-[var(--color-rule)] hover:border-brand"
                          }`}
                        >
                          {sub.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Categories */}
              <div>
                <h3 className="text-sm font-semibold mb-2">Preferred Categories</h3>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => {
                    const selected = prefs.categories.includes(cat._id);
                    return (
                      <button
                        key={cat._id}
                        type="button"
                        onClick={() => togglePrefItem("categories", cat._id)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                          selected
                            ? "bg-brand text-white border-brand"
                            : "bg-[var(--color-paper)] border-[var(--color-rule)] hover:border-brand"
                        }`}
                      >
                        {cat.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Tags */}
              <div>
                <h3 className="text-sm font-semibold mb-2">Topics & Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => {
                    const selected = prefs.tags.includes(tag._id);
                    return (
                      <button
                        key={tag._id}
                        type="button"
                        onClick={() => togglePrefItem("tags", tag._id)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                          selected
                            ? "bg-brand text-white border-brand"
                            : "bg-[var(--color-paper)] border-[var(--color-rule)] hover:border-brand"
                        }`}
                      >
                        #{tag.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                disabled={savingPrefs}
                onClick={handleSavePreferences}
                className="px-5 py-2.5 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-semibold disabled:opacity-60"
              >
                {savingPrefs ? "Saving preferences..." : "Save Preferences"}
              </button>
            </div>
          )}

          {activeTab === "settings" && (
            <div className="space-y-6">
              {/* Push Notifications */}
              <div className="bg-[var(--color-paper-card)] border border-[var(--color-rule)] rounded-2xl p-6">
                <h2 className="font-serif text-xl font-bold mb-2">Push Notifications</h2>
                <p className="text-sm text-[var(--color-ink-muted)] mb-4">
                  Receive breaking news and regional updates matching your selected preferences.
                </p>
                {push.error && (
                  <p className="text-xs text-red-600 mb-3">{push.error}</p>
                )}
                <div className="flex items-center gap-3">
                  {push.subscribed ? (
                    <button
                      type="button"
                      disabled={push.loading}
                      onClick={push.disablePush}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--color-rule)] text-sm font-medium hover:bg-[var(--color-paper-subtle)]"
                    >
                      <BellOff className="w-4 h-4" />
                      Disable Push Notifications
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={push.loading || !push.supported}
                      onClick={() => push.enablePush(prefs)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-semibold disabled:opacity-60"
                    >
                      <Bell className="w-4 h-4" />
                      Enable Push Notifications
                    </button>
                  )}
                  <span className="text-xs text-[var(--color-ink-muted)]">
                    Status: {push.subscribed ? "Subscribed" : `Permission ${push.permission}`}
                  </span>
                </div>
              </div>

              {/* Change Password */}
              <div className="bg-[var(--color-paper-card)] border border-[var(--color-rule)] rounded-2xl p-6">
                <h2 className="font-serif text-xl font-bold mb-4">Change Password</h2>
                <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
                  <div>
                    <label className="block text-sm font-medium mb-1">Current Password</label>
                    <input
                      type="password"
                      value={pwForm.currentPassword}
                      onChange={(e) =>
                        setPwForm({ ...pwForm, currentPassword: e.target.value })
                      }
                      placeholder="Leave blank if you signed up with Google/OTP"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper)] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">New Password</label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={pwForm.newPassword}
                      onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper)] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Confirm New Password</label>
                    <input
                      type="password"
                      required
                      value={pwForm.confirmPassword}
                      onChange={(e) =>
                        setPwForm({ ...pwForm, confirmPassword: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--color-rule)] bg-[var(--color-paper)] text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingPw}
                    className="px-5 py-2.5 rounded-lg bg-brand hover:bg-brand-hover text-white text-sm font-semibold disabled:opacity-60"
                  >
                    {savingPw ? "Updating..." : "Update Password"}
                  </button>
                </form>
              </div>

              {/* Danger Zone */}
              <div className="bg-[var(--color-paper-card)] border border-red-200 dark:border-red-900 rounded-2xl p-6">
                <h2 className="font-serif text-xl font-bold text-red-600 mb-2">
                  Delete Account
                </h2>
                <p className="text-sm text-[var(--color-ink-muted)] mb-4">
                  Permanently delete your reader account, saved bookmarks, and notification
                  preferences.
                </p>
                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold"
                >
                  Delete My Account
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Container>
  );
}
