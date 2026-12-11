"use client";

import React, { useState } from "react";
import {
  ShoppingBag,
  QrCode,
  CalendarCheck,
  Users,
  Settings,
  Store,
  CheckCircle2,
  Clock,
  Sparkles,
} from "lucide-react";

type ModuleKey = "pickup" | "qr" | "reservation" | "waitlist";

interface ModuleConfig {
  key: ModuleKey;
  title: string;
  subtitle: string;
  badge: string;
}

const MODULES: ModuleConfig[] = [
  {
    key: "pickup",
    title: "الطلب والاستلام من الفرع",
    subtitle: "اطلب مسبقاً وتجاوز الطابور عند الوصول للفرع",
    badge: "Click & Collect",
  },
  {
    key: "qr",
    title: "الطلب من الطاولة (QR)",
    subtitle: "امسح رمز الطاولة واطلب مباشرة إلى طاولتك",
    badge: "Dine-in QR",
  },
  {
    key: "reservation",
    title: "حجز الطاولات",
    subtitle: "احجز طاولتك مسبقاً حسب الوقت وعدد الأشخاص",
    badge: "Reservations",
  },
  {
    key: "waitlist",
    title: "قائمة الانتظار الرقمية",
    subtitle: "سجّل دورك عن بُعد وتابع جاهزية طاولتك لحظياً",
    badge: "Digital Waitlist",
  },
];

export default function MujahhazPage() {
  const [activeTab, setActiveTab] = useState<"client" | "merchant">("client");
  const [enabledModules, setEnabledModules] = useState<Record<ModuleKey, boolean>>({
    pickup: true,
    qr: true,
    reservation: true,
    waitlist: true,
  });
  const [selectedAction, setSelectedAction] = useState<string | null>(null);

  const toggleModule = (key: ModuleKey) => {
    setEnabledModules((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const renderIcon = (key: ModuleKey) => {
    switch (key) {
      case "pickup":
        return <ShoppingBag className="w-6 h-6" />;
      case "qr":
        return <QrCode className="w-6 h-6" />;
      case "reservation":
        return <CalendarCheck className="w-6 h-6" />;
      case "waitlist":
        return <Users className="w-6 h-6" />;
    }
  };

  return (
    <div dir="rtl" className="min-h-screen bg-white text-neutral-900">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-neutral-200">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#EA580C] text-white flex items-center justify-center font-bold text-xl shadow-sm">
              مـ
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-extrabold tracking-tight text-neutral-900">
                  مجهّز
                </h1>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-green-50 text-[#16A34A] border border-green-200">
                  نسخة تجريبية MVP
                </span>
              </div>
              <p className="text-xs text-neutral-500">
                منصة الطلب المسبق والاستلام وتجربة الضيافة للمطاعم والمقاهي
              </p>
            </div>
          </div>

          <div className="flex items-center bg-neutral-100 p-1 rounded-xl border border-neutral-200">
            <button
              onClick={() => {
                setActiveTab("client");
                setSelectedAction(null);
              }}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold transition ${
                activeTab === "client"
                  ? "bg-[#EA580C] text-white shadow-xs"
                  : "text-neutral-700 hover:text-neutral-900"
              }`}
            >
              <Store className="w-4 h-4" />
              واجهة العميل
            </button>
            <button
              onClick={() => {
                setActiveTab("merchant");
                setSelectedAction(null);
              }}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold transition ${
                activeTab === "merchant"
                  ? "bg-[#16A34A] text-white shadow-xs"
                  : "text-neutral-700 hover:text-neutral-900"
              }`}
            >
              <Settings className="w-4 h-4" />
              لوحة التاجر
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {activeTab === "client" ? (
          <section className="space-y-6">
            <div className="rounded-3xl bg-gradient-to-l from-[#EA580C] to-orange-500 text-white p-6 md:p-8 shadow-sm">
              <div className="inline-flex items-center gap-1.5 bg-white/15 px-3 py-1 rounded-full text-xs font-medium mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                جاهز للاستلام أو الجلوس فوراً
              </div>
              <h2 className="text-2xl md:text-3xl font-extrabold mb-2">
                أهلاً بك في مجهّز
              </h2>
              <p className="text-sm md:text-base text-orange-50 max-w-2xl">
                اختر الخدمة المتاحة في الفرع الآن: اطلب مسبقاً واستلم بدون انتظار، أو اطلب من طاولتك عبر QR، أو احجز دورك بسهولة.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {MODULES.filter((mod) => enabledModules[mod.key]).map((mod) => (
                <button
                  key={mod.key}
                  onClick={() => setSelectedAction(mod.title)}
                  className="text-right group rounded-2xl border border-neutral-200 hover:border-[#EA580C] bg-white p-5 transition shadow-2xs hover:shadow-md flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-orange-50 text-[#EA580C] group-hover:bg-[#EA580C] group-hover:text-white transition flex items-center justify-center">
                      {renderIcon(mod.key)}
                    </div>
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-neutral-100 text-neutral-600">
                      {mod.badge}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-neutral-900 mb-1">
                      {mod.title}
                    </h3>
                    <p className="text-sm text-neutral-600">{mod.subtitle}</p>
                  </div>
                </button>
              ))}
            </div>

            {selectedAction && (
              <div className="rounded-2xl border border-green-200 bg-green-50/70 p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5 text-[#16A34A] font-semibold text-sm">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>تم اختيار مسار: {selectedAction} — جاهز لربط القائمة والخطوات التفصيلية.</span>
                </div>
                <button
                  onClick={() => setSelectedAction(null)}
                  className="text-xs font-semibold text-neutral-600 hover:text-neutral-900"
                >
                  إغلاق
                </button>
              </div>
            )}
          </section>
        ) : (
          <section className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200 pb-4">
              <div>
                <h2 className="text-xl font-extrabold text-neutral-900">
                  إدارة وحدات الفرع والخدمات
                </h2>
                <p className="text-sm text-neutral-500">
                  فعّل أو عطّل أي خدمة لتنعكس مباشرة في واجهة العميل
                </p>
              </div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#16A34A] bg-green-50 px-3 py-1.5 rounded-full border border-green-200">
                <Clock className="w-4 h-4" />
                حفظ فوري للتجربة
              </div>
            </div>

            <div className="space-y-3">
              {MODULES.map((mod) => {
                const isOn = enabledModules[mod.key];
                return (
                  <div
                    key={mod.key}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-neutral-200 p-4 bg-white"
                  >
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                          isOn
                            ? "bg-orange-50 text-[#EA580C]"
                            : "bg-neutral-100 text-neutral-400"
                        }`}
                      >
                        {renderIcon(mod.key)}
                      </div>
                      <div>
                        <div className="font-bold text-neutral-900">{mod.title}</div>
                        <div className="text-xs text-neutral-500">{mod.subtitle}</div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleModule(mod.key)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                        isOn
                          ? "bg-[#16A34A] text-white"
                          : "bg-neutral-200 text-neutral-600"
                      }`}
                    >
                      {isOn ? "مفعّل" : "معطّل"}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}