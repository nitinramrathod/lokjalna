"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Calendar, Loader2, MapPin } from "lucide-react";
import Container from "@/components/ui/Container";
import { getStates, getDistricts, getSubDistricts } from "@/utils/services/location.services";
import { getNews } from "@/utils/services/news.services";
import { getArticleUrl } from "@/components/news/NewsCard";

export default function RegionalNewsExplorer({ initialItems = [] }) {
  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [subDistricts, setSubDistricts] = useState([]);

  const [selectedState, setSelectedState] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedSubDistrict, setSelectedSubDistrict] = useState("");

  const [items, setItems] = useState(initialItems);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getStates().then(setStates).catch(() => {});
  }, []);

  const handleStateChange = async (stateId) => {
    setSelectedState(stateId);
    setSelectedDistrict("");
    setSelectedSubDistrict("");
    setSubDistricts([]);
    if (stateId) {
      const dists = await getDistricts(stateId).catch(() => []);
      setDistricts(dists);
    } else {
      setDistricts([]);
    }
    fetchFiltered({ state: stateId });
  };

  const handleDistrictChange = async (districtId) => {
    setSelectedDistrict(districtId);
    setSelectedSubDistrict("");
    if (districtId) {
      const subs = await getSubDistricts(districtId).catch(() => []);
      setSubDistricts(subs);
    } else {
      setSubDistricts([]);
    }
    fetchFiltered({ state: selectedState, district: districtId });
  };

  const handleSubDistrictChange = (subDistrictId) => {
    setSelectedSubDistrict(subDistrictId);
    fetchFiltered({
      state: selectedState,
      district: selectedDistrict,
      subDistrict: subDistrictId,
    });
  };

  const fetchFiltered = async ({ state, district, subDistrict }) => {
    if (!state && !district && !subDistrict) {
      setItems(initialItems);
      return;
    }
    setLoading(true);
    try {
      const res = await getNews({ state, district, subDistrict, limit: 6 });
      setItems(res?.data || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-12 bg-paper border-t border-rule">
      <Container>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8 pb-4 border-b border-rule">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-brand inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" /> Regional Coverage
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink mt-1">
              State &amp; District News
            </h2>
            <p className="text-sm text-ink-muted mt-1">
              Filter stories by State, District, and Taluka / Sub-district
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <select
              aria-label="Filter by State"
              value={selectedState}
              onChange={(e) => handleStateChange(e.target.value)}
              className="px-3 py-2 rounded-lg border border-rule bg-paper-card text-xs font-medium min-w-[140px]"
            >
              <option value="">All States</option>
              {states.map((st) => (
                <option key={st._id} value={st._id}>
                  {st.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by District"
              value={selectedDistrict}
              disabled={!selectedState}
              onChange={(e) => handleDistrictChange(e.target.value)}
              className="px-3 py-2 rounded-lg border border-rule bg-paper-card text-xs font-medium min-w-[140px] disabled:opacity-50"
            >
              <option value="">All Districts</option>
              {districts.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by Sub-district"
              value={selectedSubDistrict}
              disabled={!selectedDistrict}
              onChange={(e) => handleSubDistrictChange(e.target.value)}
              className="px-3 py-2 rounded-lg border border-rule bg-paper-card text-xs font-medium min-w-[140px] disabled:opacity-50"
            >
              <option value="">All Sub-districts</option>
              {subDistricts.map((sd) => (
                <option key={sd._id} value={sd._id}>
                  {sd.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="py-12 flex items-center justify-center gap-2 text-sm text-ink-muted">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading regional stories...
          </div>
        ) : items.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-rule rounded-xl">
            <p className="text-sm text-ink-muted">
              No stories published for this region yet. Try selecting a broader location.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.slice(0, 6).map((item) => (
              <article
                key={item._id}
                className="group rounded-xl border border-rule bg-paper-card overflow-hidden flex flex-col"
              >
                {item.image && (
                  <Link href={getArticleUrl(item)} className="relative block aspect-[16/9] overflow-hidden">
                    <Image
                      src={item.image}
                      alt={item.name || "Regional news"}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </Link>
                )}
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] mb-1.5">
                      <span className="font-bold uppercase text-brand">
                        {item.category?.name || "Regional"}
                      </span>
                      {(item.district?.name || item.location) && (
                        <span className="text-ink-muted inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {item.district?.name || item.location}
                        </span>
                      )}
                    </div>
                    <Link href={getArticleUrl(item)}>
                      <h3 className="font-serif text-lg font-bold text-ink group-hover:text-brand line-clamp-2">
                        {item.name}
                      </h3>
                    </Link>
                  </div>
                  {item.publish_date && (
                    <div className="mt-3 text-xs text-ink-muted inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(item.publish_date).toLocaleDateString("en-IN")}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
