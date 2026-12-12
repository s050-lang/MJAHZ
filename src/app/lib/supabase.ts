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

      if (error