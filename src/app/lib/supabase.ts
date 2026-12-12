"use client";

import React, { useEffect, useState } from "react";
import {
  ShoppingBag,
  QrCode,
  CalendarCheck,
  Users,
  Settings,
  Store,
  PlusCircle,
  UserPlus,
  LogOut,
  MapPin,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

interface Restaurant {
  id: string;
  name: string;
  district: string;
  cuisine_type: string;
  pickup_enabled: boolean;
  qr_enabled: boolean;
  reservation_enabled: boolean;
  waitlist_enabled: boolean;
}

interface CustomerProfile {
  id: string;
  full_name: string;
  phone: string | null;
  preferred_district: string | null;
}

export default function MujahhazPage() {
  const [activeTab, setActiveTab] = useState<"client" | "merchant">("client");
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string>("");
  const [loadingRestaurants, setLoadingRestaurants] = useState<boolean>(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [restName, setRestName] = useState("");
  const [restDistrict, setRestDistrict] = useState("الطائف - الحوية");
  const [restCuisine, setRestCuisine] = useState("مطعم ومقهى");
  const [pickupEnabled, setPickupEnabled] = useState(true);
  const [qrEnabled, setQrEnabled] = useState(true);
  const [reservationEnabled, setReservationEnabled] = useState(true);
  const [waitlistEnabled, setWaitlistEnabled] = useState(true);
  const [savingRestaurant, setSavingRestaurant] = useState(false);

  const [authMode, setAuthMode] = useState<"signup" | "login">("signup");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [profile, setProfile] = useState<CustomerProfile | null>(null);

  const loadRestaurants = async () => {
    setLoadingRestaurants(true);
    const { data, error } = await supabase
      .from("restaurants")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setRestaurants(data);
      if (data.length > 0 && !selectedRestaurantId) {
        setSelectedRestaurantId(data[0].id);
      }
    }
    setLoadingRestaurants(false);
  };

  const loadCurrentUser = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      setUserEmail(user.email ?? null);
      const { data: profileData } = await supabase
        .from("customer_profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (profileData) {
        setProfile(profileData);
      }
    } else {
      setUserEmail(null);
      setProfile(null);
    }
  };

  useEffect(() => {
    loadRestaurants();
    loadCurrentUser();
  }, []);

  const handleAddRestaurant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!restName.trim()) return;

    setSavingRestaurant(true);
    setStatusMessage(null);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data, error } = await supabase
      .from("restaurants")
      .insert({
        owner_id: user?.id ?? null,
        name: restName.trim(),
        district: restDistrict.trim() || "الطائف",
        cuisine_type: restCuisine.trim() || "مطعم ومقهى",
        pickup_enabled: pickupEnabled,
        qr_enabled: qrEnabled,
        reservation_enabled: reservationEnabled,
        waitlist_enabled: waitlistEnabled,
      })
      .select()
      .single();

    setSavingRestaurant(false);

    if (error) {
      setStatusMessage(`تعذر إضافة المطعم: ${error.message}`);
      return;
    }

    if (data) {
      setRestaurants((prev) => [data, ...prev]);
      setSelectedRestaurantId(data.id);
      setRestName("");
      setStatusMessage(`تمت إضافة «${data.name}» وحفظه في قاعدة البيانات.`);
    }
  };

  const handleToggleRestaurantModule = async (
    restaurant: Restaurant,
    field:
      | "pickup_enabled"
      | "qr_enabled"
      | "reservation_enabled"
      | "waitlist_enabled"
  ) => {
    const nextValue = !restaurant[field];
    const { error } = await supabase
      .from("restaurants")
      .update({ [field]: nextValue })
      .eq("id", restaurant.id);

    if (!error) {
      setRestaurants((prev) =>
        prev.map((item) =>
          item.id === restaurant.id ? { ...item, [field]: nextValue } : item
        )
      );
    }
  };

  const handleCustomerAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setStatusMessage(null);

    if (authMode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      });

      if (error) {
        setAuthLoading(false);
        setStatusMessage(`فشل إنشاء حساب العميل: ${error.message}`);
        return;
      }

      if (data.user) {
        const { error: profileError } = await supabase
          .from("customer_profiles")
          .upsert({
            id: data.user.id,
            full_name: fullName.trim() || "عميل مجهّز",
            phone: phone.trim() || null,
            preferred_district: "الطائف",
          });

        if (profileError) {
          setStatusMessage(
            `تم إنشاء الحساب، لكن تعذر حفظ الملف الشخصي: ${profileError.message}`
          );
        } else {
          setStatusMessage(
            "تم تسجيل حساب العميل بنجاح. إذا كان تفعيل البريد مفعّلاً في Supabase، راجع بريدك لتأكيد الحساب."
          );
        }
        await loadCurrentUser();
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setAuthLoading(false);
        setStatusMessage(`تعذر تسجيل الدخول: ${error.message}`);
        return;
      }

      await loadCurrentUser();
      setStatusMessage("تم تسجيل دخولك بنجاح.");
    }

    setAuthLoading(false);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUserEmail(null);
    setProfile(null);
    setStatusMessage("تم تسجيل الخروج.");
  };

  const activeRestaurant =
    restaurants.find((r) => r.id === selectedRestaurantId) || restaurants[0] || null;

  return (
    <div dir="rtl" className="min-h-screen bg-white text-neutral-900">
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-neutral-200">
        <div className="max-w-5xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#EA580C] text-white flex items-center justify-center font-bold text-xl">
              مـ
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-neutral-900">مجهّز</h1>
              <p className="text-xs text-neutral-500">
                منصة الطلب المسبق والاستلام وتجربة الضيافة — مرتبطة بقاعدة البيانات
              </p>
            </div>
          </div>

          <div className="flex items-center bg-neutral-100 p-1 rounded-xl border border-neutral-200">
            <button
              onClick={() => setActiveTab("client")}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold transition ${
                activeTab === "client"
                  ? "bg-[#EA580C] text-white"
                  : "text-neutral-700 hover:text-neutral-900"
              }`}
            >
              <Store className="w-4 h-4" />
              واجهة العميل
            </button>
            <button
              onClick={() => setActiveTab("merchant")}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold transition ${
                activeTab === "merchant"
                  ? "bg-[#16A34A] text-white"
                  : "text-neutral-700 hover:text-neutral-900"
              }`}
            >
              <Settings className="w-4 h-4" />
              إضافة وإدارة المطاعم
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        {statusMessage && (
          <div className="rounded-2xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-semibold text-[#16A34A]">
            {statusMessage}
          </div>
        )}

        {activeTab === "client" ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <section className="lg:col-span-1 rounded-2xl border border-neutral-200 p-5 space-y-4 bg-white">
              <div className="flex items-center gap-2 text-[#EA580C] font-bold">
                <UserPlus className="w-5 h-5" />
                <h2>حساب العميل</h2>
              </div>

              {userEmail ? (
                <div className="space-y-3 rounded-xl bg-neutral-50 p-4 border border-neutral-200">
                  <p className="text-sm font-bold text-neutral-900">
                    {profile?.full_name || "عميل مسجّل"}
                  </p>
                  <p className="text-xs text-neutral-600">{userEmail}</p>
                  {profile?.phone && (
                    <p className="text-xs text-neutral-600">الجوال: {profile.phone}</p>
                  )}
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 hover:underline pt-1"
                  >
                    <LogOut className="w-4 h-4" />
                    تسجيل الخروج
                  </button>
                </div>
              ) : (
                <form onSubmit={handleCustomerAuth} className="space-y-3">
                  <div className="flex rounded-xl bg-neutral-100 p-1 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setAuthMode("signup")}
                      className={`flex-1 py-2 rounded-lg ${
                        authMode === "signup"
                          ? "bg-[#EA580C] text-white"
                          : "text-neutral-600"
                      }`}
                    >
                      تسجيل عميل جديد
                    </button>
                    <button
                      type="button"
                      onClick={() => setAuthMode("login")}
                      className={`flex-1 py-2 rounded-lg ${
                        authMode === "login"
                          ? "bg-[#16A34A] text-white"
                          : "text-neutral-600"
                      }`}
                    >
                      دخول
                    </button>
                  </div>

                  {authMode === "signup" && (
                    <>
                      <input
                        type="text"
                        required
                        placeholder="الاسم الكامل"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                      />
                      <input
                        type="tel"
                        placeholder="رقم الجوال (اختياري)"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                      />
                    </>
                  )}

                  <input
                    type="email"
                    required
                    placeholder="البريد الإلكتروني"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="كلمة المرور (6 أحرف فأكثر)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
                  />

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full rounded-xl bg-[#EA580C] text-white py-2.5 text-sm font-bold hover:opacity-95 disabled:opacity-50"
                  >
                    {authLoading
                      ? "جاري التنفيذ..."
                      : authMode === "signup"
                      ? "إنشاء حساب العميل"
                      : "تسجيل الدخول"}
                  </button>
                </form>
              )}
            </section>

            <section className="lg:col-span-2 space-y-5">
              <div className="rounded-2xl border border-neutral-200 p-5 bg-white space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-lg font-extrabold text-neutral-900">
                    المطاعم المتاحة في قاعدة البيانات
                  </h2>
                  <span className="text-xs font-bold text-[#16A34A] bg-green-50 px-3 py-1 rounded-full">
                    {restaurants.length} مطعم
                  </span>
                </div>

                {loadingRestaurants ? (
                  <p className="text-sm text-neutral-500">جاري تحميل المطاعم...</p>
                ) : restaurants.length === 0 ? (
                  <div className="rounded-xl bg-neutral-50 border border-dashed border-neutral-300 p-6 text-center space-y-2">
                    <p className="text-sm font-bold text-neutral-800">
                      لا توجد مطاعم مضافة بعد في قاعدة البيانات
                    </p>
                    <p className="text-xs text-neutral-500">
                      انتقل إلى تبويب «إضافة وإدارة المطاعم» لإضافة أول مطعم حقيقي.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {restaurants.map((rest) => {
                      const isSelected = activeRestaurant?.id === rest.id;
                      return (
                        <button
                          key={rest.id}
                          type="button"
                          onClick={() => setSelectedRestaurantId(rest.id)}
                          className={`text-right rounded-2xl border p-4 transition ${
                            isSelected
                              ? "border-[#EA580C] bg-orange-50/40"
                              : "border-neutral-200 hover:border-neutral-300"
                          }`}
                        >
                          <div className="font-extrabold text-neutral-900">
                            {rest.name}
                          </div>
                          <div className="mt-1 flex items-center gap-1 text-xs text-neutral-500">
                            <MapPin className="w-3.5 h-3.5 text-[#EA580C]" />
                            <span>{rest.district}</span>
                            <span>•</span>
                            <span>{rest.cuisine_type}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {activeRestaurant && (
                <div className="rounded-2xl border border-neutral-200 p-5 bg-white space-y-4">
                  <h3 className="text-base font-extrabold text-neutral-900">
                    الخدمات المفعّلة في: {activeRestaurant.name}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {activeRestaurant.pickup_enabled && (
                      <div className="rounded-xl border border-neutral-200 p-4 flex items-center gap-3">
                        <ShoppingBag className="w-5 h-5 text-[#EA580C]" />
                        <span className="text-sm font-bold">الطلب والاستلام من الفرع</span>
                      </div>
                    )}
                    {activeRestaurant.qr_enabled && (
                      <div className="rounded-xl border border-neutral-200 p-4 flex items-center gap-3">
                        <QrCode className="w-5 h-5 text-[#EA580C]" />
                        <span className="text-sm font-bold">الطلب من الطاولة (QR)</span>
                      </div>
                    )}
                    {activeRestaurant.reservation_enabled && (
                      <div className="rounded-xl border border-neutral-200 p-4 flex items-center gap-3">
                        <CalendarCheck className="w-5 h-5 text-[#16A34A]" />
                        <span className="text-sm font-bold">حجز الطاولات</span>
                      </div>
                    )}
                    {activeRestaurant.waitlist_enabled && (
                      <div className="rounded-xl border border-neutral-200 p-4 flex items-center gap-3">
                        <Users className="w-5 h-5 text-[#16A34A]" />
                        <span className="text-sm font-bold">قائمة الانتظار الرقمية</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </section>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={handleAddRestaurant}
              className="rounded-2xl border border-neutral-200 p-5 bg-white space-y-4"
            >
              <div className="flex items-center gap-2 text-[#16A34A] font-bold">
                <PlusCircle className="w-5 h-5" />
                <h2>إضافة مطعم جديد</h2>
              </div>

              <input
                type="text"
                requi
            red
                placeholder="اسم المطعم أو المقهى (مثال: مقهى الهدى)"
                value={restName}
                onChange={(e) => setRestName(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder