import { useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AlertCircle, RefreshCw, UserX } from "lucide-react";
import { Layout } from "@/components/Layout";
import { ActivityHeatmap } from "@/components/profile/ActivityHeatmap";
import { ChangePasswordForm } from "@/components/profile/ChangePasswordForm";
import { ProfileCard } from "@/components/profile/ProfileCard";
import { SolvedHistory } from "@/components/profile/SolvedHistory";
import { SolvedRings } from "@/components/profile/SolvedRings";
import { UpdateDetailsForm } from "@/components/profile/UpdateDetailsForm";
import { UpdateProfilePhoto } from "@/components/profile/UpdateProfilePhoto";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/context/AuthContext";
import { useFetchProblems } from "@/hooks/useFetchProblems";
import { useMyHistory } from "@/hooks/useMyHistory";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useUserProfile } from "@/hooks/useUserProfile";

export default function Profile() {
  const { id } = useParams();
  return <ProfileWorkspace key={id || "own"} userId={id} />;
}

function ProfileWorkspace({ userId }) {
  const { user: authUser } = useAuth();
  const isOwnProfile = !userId;

  const {
    problems: allProblems,
    loading: problemsLoading,
    refetch: refetchProblems,
  } = useFetchProblems();

  const {
    history: ownHistory,
    loading: ownHistoryLoading,
    error: ownHistoryError,
    refetch: refetchOwnHistory,
  } = useMyHistory(isOwnProfile);

  const {
    profile: otherUser,
    history: otherHistory,
    loading: otherLoading,
    error: otherError,
    statusCode: otherStatusCode,
    refetch: refetchOtherProfile,
  } = useUserProfile(userId);

  const [activeTab, setActiveTab] = useState("submissions");
  const tabsRef = useRef(null);

  const profileUser = isOwnProfile ? authUser : otherUser;
  usePageTitle(
    isOwnProfile
      ? "Profile"
      : profileUser?.username
        ? `@${profileUser.username}`
        : "Profile"
  );
  const history = isOwnProfile ? ownHistory : otherHistory;
  const loading = isOwnProfile
    ? ownHistoryLoading || problemsLoading
    : otherLoading || problemsLoading;
  const error = isOwnProfile ? ownHistoryError : otherError;

  const handleEditClick = () => {
    setActiveTab("settings");
    tabsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleRetry = () => {
    refetchProblems();
    if (isOwnProfile) {
      refetchOwnHistory();
    } else {
      refetchOtherProfile();
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[300px_minmax(0,1fr)] items-start">
          <div className="rounded-xl border border-border bg-card p-6 space-y-4">
            <Skeleton className="mx-auto size-24 rounded-full" />
            <Skeleton className="mx-auto h-6 w-36" />
            <Skeleton className="mx-auto h-4 w-24" />
            <Skeleton className="h-9 w-full" />
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Skeleton className="h-44 rounded-xl" />
              <Skeleton className="h-44 rounded-xl" />
            </div>
            <Skeleton className="h-48 rounded-xl" />
            <Skeleton className="h-64 rounded-xl" />
          </div>
        </div>
      </Layout>
    );
  }

  if (!isOwnProfile && (otherStatusCode === 404 || otherStatusCode === 400 || (!otherError && !profileUser))) {
    return (
      <Layout>
        <div className="mx-auto max-w-lg rounded-xl border border-border bg-card px-6 py-14 text-center space-y-4">
          <UserX className="mx-auto size-10 text-muted-foreground" />
          <div className="space-y-1">
            <h1 className="text-lg font-semibold text-foreground">
              User not found
            </h1>
            <p className="text-sm text-muted-foreground">
              {otherError || "This challenger does not exist."}
            </p>
          </div>
          <Button
            asChild
            size="sm"
            className="bg-[#6366f1] hover:bg-[#818cf8] text-white"
          >
            <Link to="/">Back to Arena</Link>
          </Button>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="mx-auto max-w-lg rounded-xl border border-border bg-card px-6 py-14 text-center space-y-4">
          <AlertCircle className="mx-auto size-10 text-destructive" />
          <div className="space-y-1">
            <h1 className="text-lg font-semibold text-foreground">
              Unable to load profile
            </h1>
            <p className="text-sm text-muted-foreground">{error}</p>
          </div>
          <div className="flex justify-center gap-3">
            <Button type="button" variant="outline" size="sm" onClick={handleRetry}>
              <RefreshCw className="size-3.5" />
              Retry
            </Button>
            <Button
              asChild
              size="sm"
              className="bg-[#6366f1] hover:bg-[#818cf8] text-white"
            >
              <Link to="/">Back to Arena</Link>
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[300px_minmax(0,1fr)] items-start">
        <aside className="lg:sticky lg:top-20">
          <ProfileCard
            user={profileUser}
            isOwnProfile={isOwnProfile}
            onEditClick={handleEditClick}
          />
        </aside>

        <section className="space-y-6 min-w-0">
          <SolvedRings history={history} allProblems={allProblems} />

          <ActivityHeatmap history={history} />

          <div ref={tabsRef} className="scroll-mt-20">
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="space-y-4"
            >
              <TabsList className="bg-card border border-border">
                <TabsTrigger value="submissions">Recent submissions</TabsTrigger>
                {isOwnProfile && (
                  <TabsTrigger value="settings">Settings</TabsTrigger>
                )}
              </TabsList>

              <TabsContent value="submissions">
                <SolvedHistory
                  history={history}
                  isOwnProfile={isOwnProfile}
                />
              </TabsContent>

              {isOwnProfile && (
                <TabsContent value="settings" className="space-y-6">
                  <UpdateProfilePhoto />
                  <UpdateDetailsForm />
                  <ChangePasswordForm />
                </TabsContent>
              )}
            </Tabs>
          </div>
        </section>
      </div>
    </Layout>
  );
}
