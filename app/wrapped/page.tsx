"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useHabits, getTodayDateString } from "@/hooks/useHabits";

const CATEGORIES = [
  { value: "health", label: "Health & Fitness", emoji: "💪", color: "#22c55e" },
  { value: "mind", label: "Mind & Learning", emoji: "🧠", color: "#a78bfa" },
  { value: "lifestyle", label: "Lifestyle", emoji: "✨", color: "#f59e0b" },
  { value: "creativity", label: "Creativity", emoji: "🎨", color: "#ec4899" },
  { value: "social", label: "Social & Wellbeing", emoji: "🤝", color: "#38bdf8" },
  { value: "other", label: "Other", emoji: "📌", color: "#94a3b8" },
];

export default function WrappedPage() {
  const { user, loading: authLoading } = useAuth();
  const { habits, loading: habitsLoading } = useHabits();
  const router = useRouter();
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    if (!authLoading && !user) router.push("/login");
  }, [authLoading, user, router]);

  const stats = useMemo(() => {
    const year = new Date().getFullYear();
    const yearDates = habits.flatMap(habit =>
      habit.completedDates.filter(date => date.startsWith(String(year)))
    );

    const topHabit = [...habits].sort((a, b) =>
      b.completedDates.filter(date => date.startsWith(String(year))).length -
      a.completedDates.filter(date => date.startsWith(String(year))).length
    )[0];

    const categoryCounts = CATEGORIES.map(category => ({
      ...category,
      count: habits
        .filter(habit => (habit.category || "other") === category.value)
        .reduce((sum, habit) => sum + habit.completedDates.filter(date => date.startsWith(String(year))).length, 0),
    })).sort((a, b) => b.count - a.count);

    const topCategory = categoryCounts[0];
    const longestStreak = Math.max(...habits.map(habit => habit.longestStreak), 0);
    const today = getTodayDateString();
    const completedToday = habits.filter(habit => habit.completedDates.includes(today)).length;

    const uniqueDays = new Set(yearDates).size;
    const monthCounts = Array.from({ length: 12 }, (_, month) =>
      yearDates.filter(date => Number(date.slice(5, 7)) === month + 1).length
    );
    const topMonthIndex = monthCounts.indexOf(Math.max(...monthCounts));

    const weekdayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const weekdayCounts = Array.from({ length: 7 }, () => 0);
    yearDates.forEach(date => {
      const [y, m, d] = date.split("-").map(Number);
      weekdayCounts[new Date(y, m - 1, d).getDay()]++;
    });
    const topWeekdayIndex = weekdayCounts.indexOf(Math.max(...weekdayCounts));

    return {
      year,
      totalCheckIns: yearDates.length,
      topHabit,
      topCategory,
      longestStreak,
      completedToday,
      uniqueDays,
      topMonth: monthCounts[topMonthIndex] ? new Date(year, topMonthIndex).toLocaleDateString("en-US", { month: "long" }) : "No month yet",
      topWeekday: yearDates.length ? weekdayNames[topWeekdayIndex] : "A fresh week",
    };
  }, [habits]);

  if (authLoading || habitsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#16051f]">
        <div className="h-12 w-12 animate-spin rounded-full border-t-2 border-b-2 border-pink-400" />
      </div>
    );
  }

  if (!user) return null;

  const slides = [
    {
      eyebrow: `${stats.year} • YOUR YEAR IN HABITS`,
      title: "This is your year, by the numbers.",
      content: (
        <div className="text-center">
          <div className="text-[clamp(5rem,18vw,10rem)] font-black leading-none tracking-tighter text-white">{stats.totalCheckIns}</div>
          <p className="mt-4 text-xl font-bold text-white/70">check-ins logged</p>
        </div>
      ),
      bg: "bg-[radial-gradient(circle_at_20%_20%,#f472b6_0%,transparent_35%),linear-gradient(135deg,#7c3aed,#ec4899_55%,#fb923c)]",
    },
    {
      eyebrow: "YOUR MOST-PLAYED HABIT",
      title: stats.topHabit ? stats.topHabit.name : "Your first habit is waiting",
      content: (
        <div className="text-center">
          <div
            className="mx-auto mb-6 flex h-40 w-40 items-center justify-center rounded-[2rem] text-7xl shadow-2xl"
            style={{ backgroundColor: stats.topHabit?.color || "#8b5cf6", transform: "rotate(-4deg)" }}
          >
            {stats.topHabit?.icon === "book" ? "📖" : stats.topHabit?.icon === "dumbbell" ? "💪" : "✨"}
          </div>
          <p className="text-2xl font-black text-white">
            {stats.topHabit
              ? `${stats.topHabit.completedDates.filter(date => date.startsWith(String(stats.year))).length} times this year`
              : "Create a habit and start the story"}
          </p>
        </div>
      ),
      bg: "bg-[radial-gradient(circle_at_80%_20%,#22d3ee_0%,transparent_30%),linear-gradient(145deg,#2563eb,#7c3aed_60%,#db2777)]",
    },
    {
      eyebrow: "YOUR SIGNATURE CATEGORY",
      title: stats.topCategory?.count ? stats.topCategory.label : "A year of possibilities",
      content: (
        <div className="text-center">
          <div className="text-8xl drop-shadow-xl">{stats.topCategory?.count ? stats.topCategory.emoji : "🌱"}</div>
          <p className="mt-6 text-2xl font-black text-white">
            {stats.topCategory?.count ? `${stats.topCategory.count} check-ins in this category` : "No check-ins yet—your journey starts today"}
          </p>
        </div>
      ),
      bg: "bg-[radial-gradient(circle_at_30%_80%,#fde047_0%,transparent_30%),linear-gradient(145deg,#059669,#14b8a6_55%,#3b82f6)]",
    },
    {
      eyebrow: "WHEN YOU SHOWED UP",
      title: "Consistency has a rhythm.",
      content: (
        <div className="grid w-full max-w-md grid-cols-2 gap-3">
          <div className="rounded-3xl border border-white/20 bg-white/10 p-6 backdrop-blur-xl">
            <p className="text-sm font-bold text-white/60">TOP MONTH</p>
            <p className="mt-2 text-2xl font-black text-white">{stats.topMonth}</p>
          </div>
          <div className="rounded-3xl border border-white/20 bg-white/10 p-6 backdrop-blur-xl">
            <p className="text-sm font-bold text-white/60">TOP DAY</p>
            <p className="mt-2 text-2xl font-black text-white">{stats.topWeekday}</p>
          </div>
          <div className="col-span-2 rounded-3xl border border-white/20 bg-white/10 p-6 backdrop-blur-xl">
            <p className="text-sm font-bold text-white/60">BEST STREAK</p>
            <p className="mt-1 text-5xl font-black text-white">{stats.longestStreak} <span className="text-lg">days</span></p>
          </div>
        </div>
      ),
      bg: "bg-[radial-gradient(circle_at_80%_80%,#fb7185_0%,transparent_32%),linear-gradient(145deg,#1e1b4b,#581c87_55%,#be185d)]",
    },
    {
      eyebrow: "THE FINAL COUNT",
      title: "You did more than you think.",
      content: (
        <div className="text-center">
          <p className="text-7xl font-black text-white">{stats.uniqueDays}</p>
          <p className="mt-3 text-xl font-bold text-white/70">days with at least one win</p>
          <div className="mx-auto mt-8 rounded-full border border-white/20 bg-white/10 px-6 py-3 text-lg font-black text-white">
            Today: {stats.completedToday}/{habits.length} complete
          </div>
        </div>
      ),
      bg: "bg-[radial-gradient(circle_at_50%_20%,#facc15_0%,transparent_25%),linear-gradient(135deg,#be123c,#c2410c_55%,#7e22ce)]",
    },
  ];

  const current = slides[slide];
  const next = () => setSlide(value => Math.min(value + 1, slides.length - 1));
  const previous = () => setSlide(value => Math.max(value - 1, 0));

  return (
    <main className={`relative min-h-[100dvh] overflow-hidden ${current.bg} text-white transition-all duration-700`}>
      <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)", backgroundSize: "28px 28px" }} />

      <header className="relative z-10 mx-auto flex max-w-5xl items-center justify-between px-5 py-5">
        <Link href="/" className="flex items-center gap-2 rounded-full border border-white/20 bg-black/10 px-4 py-2 text-sm font-bold backdrop-blur-xl transition hover:bg-black/20">
          ← Back
        </Link>
        <span className="rounded-full border border-white/20 bg-black/10 px-4 py-2 text-sm font-bold backdrop-blur-xl">Jacked {stats.year}</span>
      </header>

      <section className="relative z-10 mx-auto flex min-h-[calc(100dvh-88px)] max-w-5xl flex-col items-center justify-center px-5 pb-16 text-center">
        <p className="mb-4 text-xs font-black tracking-[0.24em] text-white/65">{current.eyebrow}</p>
        <h1 className="mb-10 max-w-3xl text-[clamp(2.2rem,7vw,5.5rem)] font-black leading-[0.95] tracking-tight">{current.title}</h1>
        {current.content}

        <div className="mt-12 flex items-center gap-3">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => setSlide(index)}
              aria-label={`Go to slide ${index + 1}`}
              className={`h-2 rounded-full transition-all ${index === slide ? "w-10 bg-white" : "w-2 bg-white/35 hover:bg-white/60"}`}
            />
          ))}
        </div>

        <div className="mt-6 flex gap-3">
          <button onClick={previous} disabled={slide === 0} className="rounded-full border border-white/25 bg-black/10 px-5 py-3 font-bold backdrop-blur-xl disabled:opacity-30">Previous</button>
          {slide < slides.length - 1 ? (
            <button onClick={next} className="rounded-full bg-white px-6 py-3 font-black text-slate-950 shadow-xl">Next</button>
          ) : (
            <Link href="/" className="rounded-full bg-white px-6 py-3 font-black text-slate-950 shadow-xl">Finish</Link>
          )}
        </div>
      </section>
    </main>
  );
}
