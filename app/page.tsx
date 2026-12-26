"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useHabits, getDateString, getTodayDateString } from "@/hooks/useHabits";
import { Habit, HABIT_COLORS, HABIT_ICONS } from "@/types/habit";

// ─── Category definitions ────────────────────────────────────────────────────
export const HABIT_CATEGORIES = [
  { value: "health",      label: "Health & Fitness",   emoji: "💪", color: "#22c55e" },
  { value: "mind",        label: "Mind & Learning",    emoji: "🧠", color: "#a78bfa" },
  { value: "lifestyle",   label: "Lifestyle",          emoji: "✨", color: "#f59e0b" },
  { value: "creativity",  label: "Creativity",         emoji: "🎨", color: "#ec4899" },
  { value: "social",      label: "Social & Wellbeing", emoji: "🤝", color: "#38bdf8" },
  { value: "other",       label: "Other",              emoji: "📌", color: "#94a3b8" },
] as const;

type CategoryValue = typeof HABIT_CATEGORIES[number]["value"];

// ─── Icon component ───────────────────────────────────────────────────────────
const IconComponent = ({ icon, className }: { icon: string; className?: string }) => {
  const icons: Record<string, React.ReactNode> = {
    check:    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>,
    dumbbell: <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16M6 6h12v12H6z" /></svg>,
    book:     <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>,
    water:    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>,
    sleep:    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>,
    walk:     <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7a4 4 0 11-8 0 4 4 0 018 0zM9 14a6 6 0 00-6 6v1h12v-1c0-2.21-3.413-3.628-6-3.628z" /></svg>,
    meditate: <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>,
    code:     <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>,
    music:    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" /></svg>,
    food:     <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>,
    heart:    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>,
    star:     <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" /></svg>,
    sun:     <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v2m0 14v2m9-9h-2M5 12H3m15.364-6.364l-1.414 1.414M7.05 16.95l-1.414 1.414m12.728 0l-1.414-1.414M7.05 7.05L5.636 5.636M12 7a5 5 0 100 10 5 5 0 000-10z" /></svg>,
  };
  return <>{icons[icon] || icons.check}</>;
};

// ─── Category Group component ─────────────────────────────────────────────────
function CategoryGroup({
  category,
  habits,
  today,
  isSyncing,
  onToggle,
  onDelete,
  onEdit,
}: {
  category: typeof HABIT_CATEGORIES[number];
  habits: Habit[];
  today: string;
  isSyncing: boolean;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (habit: Habit) => void;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const completedCount = habits.filter(h => h.completedDates.includes(today)).length;
  const allDone = completedCount === habits.length;

  return (
    <div className="rounded-2xl border border-slate-700/50 overflow-hidden bg-slate-800/30 backdrop-blur-xl">
      {/* Category header */}
      <button
        onClick={() => setCollapsed(c => !c)}
        className="w-full flex items-center gap-3 px-5 py-3.5 hover:bg-slate-700/20 transition-colors"
      >
        {/* colour pill / emoji */}
        <span
          className="w-8 h-8 text-3xl rounded-lg flex items-center justify-center text-base flex-shrink-0"
          style={{ backgroundColor: category.color + "25", border: `1px solid ${category.color}55` }}
        >
          {category.emoji}
        </span>

        <span className="text-white font-semibold flex-1 text-left">{category.label}</span>

        {/* progress badge */}
        <span
          className="text-xs font-bold px-2.5 py-0.5 rounded-full"
          style={{
            backgroundColor: allDone ? category.color + "30" : "rgba(100,116,139,0.2)",
            color: allDone ? category.color : "#94a3b8",
          }}
        >
          {completedCount}/{habits.length}
        </span>

        {/* chevron */}
        <svg
          className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${collapsed ? "-rotate-90" : ""}`}
          fill="none" stroke="currentColor" viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Divider line in category colour */}
      {!collapsed && (
        <div className="h-px mx-5" style={{ backgroundColor: category.color + "40" }} />
      )}

      {/* Habit rows */}
      {!collapsed && (
        <div className="divide-y divide-slate-700/30">
          {habits.map((habit) => {
            const isCompletedToday = habit.completedDates.includes(today);
            return (
              <div
                key={habit.id}
                className="flex items-center gap-4 px-5 py-4 hover:bg-slate-700/10 transition-all duration-150"
              >
                {/* Toggle button */}
                <button
                  onClick={() => onToggle(habit.id)}
                  disabled={isSyncing}
                  className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-200 ${
                    isCompletedToday
                      ? "bg-green-500 text-white shadow-[0_0_12px_rgba(34,197,94,0.5)]"
                      : "bg-slate-700/50 text-slate-400 hover:bg-slate-600/50"
                  }`}
                >
                  {isCompletedToday ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <IconComponent icon={habit.icon} className="w-5 h-5" />
                  )}
                </button>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className={`font-semibold truncate transition-colors ${isCompletedToday ? "text-slate-400 line-through" : "text-white"}`}>
                      {habit.name}
                    </h3>
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: habit.color }} />
                  </div>
                  {habit.description && (
                    <p className="text-slate-400 text-sm truncate">{habit.description}</p>
                  )}
                </div>

                {/* Streak */}
                <div className="text-right flex-shrink-0">
                  <div className="flex items-center gap-1 text-orange-400 justify-end">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
                    </svg>
                    <span className="font-bold text-sm">{habit.currentStreak}</span>
                  </div>
                  <p className="text-slate-300 text-xs">streak</p>
                </div>

                {/* Delete */}
                <button
                  onClick={() => onEdit(habit)}
                  className="p-2 rounded-lg hover:bg-slate-700/20 text-slate-400 hover:text-white transition-colors flex-shrink-0"
                  title="Edit habit"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536M9 11.768l6.768-6.768 3.536 3.536L12.536 15.304H9v-3.536zM7 17h4.536l8.232-8.232a1 1 0 00-1.414-1.414L10.122 15.586A1 1 0 009 16v1z" />
                  </svg>
                </button>
                <button
                  onClick={() => onDelete(habit.id)}
                  className="p-2 rounded-lg hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-colors flex-shrink-0"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────
export default function Dashboard() {
  const { user, loading: authLoading, logout } = useAuth();
  const { habits, loading: habitsLoading, addHabit, deleteHabit, toggleHabitCompletion, updateHabit } = useHabits();
  const router = useRouter();
  const defaultHabitForm = {
    name: "",
    description: "",
    color: HABIT_COLORS[0].value,
    icon: "check",
    category: "other" as CategoryValue,
  };
  const [showModal, setShowModal] = useState(false);
  const [showWrapped, setShowWrapped] = useState(false);
  const [wrappedSlide, setWrappedSlide] = useState(0);
  const [wrappedMuted, setWrappedMuted] = useState(false);
  const wrappedAudioRef = useRef<HTMLAudioElement | null>(null);
  const [newHabit, setNewHabit] = useState(defaultHabitForm);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const today = getTodayDateString();
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  useEffect(() => {
    if (!habitsLoading) setIsInitialLoad(false);
  }, [habitsLoading]);

  useEffect(() => {
    if (!authLoading && !user) router.push("/login");
  }, [user, authLoading, router]);

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  const resetHabitForm = () => {
    setEditingHabit(null);
    setNewHabit(defaultHabitForm);
  };

  const openAddHabit = () => {
    resetHabitForm();
    setShowModal(true);
  };

  const openEditHabit = (habit: Habit) => {
    setEditingHabit(habit);
    setNewHabit({
      name: habit.name,
      description: habit.description || "",
      color: habit.color,
      icon: habit.icon,
      category: (habit.category || "other") as CategoryValue,
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    resetHabitForm();
  };

  const [isSyncing, setIsSyncing] = useState(false);
  const [localHabits, setLocalHabits] = useState<Habit[]>([]);

  useEffect(() => {
    if (!isSyncing) setLocalHabits(habits);
  }, [habits, isSyncing]);

  const habitsToUse = localHabits;

  const triggerCanvasConfetti = () => {
    const canvas = document.createElement("canvas");
    canvas.style.position = "fixed";
    canvas.style.top = "0";
    canvas.style.left = "0";
    canvas.style.width = "100vw";
    canvas.style.height = "100vh";
    canvas.style.pointerEvents = "none";
    canvas.style.zIndex = "9999";
    document.body.appendChild(canvas);

    const overlay = document.createElement("div");
    // overlay.style.position = "fixed";
    // overlay.style.top = "0";
    // overlay.style.left = "0";
    // overlay.style.width = "100vw";
    // overlay.style.height = "100vh";
    // overlay.style.pointerEvents = "none";
    // overlay.style.zIndex = "9998";
    // overlay.style.backgroundColor = "rgba(255,255,255,0)";
    // overlay.style.transition = "opacity 0.25s ease";
    // document.body.appendChild(overlay);

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    // if (!ctx) {
    //   document.body.removeChild(overlay);
    //   return;
    // }

    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.scale(dpr, dpr);

    type Particle = {
      x: number;
      y: number;
      dx: number;
      dy: number;
      size: number;
      rotation: number;
      angularVelocity: number;
      color: string;
      alpha: number;
      life: number;
    };

    const colors = ["#22c55e", "#f59e0b", "#ec4899", "#38bdf8", "#a78bfa", "#ffffff"];
    const particles: Particle[] = Array.from({ length: 120 }, () => ({
      x: window.innerWidth / 2,
      y: window.innerHeight / 3,
      dx: (Math.random() - 0.5) * 12,
      dy: Math.random() * -14 - 4,
      size: Math.random() * 8 + 4,
      rotation: Math.random() * Math.PI * 2,
      angularVelocity: (Math.random() - 0.5) * 0.24,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
      life: Math.random() * 60 + 80,
    }));

    let frame = 0;
    const animate = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      particles.forEach((particle) => {
        particle.x += particle.dx;
        particle.y += particle.dy;
        particle.dy += 0.32;
        particle.rotation += particle.angularVelocity;
        particle.alpha = Math.max(0, 1 - frame / particle.life);

        ctx.save();
        ctx.translate(particle.x, particle.y);
        ctx.rotate(particle.rotation);
        ctx.globalAlpha = particle.alpha;
        ctx.fillStyle = particle.color;
        ctx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size * 1.6);
        ctx.restore();
      });
      frame += 1;
      if (frame < 120) {
        requestAnimationFrame(animate);
      } else {
        document.body.removeChild(canvas);
        if (overlay.parentElement) document.body.removeChild(overlay);
      }
    };

    let flashCount = 0;
    const flashInterval = window.setInterval(() => {
      flashCount += 1;
      overlay.style.backgroundColor = flashCount % 2 === 0 ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0)";
      if (flashCount >= 10) {
        window.clearInterval(flashInterval);
        overlay.style.backgroundColor = "rgba(255,255,255,0)";
        overlay.style.opacity = "0";
        setTimeout(() => {
          if (overlay.parentElement) document.body.removeChild(overlay);
        }, 250);
      }
    }, 75);

    requestAnimationFrame(animate);
  };

  const handleAddHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabit.name.trim()) return;
    setIsSubmitting(true);
    try {
      if (editingHabit) {
        await updateHabit(editingHabit.id, {
          name: newHabit.name.trim(),
          description: newHabit.description || "",
          color: newHabit.color,
          icon: newHabit.icon,
          category: newHabit.category,
        });
      } else {
        await addHabit(newHabit);
      }
      closeModal();
    } catch (error) {
      console.error("Error saving habit:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleHabit = async (habitId: string) => {
    if (isSyncing) return;
    const completedTodayCount = localHabits.filter(h => h.completedDates.includes(today)).length;
    const targetHabit = localHabits.find(h => h.id === habitId);
    if (!targetHabit) return;

    const isCompleting = !targetHabit.completedDates.includes(today);
    const willCompleteFinalHabit = isCompleting && completedTodayCount === localHabits.length - 1;

    setIsSyncing(true);
    setLocalHabits(prev =>
      prev.map(h =>
        h.id === habitId
          ? {
              ...h,
              completedDates: h.completedDates.includes(today)
                ? h.completedDates.filter(d => d !== today)
                : [...h.completedDates, today],
            }
          : h
      )
    );

    await toggleHabitCompletion(habitId, today);
    if (willCompleteFinalHabit) {
      triggerCanvasConfetti();
    }
    setTimeout(() => setIsSyncing(false), 300);
  };

  const handleDeleteHabit = async (habitId: string) => {
    if (confirm("Are you sure you want to delete this habit?")) {
      await deleteHabit(habitId);
    }
  };

  useEffect(() => {
    if (!showWrapped) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        stopWrappedAudio();
        setShowWrapped(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showWrapped]);

  const startWrappedAudio = async (force = false) => {
    if (wrappedMuted && !force) return;

    if (!wrappedAudioRef.current) {
      wrappedAudioRef.current = new Audio("/Talli%20Hua%20Ringtone%20(DjPunjab.is).mp3");
      wrappedAudioRef.current.loop = true;
      wrappedAudioRef.current.volume = 0.65;
    }

    try {
      await wrappedAudioRef.current.play();
    } catch (error) {
      console.warn("Wrapped audio could not start:", error);
    }
  };

  const stopWrappedAudio = () => {
    if (wrappedAudioRef.current) {
      wrappedAudioRef.current.pause();
      wrappedAudioRef.current.currentTime = 0;
      wrappedAudioRef.current = null;
    }
  };

  const closeWrapped = () => {
    stopWrappedAudio();
    setShowWrapped(false);
  };

  if (authLoading || (habitsLoading && isInitialLoad)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-400"></div>
      </div>
    );
  }

  if (!user) return null;

  // Stats
  const totalHabits = habitsToUse.length;
  const completedToday = habitsToUse.filter(h => h.completedDates.includes(today)).length;
  const totalStreaks = habitsToUse.filter(h => h.currentStreak > 0).length;
  const longestStreak = Math.max(...habitsToUse.map(h => h.longestStreak), 0);

  // Group habits by category
  const grouped = HABIT_CATEGORIES.map(cat => ({
    category: cat,
    habits: habitsToUse.filter(h => (h as any).category === cat.value),
  })).filter(g => g.habits.length > 0);

  // Habits without a category go into "Other"
  const uncategorised = habitsToUse.filter(
    h => !HABIT_CATEGORIES.some(c => c.value === (h as any).category)
  );
  if (uncategorised.length > 0) {
    const otherGroup = grouped.find(g => g.category.value === "other");
    if (otherGroup) otherGroup.habits.push(...uncategorised);
    else grouped.push({ category: HABIT_CATEGORIES.find(c => c.value === "other")!, habits: uncategorised });
  }

  // Wrapped statistics
  const wrappedYear = new Date().getFullYear();
  const yearDates = habitsToUse.flatMap(habit =>
    habit.completedDates.filter(date => date.startsWith(String(wrappedYear)))
  );
  const wrappedTopHabit = [...habitsToUse].sort((a, b) => {
    const aCount = a.completedDates.filter(date => date.startsWith(String(wrappedYear))).length;
    const bCount = b.completedDates.filter(date => date.startsWith(String(wrappedYear))).length;
    return bCount - aCount;
  })[0];
  const wrappedTopCategory = HABIT_CATEGORIES.map(category => ({
    ...category,
    count: habitsToUse
      .filter(habit => (habit.category || "other") === category.value)
      .reduce((sum, habit) => sum + habit.completedDates.filter(date => date.startsWith(String(wrappedYear))).length, 0),
  })).sort((a, b) => b.count - a.count)[0];
  const monthCounts = Array.from({ length: 12 }, (_, month) =>
    yearDates.filter(date => Number(date.slice(5, 7)) === month + 1).length
  );
  const topMonthIndex = monthCounts.indexOf(Math.max(...monthCounts));
  const topMonth = monthCounts[topMonthIndex]
    ? new Date(wrappedYear, topMonthIndex).toLocaleDateString("en-US", { month: "long" })
    : "No month yet";
  const weekdayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const weekdayCounts = Array.from({ length: 7 }, () => 0);
  yearDates.forEach(date => {
    const [year, month, day] = date.split("-").map(Number);
    weekdayCounts[new Date(year, month - 1, day).getDay()]++;
  });
  const topWeekdayIndex = weekdayCounts.indexOf(Math.max(...weekdayCounts));
  const topWeekday = yearDates.length ? weekdayNames[topWeekdayIndex] : "A fresh week";

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-300 via-rose-400 to-pink-500">
      {/* Header */}
      <header className="border-b border-slate-700/50 bg-slate-800/30 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center">
              <img src="/cute-bee-design.png" alt="" />
            </div>
            <h1 className="text-xl font-bold text-white">
              Tracker<span className="text-yellow-400">Jacker</span>
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => {
                setWrappedSlide(0);
                setShowWrapped(true);
                void startWrappedAudio();
              }}
              className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-sm font-bold text-white backdrop-blur-xl transition-all hover:scale-[1.03] hover:bg-white/20"
            >
              <span aria-hidden="true">✨</span>
              <span className="hidden sm:inline">My Wrapped</span>
            </button>
            <div className="flex items-center gap-3">
              {user.photoURL && (
                <img src={user.photoURL} alt={user.displayName || "User"} className="w-8 h-8 rounded-full" />
              )}
              <span className="text-slate-300 text-sm hidden sm:block">{user.displayName}</span>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 rounded-lg hover:bg-slate-700/50 text-slate-400 hover:text-white transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Habits", value: totalHabits, color: "purple", icon: "📝" },
            { label: "Completed Today", value: `${completedToday}/${totalHabits}`, color: "green", icon: "✔️" },
            { label: "Active Streaks", value: totalStreaks, color: "orange", icon: "🔥" },
            { label: "Best Streak", value: longestStreak, color: "yellow", icon: "⭐️" },
          ].map(({ label, value, color, icon }) => (
            <div key={label} className="bg-slate-800/40 backdrop-blur-xl rounded-2xl p-5 border border-slate-700/50">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl bg-${color}-500/20 flex items-center justify-center`}>
                  <div className="text-3xl">{icon}</div>
                </div>
                <div>
                  <p className="text-white text-sm font-bold">{label}</p>
                  <p className="text-2xl font-bold text-white">{value}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Habits Section header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-white">My Habits</h2>
          <button
            onClick={openAddHabit}
            className="flex items-center gap-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-medium py-2.5 px-5 rounded-xl transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Add Habit</span>
          </button>
        </div>

        {/* Monthly Calendar */}
        <div className="bg-slate-800/40 backdrop-blur-xl rounded-2xl p-6 border border-slate-700/50 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-white">Activity Calendar</h3>
            <div className="flex items-center gap-2">
              <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))} className="p-2 rounded-lg hover:bg-slate-700/50 text-slate-400 hover:text-white transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
              </button>
              <span className="text-white font-medium min-w-[120px] text-center">
                {currentMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
              </span>
              <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))} className="p-2 rounded-lg hover:bg-slate-700/50 text-slate-400 hover:text-white transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              </button>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d => (
              <div key={d} className="text-center text-slate-400 text-sm font-medium py-2">{d}</div>
            ))}
            {(() => {
              const year = currentMonth.getFullYear(), month = currentMonth.getMonth();
              const firstDay = new Date(year, month, 1);
              const totalDays = new Date(year, month + 1, 0).getDate();
              const days = [];
              for (let i = 0; i < firstDay.getDay(); i++) days.push(<div key={`e-${i}`} className="h-10" />);
              for (let day = 1; day <= totalDays; day++) {
                const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                const isToday = dateStr === today;
                const activeCount = habitsToUse.filter(h => getDateString(h.createdAt) <= dateStr).length;
                const completedCount = habitsToUse.filter(h => h.completedDates.includes(dateStr)).length;
                const rate = activeCount > 0 ? completedCount / activeCount : 0;
                let bgClass = "bg-slate-700/40", borderClass = "border-slate-600", shadowClass = "", animClass = "";
                if (rate === 1 && totalHabits > 0) { bgClass = "bg-green-400"; borderClass = "border-green-300"; shadowClass = "shadow-[0_0_14px_rgba(74,222,128,1),0_0_24px_rgba(74,222,128,0.8)]"; animClass = "animate-[glow_1.8s_ease-in-out_infinite]"; }
                else if (rate >= 0.5) { bgClass = "bg-green-400/60"; borderClass = "border-green-400/60"; shadowClass = "shadow-[0_0_10px_rgba(74,222,128,0.6)]"; }
                else if (rate > 0) { bgClass = "bg-green-400/30"; borderClass = "border-green-400/40"; shadowClass = "shadow-[0_0_6px_rgba(74,222,128,0.4)]"; }
                days.push(
                  <div key={day} className={`h-10 rounded-lg border ${bgClass} ${borderClass} ${shadowClass} ${animClass} flex items-center justify-center text-sm font-medium transition-all duration-300 hover:scale-105 active:scale-95`} title={`${dateStr}: ${completedCount}/${activeCount}`}>
                    <span className={isToday ? "text-white" : "text-slate-300"}>{day}</span>
                  </div>
                );
              }
              return days;
            })()}
          </div>
          <div className="flex items-center justify-center gap-6 mt-6 pt-4 border-t border-slate-700/50">
            {[
              { bg: "bg-slate-700/40 border-slate-600", label: "No activity" },
              { bg: "bg-green-400/30 border-green-400/40 shadow-[0_0_6px_rgba(74,222,128,0.4)]", label: "Partial" },
              { bg: "bg-green-400/60 border-green-400/60 shadow-[0_0_10px_rgba(74,222,128,0.6)]", label: "Half" },
              { bg: "bg-green-400 border-green-300 animate-[glow_1.8s_ease-in-out_infinite]", label: "Complete" },
            ].map(({ bg, label }) => (
              <div key={label} className="flex items-center gap-2">
                <div className={`w-4 h-4 rounded border ${bg}`} />
                <span className="text-white text-sm">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Habits grouped by category */}
        {habitsToUse.length === 0 ? (
          <div className="bg-slate-800/40 backdrop-blur-xl rounded-2xl p-12 border border-slate-700/50 text-center">
            <div className="w-16 h-16 rounded-2xl bg-slate-700/50 flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">No habits yet</h3>
            <p className="text-slate-400 mb-6">Start building powerful habits today!</p>
            <button
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-medium py-2.5 px-5 rounded-xl transition-all duration-200"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span>Create your first habit</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {grouped.map(({ category, habits: catHabits }) => (
              <CategoryGroup
                key={category.value}
                category={category}
                habits={catHabits}
                today={today}
                isSyncing={isSyncing}
                onToggle={handleToggleHabit}
                onDelete={handleDeleteHabit}
                onEdit={openEditHabit}
              />
            ))}
          </div>
        )}
      </main>

      {/* Wrapped Popup */}
      {showWrapped && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6" role="dialog" aria-modal="true" aria-label="My Wrapped">
          <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-md" onClick={closeWrapped} />
          <div className="relative flex h-[min(720px,calc(100dvh-24px))] w-full max-w-4xl flex-col overflow-hidden rounded-[2rem] border border-white/20 bg-gradient-to-br from-violet-700 via-fuchsia-600 to-orange-400 text-white shadow-2xl">
            <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)", backgroundSize: "26px 26px" }} />

            <div className="relative z-10 flex items-center justify-between px-5 py-4 sm:px-7">
              <span className="rounded-full border border-white/20 bg-black/10 px-4 py-2 text-xs font-black tracking-wider backdrop-blur-xl">JACKED {wrappedYear}</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    if (wrappedMuted) {
                      setWrappedMuted(false);
                      void startWrappedAudio(true);
                    } else {
                      setWrappedMuted(true);
                      stopWrappedAudio();
                    }
                  }}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/10 text-lg backdrop-blur-xl transition hover:bg-white/20"
                  aria-label={wrappedMuted ? "Turn sound on" : "Mute sound"}
                >
                  {wrappedMuted ? "🔇" : "🔊"}
                </button>
                <button
                  onClick={closeWrapped}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/10 text-xl font-bold backdrop-blur-xl transition hover:bg-white/20"
                  aria-label="Close My Wrapped"
                >
                  ×
                </button>
              </div>
            </div>

            <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 pb-6 text-center sm:px-12">
              {wrappedSlide === 0 && (
                <div>
                  <p className="mb-4 text-xs font-black tracking-[0.24em] text-white/70">YOUR YEAR IN HABITS</p>
                  <p className="text-[clamp(5rem,16vw,9rem)] font-black leading-none tracking-tighter">{yearDates.length}</p>
                  <p className="mt-4 text-xl font-bold text-white/75">check-ins logged</p>
                </div>
              )}

              {wrappedSlide === 1 && (
                <div>
                  <p className="mb-4 text-xs font-black tracking-[0.24em] text-white/70">YOUR MOST-PLAYED HABIT</p>
                  <h2 className="max-w-xl text-[clamp(2.4rem,7vw,5.5rem)] font-black leading-[0.95]">{wrappedTopHabit?.name || "Your first habit is waiting"}</h2>
                  <p className="mt-7 text-xl font-bold text-white/75">
                    {wrappedTopHabit
                      ? `${wrappedTopHabit.completedDates.filter(date => date.startsWith(String(wrappedYear))).length} times this year`
                      : "Start a habit to begin the story"}
                  </p>
                </div>
              )}

              {wrappedSlide === 2 && (
                <div>
                  <p className="mb-4 text-xs font-black tracking-[0.24em] text-white/70">YOUR SIGNATURE CATEGORY</p>
                  <div className="text-8xl">{wrappedTopCategory?.count ? wrappedTopCategory.emoji : "🌱"}</div>
                  <h2 className="mt-5 text-[clamp(2.2rem,6vw,4.5rem)] font-black leading-none">{wrappedTopCategory?.count ? wrappedTopCategory.label : "A year of possibilities"}</h2>
                </div>
              )}

              {wrappedSlide === 3 && (
                <div className="w-full max-w-xl">
                  <p className="mb-6 text-xs font-black tracking-[0.24em] text-white/70">CONSISTENCY HAS A RHYTHM</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-3xl border border-white/20 bg-white/10 p-5 backdrop-blur-xl">
                      <p className="text-xs font-black text-white/60">TOP MONTH</p>
                      <p className="mt-2 text-2xl font-black">{topMonth}</p>
                    </div>
                    <div className="rounded-3xl border border-white/20 bg-white/10 p-5 backdrop-blur-xl">
                      <p className="text-xs font-black text-white/60">TOP DAY</p>
                      <p className="mt-2 text-2xl font-black">{topWeekday}</p>
                    </div>
                    <div className="col-span-2 rounded-3xl border border-white/20 bg-white/10 p-5 backdrop-blur-xl">
                      <p className="text-xs font-black text-white/60">BEST STREAK</p>
                      <p className="mt-1 text-5xl font-black">{longestStreak} <span className="text-lg">days</span></p>
                    </div>
                  </div>
                </div>
              )}

              {wrappedSlide === 4 && (
                <div>
                  <p className="mb-4 text-xs font-black tracking-[0.24em] text-white/70">THE FINAL COUNT</p>
                  <p className="text-7xl font-black">{new Set(yearDates).size}</p>
                  <p className="mt-3 text-xl font-bold text-white/75">days with at least one win</p>
                  <div className="mx-auto mt-8 rounded-full border border-white/20 bg-white/10 px-6 py-3 text-lg font-black backdrop-blur-xl">
                    Today: {completedToday}/{totalHabits} complete
                  </div>
                </div>
              )}

              <div className="mt-10 flex items-center gap-2">
                {[0, 1, 2, 3, 4].map(slide => (
                  <button
                    key={slide}
                    onClick={() => setWrappedSlide(slide)}
                    aria-label={`Go to slide ${slide + 1}`}
                    className={`h-2 rounded-full transition-all ${wrappedSlide === slide ? "w-10 bg-white" : "w-2 bg-white/40"}`}
                  />
                ))}
              </div>

              <div className="mt-5 flex gap-3">
                <button
                  onClick={() => setWrappedSlide(slide => Math.max(0, slide - 1))}
                  disabled={wrappedSlide === 0}
                  className="rounded-full border border-white/25 bg-black/10 px-5 py-3 font-black backdrop-blur-xl disabled:opacity-30"
                >
                  Previous
                </button>
                {wrappedSlide < 4 ? (
                  <button onClick={() => setWrappedSlide(slide => Math.min(4, slide + 1))} className="rounded-full bg-white px-6 py-3 font-black text-slate-950 shadow-xl">Next</button>
                ) : (
                  <button onClick={() => setShowWrapped(false)} className="rounded-full bg-white px-6 py-3 font-black text-slate-950 shadow-xl">Done</button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Habit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative bg-slate-800/90 backdrop-blur-xl rounded-3xl p-6 w-full max-w-md border border-slate-700/50 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">{editingHabit ? "Edit Habit" : "Create New Habit"}</h3>
              <button onClick={closeModal} className="p-2 rounded-lg hover:bg-slate-700/50 text-slate-400 hover:text-white transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <form onSubmit={handleAddHabit} className="space-y-5">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Habit Name</label>
                <input
                  type="text"
                  value={newHabit.name}
                  onChange={e => setNewHabit({ ...newHabit, name: e.target.value })}
                  placeholder="e.g., Exercise, Read, Meditate"
                  className="w-full bg-slate-700/50 border border-slate-600/50 rounded-xl py-3 px-4 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Description (optional)</label>
                <input
                  type="text"
                  value={newHabit.description}
                  onChange={e => setNewHabit({ ...newHabit, description: e.target.value })}
                  placeholder="Add a description..."
                  className="w-full bg-slate-700/50 border border-slate-600/50 rounded-xl py-3 px-4 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                />
              </div>

              {/* ── Category ── */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Category</label>
                <div className="grid grid-cols-2 gap-2">
                  {HABIT_CATEGORIES.map(cat => (
                    <button
                      key={cat.value}
                      type="button"
                      onClick={() => setNewHabit({ ...newHabit, category: cat.value as CategoryValue })}
                      className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all duration-150 ${
                        newHabit.category === cat.value
                          ? "border-white/30 text-white"
                          : "border-slate-600/50 text-slate-400 hover:border-slate-500 hover:text-slate-300 bg-slate-700/30"
                      }`}
                      style={newHabit.category === cat.value ? { backgroundColor: cat.color + "25", borderColor: cat.color + "80" } : {}}
                    >
                      <span>{cat.emoji}</span>
                      <span className="truncate">{cat.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Color */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Color</label>
                <div className="flex flex-wrap gap-2">
                  {HABIT_COLORS.map(color => (
                    <button
                      key={color.value}
                      type="button"
                      onClick={() => setNewHabit({ ...newHabit, color: color.value })}
                      className={`w-8 h-8 rounded-lg transition-all duration-200 ${newHabit.color === color.value ? "ring-2 ring-white ring-offset-2 ring-offset-slate-800" : "hover:scale-110"}`}
                      style={{ backgroundColor: color.value }}
                    />
                  ))}
                </div>
              </div>

              {/* Icon */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Icon</label>
                <div className="flex flex-wrap gap-2">
                  {HABIT_ICONS.map(icon => (
                    <button
                      key={icon.value}
                      type="button"
                      onClick={() => setNewHabit({ ...newHabit, icon: icon.value })}
                      className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-200 ${newHabit.icon === icon.value ? "bg-purple-500 text-white" : "bg-slate-700/50 text-slate-400 hover:bg-slate-600/50"}`}
                    >
                      <IconComponent icon={icon.value} className="w-5 h-5" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-medium py-3 px-5 rounded-xl transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSubmitting
                  ? editingHabit
                    ? "Saving..."
                    : "Creating..."
                  : editingHabit
                    ? "Save Changes"
                    : "Create Habit"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
