import { Calendar, Mail, Pencil } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const ROLE_LABELS = {
  user: "Challenger",
  setter: "Problem setter",
  admin: "Admin",
};

export function ProfileCard({ user, isOwnProfile, onEditClick }) {
  if (!user) return null;

  const initial = (user.username?.[0] || "U").toUpperCase();
  const joinedDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";

  return (
    <div className="rounded-xl border border-border bg-card p-6 space-y-5">
      <div className="flex flex-col items-center text-center gap-3">
        <Avatar className="size-24 border border-border">
          <AvatarImage
            src={user.profilePhoto || undefined}
            alt={user.username || "User avatar"}
          />
          <AvatarFallback className="bg-elevated text-2xl font-semibold text-foreground">
            {initial}
          </AvatarFallback>
        </Avatar>

        <div className="space-y-1">
          <h1 className="text-xl font-semibold text-foreground">
            {user.fullname || user.username}
          </h1>
          <p className="text-sm text-muted-foreground">@{user.username}</p>
        </div>

        {isOwnProfile && user.role && (
          <Badge variant="secondary" className="text-xs font-medium">
            {ROLE_LABELS[user.role] || user.role}
          </Badge>
        )}
      </div>

      <div className="space-y-2.5 border-t border-border pt-4 text-xs text-muted-foreground">
        {isOwnProfile && user.email && (
          <div className="flex items-center gap-2.5 break-all">
            <Mail className="size-3.5 shrink-0" aria-hidden="true" />
            <span>{user.email}</span>
          </div>
        )}

        {joinedDate && (
          <div className="flex items-center gap-2.5">
            <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
            <span>Joined {joinedDate}</span>
          </div>
        )}
      </div>

      {isOwnProfile && (
        <Button
          type="button"
          variant="outline"
          onClick={onEditClick}
          className="w-full"
        >
          <Pencil className="size-3.5" />
          Edit profile
        </Button>
      )}
    </div>
  );
}
