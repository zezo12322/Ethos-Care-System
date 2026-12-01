"use client";

import { useEffect, useState } from "react";
import { locationsService } from "@/services/locations.service";
import { LOCATIONS_CACHE_KEY, readCache, writeCache } from "@/lib/offlineCache";
import { LocationRecord } from "@/types/api";

// مراكز بني سويف كما في جدول المواقع — احتياطي لو تعذّر تحميل الجدول
export const DEFAULT_CENTERS = [
  "بني سويف",
  "الواسطى",
  "ناصر",
  "إهناسيا",
  "ببا",
  "سمسطا",
  "الفشن",
];

// أسماء كُتبت قديمًا في ملفات الأسر ولا تطابق جدول المواقع
const LEGACY_CENTERS: Record<string, string> = {
  "بني سويف - المركز": "بني سويف",
  "اهناسيا": "إهناسيا",
};
export const normalizeCenter = (name?: string | null) =>
  LEGACY_CENTERS[name ?? ""] ?? name ?? "";

const centersOf = (rows: LocationRecord[] | null) => {
  const names = (rows ?? [])
    .filter((row) => row.type === "مركز" && row.name)
    .map((row) => row.name);
  return names.length ? names : DEFAULT_CENTERS;
};

/** أسماء المراكز من جدول المواقع (نفس مصدر استمارة الحالة) */
export function useCenters() {
  const [centers, setCenters] = useState(() =>
    centersOf(readCache<LocationRecord[]>(LOCATIONS_CACHE_KEY)),
  );

  useEffect(() => {
    let cancelled = false;
    locationsService
      .getAll()
      .then((rows) => {
        if (cancelled) return;
        writeCache(LOCATIONS_CACHE_KEY, rows);
        setCenters(centersOf(rows));
      })
      .catch(() => {
        // بدون اتصال أو بلا صلاحية: نبقى على الكاش/القائمة الاحتياطية
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return centers;
}
