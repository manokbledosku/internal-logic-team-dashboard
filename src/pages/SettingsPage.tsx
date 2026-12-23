import React from 'react';
import {
  Settings,
  ShieldCheck,
  Moon,
  Sun,
  Monitor,
  RotateCcw,
  Download,
  Database,
  Check,
  AlertTriangle,
  LogOut,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SettingsPage: React.FC = () => {
  const {
    currentUser,
    users,
    switchUser,
    logout,
    theme,
    setTheme,
    resetSeedData,
    tasks,
    projects,
    meetings,
    notes,
    decisions,
    showToast,
  } = useApp();

  const handleExportData = () => {
    const backupData = {
      exportedAt: new Date().toISOString(),
      currentUser,
      users,
      tasks,
      projects,
      meetings,
      notes,
      decisions,
    };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `command-center-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Data operasional berhasil diexport ke file JSON', 'success');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">
          System & Workspace Settings
        </h1>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
          Konfigurasi preferensi tampilan, simulasi role akses internal, dan pemeliharaan database.
        </p>
      </div>

      {/* Role & User Switcher Card */}
      <div className="p-5 bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-2xs space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-blue-500" />
          <h2 className="text-sm font-bold text-neutral-900 dark:text-white">
            Simulasi Role & Profil Pengguna Aktif
          </h2>
        </div>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
          Sebagai sistem internal perusahaan, hak akses dikontrol berdasarkan role.
          Pilih profil di bawah untuk menguji aplikasi dari sudut pandang peran yang berbeda:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {users.map((u) => {
            const isSelected = u.id === currentUser.id;
            return (
              <div
                key={u.id}
                onClick={() => switchUser(u.id)}
                className={`p-3.5 rounded-lg border cursor-pointer transition-all flex items-center justify-between ${
                  isSelected
                    ? 'border-neutral-900 dark:border-white bg-neutral-50 dark:bg-neutral-800'
                    : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <img
                    src={u.avatar}
                    alt={u.name}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-full object-cover border border-neutral-200 dark:border-neutral-700"
                  />
                  <div>
                    <div className="text-xs font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                      <span>{u.name}</span>
                      <span className="text-[10px] uppercase font-mono px-1.5 py-0.2 rounded bg-neutral-200 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300">
                        {u.role}
                      </span>
                    </div>
                    <div className="text-[11px] text-neutral-500 mt-0.5">
                      {u.title}
                    </div>
                  </div>
                </div>

                {isSelected && (
                  <Check className="w-4 h-4 text-neutral-900 dark:text-white" />
                )}
              </div>
            );
          })}
        </div>

        <div className="pt-2 border-t border-neutral-100 dark:border-neutral-800 flex justify-end">
          <button
            onClick={logout}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors border border-rose-200 dark:border-rose-900/60"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out (Keluar dari Akun)</span>
          </button>
        </div>
      </div>

      {/* Theme Preference Card */}
      <div className="p-5 bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-2xs space-y-4">
        <h2 className="text-sm font-bold text-neutral-900 dark:text-white">
          Theme & Display Preference
        </h2>
        <div className="grid grid-cols-3 gap-3">
          <button
            onClick={() => setTheme('light')}
            className={`p-3 rounded-lg border text-xs font-medium flex items-center justify-center gap-2 transition-all ${
              theme === 'light'
                ? 'border-neutral-900 dark:border-white bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white font-semibold'
                : 'border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:border-neutral-300'
            }`}
          >
            <Sun className="w-4 h-4" />
            Light
          </button>
          <button
            onClick={() => setTheme('dark')}
            className={`p-3 rounded-lg border text-xs font-medium flex items-center justify-center gap-2 transition-all ${
              theme === 'dark'
                ? 'border-neutral-900 dark:border-white bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white font-semibold'
                : 'border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:border-neutral-300'
            }`}
          >
            <Moon className="w-4 h-4" />
            Dark
          </button>
          <button
            onClick={() => setTheme('system')}
            className={`p-3 rounded-lg border text-xs font-medium flex items-center justify-center gap-2 transition-all ${
              theme === 'system'
                ? 'border-neutral-900 dark:border-white bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-white font-semibold'
                : 'border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:border-neutral-300'
            }`}
          >
            <Monitor className="w-4 h-4" />
            System
          </button>
        </div>
      </div>

      {/* Database Maintenance & Backup */}
      <div className="p-5 bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-2xs space-y-4">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-emerald-500" />
          <h2 className="text-sm font-bold text-neutral-900 dark:text-white">
            Data Persistence & Backup
          </h2>
        </div>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
          Semua operasi CRUD (tugas, rapat, catatan, keputusan, komentar) disimpan secara otomatis
          di REST API backend dan disinkronkan secara lokal. Anda dapat mengunduh salinan backup JSON atau
          me-reset data kembali ke default seed.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            onClick={handleExportData}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-white dark:bg-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-700/80 border border-neutral-200 dark:border-neutral-700 text-xs font-medium text-neutral-800 dark:text-neutral-200 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-neutral-500" />
            Export Data Backup (JSON)
          </button>

          <button
            onClick={resetSeedData}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-900/50 border border-rose-200 dark:border-rose-900 text-xs font-medium text-rose-700 dark:text-rose-300 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset to Default Seed Data
          </button>
        </div>
      </div>
    </div>
  );
};
