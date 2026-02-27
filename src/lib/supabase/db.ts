import { createClient } from '@/lib/supabase/client'

// ─── TASKS ───
export async function fetchTasks() {
    const supabase = createClient()
    const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false })
    if (error) throw error
    return data || []
}

export async function createTask(task: { title: string; priority: string; estimated_pomodoros: number; planned_date?: string }) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')
    const { data, error } = await supabase
        .from('tasks')
        .insert({ ...task, user_id: user.id, status: 'pending', completed_pomodoros: 0 })
        .select()
        .single()
    if (error) throw error
    return data
}

export async function updateTask(id: string, updates: Record<string, unknown>) {
    const supabase = createClient()
    const { error } = await supabase.from('tasks').update(updates).eq('id', id)
    if (error) throw error
}

export async function deleteTask(id: string) {
    const supabase = createClient()
    const { error } = await supabase.from('tasks').delete().eq('id', id)
    if (error) throw error
}

// ─── HABITS ───
export async function fetchHabits() {
    const supabase = createClient()
    const { data, error } = await supabase
        .from('habits')
        .select('*')
        .order('created_at', { ascending: true })
    if (error) throw error
    return data || []
}

export async function createHabit(habit: { title: string; category: string; icon: string; color: string }) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')
    const { data, error } = await supabase
        .from('habits')
        .insert({ ...habit, user_id: user.id })
        .select()
        .single()
    if (error) throw error
    return data
}

export async function deleteHabit(id: string) {
    const supabase = createClient()
    const { error } = await supabase.from('habits').delete().eq('id', id)
    if (error) throw error
}

// ─── HABIT LOGS ───
export async function fetchTodayHabitLogs() {
    const supabase = createClient()
    const today = new Date().toISOString().split('T')[0]
    const { data, error } = await supabase
        .from('habit_logs')
        .select('*')
        .eq('completed_date', today)
    if (error) throw error
    return data || []
}

export async function toggleHabitLog(habitId: string, completed: boolean) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')
    const today = new Date().toISOString().split('T')[0]

    if (completed) {
        // Remove log
        const { error } = await supabase
            .from('habit_logs')
            .delete()
            .eq('habit_id', habitId)
            .eq('completed_date', today)
        if (error) throw error
    } else {
        // Add log
        const { error } = await supabase
            .from('habit_logs')
            .insert({ habit_id: habitId, user_id: user.id, completed_date: today, status: 'completed' })
        if (error) throw error
    }
}

// ─── PRAYER LOGS ───
export async function fetchTodayPrayerLogs() {
    const supabase = createClient()
    const today = new Date().toISOString().split('T')[0]
    const { data, error } = await supabase
        .from('prayer_logs')
        .select('*')
        .eq('date', today)
    if (error) throw error
    return data || []
}

export async function togglePrayerLog(prayerName: string, completed: boolean) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')
    const today = new Date().toISOString().split('T')[0]

    if (completed) {
        const { error } = await supabase
            .from('prayer_logs')
            .delete()
            .eq('prayer_name', prayerName)
            .eq('date', today)
            .eq('user_id', user.id)
        if (error) throw error
    } else {
        const { error } = await supabase
            .from('prayer_logs')
            .insert({ user_id: user.id, date: today, prayer_name: prayerName, status: 'completed' })
        if (error) throw error
    }
}

// ─── FITNESS LOGS ───
export async function fetchTodayFitnessLogs() {
    const supabase = createClient()
    const today = new Date().toISOString().split('T')[0]
    const { data, error } = await supabase
        .from('fitness_logs')
        .select('*')
        .eq('date', today)
    if (error) throw error
    return data || []
}

export async function logWorkout(workout: { workout_type: string; duration_minutes: number; calories_burned: number }) {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')
    const today = new Date().toISOString().split('T')[0]
    const { data, error } = await supabase
        .from('fitness_logs')
        .insert({ ...workout, user_id: user.id, date: today })
        .select()
        .single()
    if (error) throw error
    return data
}

// ─── ANALYTICS: Weekly Discipline Score ───
export async function fetchWeeklyDisciplineData() {
    const supabase = createClient()
    const days = ['السبت', 'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة']

    // Get last 7 days
    const results = []
    for (let i = 6; i >= 0; i--) {
        const date = new Date()
        date.setDate(date.getDate() - i)
        const dateStr = date.toISOString().split('T')[0]
        const dayName = days[date.getDay() === 0 ? 1 : date.getDay() === 6 ? 0 : date.getDay()]

        // Count completed habits for this day
        const { count: habitCount } = await supabase
            .from('habit_logs')
            .select('*', { count: 'exact', head: true })
            .eq('completed_date', dateStr)

        // Count completed prayers for this day
        const { count: prayerCount } = await supabase
            .from('prayer_logs')
            .select('*', { count: 'exact', head: true })
            .eq('date', dateStr)

        // Count completed tasks for this day
        const { count: taskCount } = await supabase
            .from('tasks')
            .select('*', { count: 'exact', head: true })
            .eq('status', 'completed')

        // Score: habits (max 40) + prayers (max 40) + tasks (max 20)
        const habitScore = Math.min(40, (habitCount || 0) * 10)
        const prayerScore = Math.min(40, (prayerCount || 0) * 8)
        const taskScore = Math.min(20, (taskCount || 0) * 5)

        results.push({ day: dayName, score: habitScore + prayerScore + taskScore })
    }
    return results
}

// ─── ANALYTICS: Habit Streak ───
export async function fetchHabitStreak(habitId: string): Promise<number> {
    const supabase = createClient()
    let streak = 0
    const today = new Date()

    for (let i = 0; i < 365; i++) {
        const date = new Date(today)
        date.setDate(date.getDate() - i)
        const dateStr = date.toISOString().split('T')[0]

        const { count } = await supabase
            .from('habit_logs')
            .select('*', { count: 'exact', head: true })
            .eq('habit_id', habitId)
            .eq('completed_date', dateStr)

        if ((count || 0) > 0) {
            streak++
        } else {
            break
        }
    }
    return streak
}

// ─── ANALYTICS: Today's Activity Summary ───
export async function fetchTodayActivitySummary() {
    const supabase = createClient()
    const today = new Date().toISOString().split('T')[0]

    const [habitsRes, prayersRes, tasksRes, workoutsRes] = await Promise.all([
        supabase.from('habit_logs').select('*', { count: 'exact', head: true }).eq('completed_date', today),
        supabase.from('prayer_logs').select('*', { count: 'exact', head: true }).eq('date', today),
        supabase.from('tasks').select('*', { count: 'exact', head: true }).eq('status', 'completed'),
        supabase.from('fitness_logs').select('*', { count: 'exact', head: true }).eq('date', today),
    ])

    return {
        habitsCompleted: habitsRes.count || 0,
        prayersCompleted: prayersRes.count || 0,
        tasksCompleted: tasksRes.count || 0,
        workoutsCompleted: workoutsRes.count || 0,
    }
}

