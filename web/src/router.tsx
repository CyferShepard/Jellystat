import { lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "@/components/layout/app-shell";

const HomePage = lazy(() => import("@/features/home/home-page"));
const ActivityPage = lazy(() => import("@/features/activity/activity-page"));
const TimelinePage = lazy(() => import("@/features/timeline/timeline-page"));
const LibrariesPage = lazy(() => import("@/features/libraries/libraries-page"));
const LibraryDetailPage = lazy(() => import("@/features/libraries/library-detail-page"));
const ItemDetailPage = lazy(() => import("@/features/items/item-detail-page"));
const UsersPage = lazy(() => import("@/features/users/users-page"));
const UserDetailPage = lazy(() => import("@/features/users/user-detail-page"));
const StatisticsPage = lazy(() => import("@/features/statistics/statistics-page"));
const SettingsPage = lazy(() => import("@/features/settings/settings-page"));
const AboutPage = lazy(() => import("@/features/about/about-page"));

export function AppRouter() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<HomePage />} />
        <Route path="activity" element={<ActivityPage />} />
        <Route path="timeline" element={<TimelinePage />} />
        <Route path="libraries" element={<LibrariesPage />} />
        <Route path="libraries/:libraryId" element={<LibraryDetailPage />} />
        <Route path="libraries/item/:itemId" element={<ItemDetailPage />} />
        <Route path="item/:itemId" element={<ItemDetailPage />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="users/:userId" element={<UserDetailPage />} />
        <Route path="statistics" element={<StatisticsPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="settings/:tab" element={<SettingsPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
