"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  BellOff,
  Bookmark,
  Calendar,
  CheckCircle2,
  Loader2,
  LogOut,
  MapPin,
  Pencil,
  Settings,
  ShieldCheck,
  Sliders,
  Trash2,
  User,
} from "lucide-react";
import Container from "@/components/ui/Container";
import AvatarUploadModal from "@/components/profile/AvatarUploadModal";
import ProfileSkeleton from "@/components/profile/ProfileSkeleton";
import SignOutModal from "@/components/auth/SignOutModal";
import ConfirmModal from "@/components/ui/ConfirmModal";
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
  { id: "overview", label: "Profile", icon: User },
  { id: "saved", label: "Saved", icon: Bookmark },
  { id: "preferences", label: "Preferences", icon: Sliders },
  { id: "settings", label: "Settings", icon: Settings },
];

export default function ReaderProfilePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [avatarModalOpen, setAvatarModalOpen] = useState(false);
  const [signOutOpen, setSignOutOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [deleteAccOpen, setDeleteAccOpen] = useState(false);
  const [deletingAcc, setDeletingAcc] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const [profileForm, setProfileForm] = useState({
    name: "",
    bio: "",
    mobile: "",
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [bookmarks, setBookmarks] = useState([]);
  const [loadingBookmarks, setLoadingBookmarks] = useState(false);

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

  const completeness = useMemo(() => {
    if (!user) return 0;
    const checks = [
      Boolean(user.name),
      Boolean(user.image),
      Boolean(user.mobile),
      Boolean(user.bio),
      Boolean(user.emailVerified),
      prefs.states.length > 0 || prefs.categories.length > 0,
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  }, [user, prefs]);

  const avatarSrc = useMemo(() => {
    if (!avatarFailed && user?.image) return user.image;
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(
      user?.name || "Reader"
    )}&background=B91C1C&color=fff&size=256`;
  }, [avatarFailed, user?.image, user?.name]);

  const handleAvatarUpload = async (file) => {
    const formData = new FormData();
    formData.append("image", file);
    const res = await updateReaderProfile(formData);
    setAvatarFailed(false);
    setUser(res.data);
    saveUser(res.data);
    showFeedback("success", "Profile photo updated.");
  };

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
    if (key === "districts" && !current.includes(id) && current.length >= 3) {
      showFeedback("error", "You can select a maximum of 3 districts for your personalized feed.");
      return;
    }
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

  const handleLogout = () => {
    setSignOutOpen(true);
  };

  const confirmLogout = async () => {
    setSigningOut(true);
    await logoutUser();
    router.push("/");
  };

  const handleDeleteAccount = () => {
    setDeleteAccOpen(true);
  };

  const confirmDeleteAccount = async () => {
    setDeletingAcc(true);
    try {
      await deleteReaderAccount();
      await logoutUser();
      router.push("/");
    } catch {
      showFeedback("error", "Failed to delete account.");
      setDeleteAccOpen(false);
    } finally {
      setDeletingAcc(false);
    }
  };

  if (loading) {
    return <ProfileSkeleton />;
  }

  return (
    <div className="relative min-h-[80vh] overflow-hidden bg-gradient-to-br from-zinc-100 via-paper to-zinc-200/70 dark:from-[#0E1015] dark:via-[#12151C] dark:to-[#181B24] py-10">
      {/* Ambient Glassmorphic Gradient Orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-brand/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-40 -right-24 h-96 w-96 rounded-full bg-amber-500/10 blur-3xl"
      />

      <Container className="relative z-10">
        {/* Glassmorphic Hero Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mb-8 rounded-3xl border border-white/60 dark:border-zinc-700/60 bg-white/75 dark:bg-zinc-900/65 backdrop-blur-xl p-6 sm:p-8 shadow-[0_20px_50px_rgba(15,23,42,0.08)] dark:shadow-[0_20px_60px_rgba(0,0,0,0.5)]"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              {/* Avatar with Edit Icon directly on avatar */}
              <div className="relative w-24 h-24 shrink-0 group">
                <Image
                  src={avatarSrc}
                  alt={user?.name || "Reader"}
                  width={96}
                  height={96}
                  unoptimized
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarFailed(true)}
                  className="w-24 h-24 rounded-full object-cover border-4 border-white dark:border-zinc-800 shadow-lg"
                />
                <button
                  type="button"
                  onClick={() => setAvatarModalOpen(true)}
                  aria-label="Edit profile photo"
                  title="Upload or capture photo"
                  className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full bg-brand text-white shadow-md ring-2 ring-white dark:ring-zinc-900 transition-transform hover:scale-110"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-serif text-2xl sm:text-3xl font-bold text-ink">
                    {user?.name}
                  </h1>
                  {user?.emailVerified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                      <ShieldCheck className="w-3 h-3" /> Verified
                    </span>
                  )}
                </div>
                <p className="text-sm text-ink-muted mt-0.5">{user?.email}</p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <span className="px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider rounded-full bg-brand/10 text-brand">
                    {user?.role || "reader"}
                  </span>
                  <div className="flex items-center gap-2 text-xs text-ink-muted">
                    <span>Profile {completeness}% complete</span>
                    <div className="w-24 h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${completeness}%` }}
                        transition={{ duration: 0.6 }}
                        className="h-full rounded-full bg-brand"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-200/80 dark:border-zinc-700 bg-white/70 dark:bg-zinc-800/70 hover:bg-white dark:hover:bg-zinc-800 text-sm font-medium self-start md:self-center shadow-sm transition-all"
            >
              <LogOut className="w-4 h-4 text-brand" />
              Sign Out
            </button>
          </div>
        </motion.div>

        <AnimatePresence>
          {feedback.message && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              role="alert"
              className={`mb-6 px-4 py-3 rounded-2xl text-sm flex items-center gap-2 border backdrop-blur-md shadow-sm ${
                feedback.type === "success"
                  ? "bg-emerald-50/90 border-emerald-300 text-emerald-800 dark:bg-emerald-950/60 dark:border-emerald-800 dark:text-emerald-200"
                  : "bg-red-50/90 border-red-300 text-red-800 dark:bg-red-950/60 dark:border-red-800 dark:text-red-200"
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {feedback.message}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Animated Glassmorphic Navigation Tabs */}
        <div className="mb-6 flex flex-wrap gap-2 rounded-2xl border border-white/60 dark:border-zinc-700/60 bg-white/60 dark:bg-zinc-900/55 backdrop-blur-xl p-1.5 shadow-sm">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex-1 min-w-[120px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  active ? "text-white" : "text-ink-secondary hover:text-ink"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="reader-tab-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-xl bg-brand shadow-[0_6px_18px_rgba(185,28,28,0.3)]"
                  />
                )}
                <Icon className="relative z-10 w-4 h-4" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Animated Tab Panels */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22 }}
            className="rounded-3xl border border-white/60 dark:border-zinc-700/60 bg-white/75 dark:bg-zinc-900/65 backdrop-blur-xl p-6 sm:p-8 shadow-[0_20px_50px_rgba(15,23,42,0.08)] dark:shadow-[0_20px_60px_rgba(0,0,0,0.45)]"
          >
            {activeTab === "overview" && (
              <div>
                <h2 className="font-serif text-2xl font-bold mb-1">Personal Information</h2>
                <p className="text-sm text-ink-muted mb-6">
                  Keep your profile details up to date. Click the pencil icon on your avatar to
                  upload or capture a new photo.
                </p>
                <form onSubmit={handleProfileSave} className="space-y-4 max-w-xl">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-ink-muted mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white/80 dark:bg-zinc-950/60 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-ink-muted mb-1.5">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      value={profileForm.mobile}
                      onChange={(e) => setProfileForm({ ...profileForm, mobile: e.target.value })}
                      placeholder="+91 ..."
                      className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white/80 dark:bg-zinc-950/60 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-ink-muted mb-1.5">
                      Bio
                    </label>
                    <textarea
                      rows={3}
                      value={profileForm.bio}
                      onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                      placeholder="Tell us about your reading interests..."
                      className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white/80 dark:bg-zinc-950/60 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="px-6 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-white text-sm font-semibold shadow-[0_8px_20px_rgba(185,28,28,0.25)] disabled:opacity-60 transition-all"
                  >
                    {savingProfile ? "Saving..." : "Save Profile"}
                  </button>
                </form>
              </div>
            )}

            {activeTab === "saved" && (
              <div>
                <h2 className="font-serif text-2xl font-bold mb-1">Saved News &amp; Articles</h2>
                <p className="text-sm text-ink-muted mb-6">
                  Stories you have bookmarked for reading later.
                </p>
                {loadingBookmarks ? (
                  <p className="text-sm text-ink-muted">Loading saved stories...</p>
                ) : bookmarks.length === 0 ? (
                  <div className="text-center py-14 border border-dashed border-zinc-300 dark:border-zinc-700 rounded-2xl">
                    <Bookmark className="w-9 h-9 mx-auto text-ink-muted mb-2" />
                    <p className="text-sm text-ink-muted mb-3">
                      You haven&apos;t saved any articles yet.
                    </p>
                    <Link href="/" className="text-sm font-semibold text-brand hover:underline">
                      Explore latest news
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {bookmarks.map((item) => (
                      <motion.div
                        key={item._id}
                        whileHover={{ y: -2 }}
                        className="flex gap-4 p-4 rounded-2xl border border-zinc-200/80 dark:border-zinc-700/70 bg-white/70 dark:bg-zinc-950/40 shadow-sm"
                      >
                        {item.image && (
                          <div className="relative w-24 h-24 rounded-xl overflow-hidden shrink-0">
                            <Image
                              src={item.image}
                              alt={item.name || "Saved news"}
                              fill
                              sizes="96px"
                              className="object-cover"
                            />
                          </div>
                        )}
                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <span className="text-[11px] font-bold uppercase text-brand">
                              {item.category?.name || "News"}
                            </span>
                            <Link
                              href={getArticleUrl(item)}
                              className="font-serif text-base font-bold hover:text-brand line-clamp-2 block mt-0.5"
                            >
                              {item.name}
                            </Link>
                          </div>
                          <div className="flex items-center justify-between text-xs text-ink-muted mt-2">
                            {item.publish_date && (
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                {new Date(item.publish_date).toLocaleDateString("en-IN")}
                              </span>
                            )}
                            <button
                              onClick={() => handleRemoveBookmark(item._id)}
                              aria-label="Remove bookmark"
                              className="p-1.5 rounded-lg text-ink-muted hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "preferences" && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-serif text-2xl font-bold">News &amp; Regional Preferences</h2>
                  <p className="text-sm text-ink-muted mt-1">
                    Personalize your news feed and push notifications by region, category, and
                    topic.
                  </p>
                </div>

                <div>
                  <h3 className="text-sm font-semibold mb-2.5 flex items-center gap-1.5">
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
                          className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all ${
                            selected
                              ? "bg-brand text-white border-brand shadow-sm"
                              : "bg-white/70 dark:bg-zinc-950/40 border-zinc-200 dark:border-zinc-700 hover:border-brand"
                          }`}
                        >
                          {st.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {districts.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <div>
                        <h3 className="text-sm font-semibold">
                          Preferred Districts (Homepage News Area)
                        </h3>
                        <p className="text-xs text-ink-muted">
                          Default is Jalna if no district is selected.
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-brand">
                        {prefs.districts.length} / 3 max
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {districts.map((dist) => {
                        const selected = prefs.districts.includes(dist._id);
                        return (
                          <button
                            key={dist._id}
                            type="button"
                            onClick={() => togglePrefItem("districts", dist._id)}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all ${
                              selected
                                ? "bg-brand text-white border-brand shadow-sm"
                                : "bg-white/70 dark:bg-zinc-950/40 border-zinc-200 dark:border-zinc-700 hover:border-brand"
                            }`}
                          >
                            {dist.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {subDistricts.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold mb-2.5">Preferred Sub-districts</h3>
                    <div className="flex flex-wrap gap-2">
                      {subDistricts.map((sub) => {
                        const selected = prefs.subDistricts.includes(sub._id);
                        return (
                          <button
                            key={sub._id}
                            type="button"
                            onClick={() => togglePrefItem("subDistricts", sub._id)}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all ${
                              selected
                                ? "bg-brand text-white border-brand shadow-sm"
                                : "bg-white/70 dark:bg-zinc-950/40 border-zinc-200 dark:border-zinc-700 hover:border-brand"
                            }`}
                          >
                            {sub.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div>
                  <h3 className="text-sm font-semibold mb-2.5">Preferred Categories</h3>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((cat) => {
                      const selected = prefs.categories.includes(cat._id);
                      return (
                        <button
                          key={cat._id}
                          type="button"
                          onClick={() => togglePrefItem("categories", cat._id)}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all ${
                            selected
                              ? "bg-brand text-white border-brand shadow-sm"
                              : "bg-white/70 dark:bg-zinc-950/40 border-zinc-200 dark:border-zinc-700 hover:border-brand"
                          }`}
                        >
                          {cat.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold mb-2.5">Topics &amp; Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => {
                      const selected = prefs.tags.includes(tag._id);
                      return (
                        <button
                          key={tag._id}
                          type="button"
                          onClick={() => togglePrefItem("tags", tag._id)}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all ${
                            selected
                              ? "bg-brand text-white border-brand shadow-sm"
                              : "bg-white/70 dark:bg-zinc-950/40 border-zinc-200 dark:border-zinc-700 hover:border-brand"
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
                  className="px-6 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-white text-sm font-semibold shadow-[0_8px_20px_rgba(185,28,28,0.25)] disabled:opacity-60"
                >
                  {savingPrefs ? "Saving preferences..." : "Save Preferences"}
                </button>
              </div>
            )}

            {activeTab === "settings" && (
              <div className="space-y-8">
                <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-700/70 bg-white/60 dark:bg-zinc-950/40 p-5">
                  <h2 className="font-serif text-xl font-bold mb-1.5">Push Notifications</h2>
                  <p className="text-sm text-ink-muted mb-4">
                    Receive breaking news and regional updates matching your selected preferences.
                  </p>
                  {push.error && <p className="text-xs text-red-600 mb-3">{push.error}</p>}
                  <div className="flex flex-wrap items-center gap-3">
                    {push.subscribed ? (
                      <button
                        type="button"
                        disabled={push.loading}
                        onClick={push.disablePush}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-zinc-300 dark:border-zinc-700 text-sm font-medium"
                      >
                        <BellOff className="w-4 h-4" />
                        Disable Push Notifications
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={push.loading || !push.supported}
                        onClick={() => push.enablePush(prefs)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand hover:bg-brand-hover text-white text-sm font-semibold disabled:opacity-60"
                      >
                        <Bell className="w-4 h-4" />
                        Enable Push Notifications
                      </button>
                    )}
                    <span className="text-xs text-ink-muted">
                      Status: {push.subscribed ? "Subscribed" : `Permission ${push.permission}`}
                    </span>
                  </div>
                </div>

                <div>
                  <h2 className="font-serif text-xl font-bold mb-4">Change Password</h2>
                  <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-ink-muted mb-1">
                        Current Password
                      </label>
                      <input
                        type="password"
                        value={pwForm.currentPassword}
                        onChange={(e) =>
                          setPwForm({ ...pwForm, currentPassword: e.target.value })
                        }
                        placeholder="Leave blank if you signed up with Google/OTP"
                        className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white/80 dark:bg-zinc-950/60 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-ink-muted mb-1">
                        New Password
                      </label>
                      <input
                        type="password"
                        required
                        minLength={8}
                        value={pwForm.newPassword}
                        onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white/80 dark:bg-zinc-950/60 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-ink-muted mb-1">
                        Confirm New Password
                      </label>
                      <input
                        type="password"
                        required
                        value={pwForm.confirmPassword}
                        onChange={(e) =>
                          setPwForm({ ...pwForm, confirmPassword: e.target.value })
                        }
                        className="w-full px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white/80 dark:bg-zinc-950/60 text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={savingPw}
                      className="px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-hover text-white text-sm font-semibold disabled:opacity-60"
                    >
                      {savingPw ? "Updating..." : "Update Password"}
                    </button>
                  </form>
                </div>

                <div className="rounded-2xl border border-red-200 dark:border-red-900/70 bg-red-50/50 dark:bg-red-950/20 p-5">
                  <h2 className="font-serif text-xl font-bold text-red-600 mb-1.5">
                    Delete Account
                  </h2>
                  <p className="text-sm text-ink-muted mb-4">
                    Permanently delete your reader account, saved bookmarks, and notification
                    preferences.
                  </p>
                  <button
                    type="button"
                    onClick={handleDeleteAccount}
                    className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold"
                  >
                    Delete My Account
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </Container>

      <AvatarUploadModal
        open={avatarModalOpen}
        onClose={() => setAvatarModalOpen(false)}
        onSave={handleAvatarUpload}
        currentImage={avatarSrc}
      />

      <SignOutModal
        open={signOutOpen}
        loading={signingOut}
        onClose={() => setSignOutOpen(false)}
        onConfirm={confirmLogout}
      />

      <ConfirmModal
        open={deleteAccOpen}
        title="Delete Reader Account"
        message="Are you sure you want to permanently delete your reader account and all saved bookmarks? This cannot be undone."
        confirmLabel="Delete Account"
        loading={deletingAcc}
        onConfirm={confirmDeleteAccount}
        onCancel={() => setDeleteAccOpen(false)}
      />
    </div>
  );
}
