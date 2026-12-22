import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Layout } from "@/components/Layout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/context/AuthContext";
import { useChangeUserRole } from "@/hooks/useChangeUserRole";
import { useFetchUsers } from "@/hooks/useFetchUsers";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useRemoveUser } from "@/hooks/useRemoveUser";
import { useSearchUsers } from "@/hooks/useSearchUsers";

const ROLE_OPTIONS = [
  { value: "user", label: "Challenger" },
  { value: "setter", label: "Problem setter" },
  { value: "admin", label: "Admin" },
];

const ROLE_LABELS = {
  user: "Challenger",
  setter: "Problem setter",
  admin: "Admin",
};

function formatJoinedDate(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function Users() {
  usePageTitle("Challengers");
  const { user: authUser } = useAuth();
  const isAdmin = authUser?.role === "admin";

  const {
    users: adminUsers,
    setUsers: setAdminUsers,
    loading: adminLoading,
    error: adminError,
    refetch: refetchAdminUsers,
  } = useFetchUsers(isAdmin);

  const { searchUsers, loading: searchLoading } = useSearchUsers();
  const { changeUserRole } = useChangeUserRole();
  const { removeUser, loading: removing } = useRemoveUser();

  const [searchInput, setSearchInput] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [roleUpdatingId, setRoleUpdatingId] = useState(null);
  const [userToDelete, setUserToDelete] = useState(null);

  const requestSeqRef = useRef(0);

  useEffect(() => {
    if (isAdmin) return;

    const trimmed = searchInput.trim();
    if (!trimmed) return;

    const timer = setTimeout(async () => {
      const seq = ++requestSeqRef.current;
      setSearchError("");
      try {
        const list = await searchUsers(trimmed);
        if (seq === requestSeqRef.current) {
          setSearchResults(list);
          setHasSearched(true);
        }
      } catch (err) {
        if (seq === requestSeqRef.current) {
          setSearchError(err.message);
          setHasSearched(true);
          toast.error(err.message);
        }
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [isAdmin, searchInput, searchUsers]);

  const handleSearchChange = (nextValue) => {
    setSearchInput(nextValue);
    if (!isAdmin && !nextValue.trim()) {
      requestSeqRef.current += 1;
      setSearchResults([]);
      setHasSearched(false);
      setSearchError("");
    }
  };

  const filteredAdminUsers = useMemo(() => {
    if (!isAdmin) return [];
    const q = searchInput.trim().toLowerCase();
    if (!q) return adminUsers;
    return adminUsers.filter((u) => {
      const username = (u.username || "").toLowerCase();
      const fullname = (u.fullname || "").toLowerCase();
      const email = (u.email || "").toLowerCase();
      return (
        username.includes(q) || fullname.includes(q) || email.includes(q)
      );
    });
  }, [isAdmin, adminUsers, searchInput]);

  const handleRetrySearch = async () => {
    const trimmed = searchInput.trim();
    if (!trimmed) return;
    setSearchError("");
    const seq = ++requestSeqRef.current;
    try {
      const list = await searchUsers(trimmed);
      if (seq === requestSeqRef.current) {
        setSearchResults(list);
        setHasSearched(true);
      }
    } catch (err) {
      if (seq === requestSeqRef.current) {
        setSearchError(err.message);
        toast.error(err.message);
      }
    }
  };

  const handleRoleChange = async (targetUser, nextRole) => {
    if (!nextRole || nextRole === targetUser.role) return;

    setRoleUpdatingId(targetUser._id);
    try {
      const updated = await changeUserRole(targetUser._id, nextRole);
      setAdminUsers((prev) =>
        prev.map((u) =>
          u._id === targetUser._id ? { ...u, ...(updated || { role: nextRole }) } : u
        )
      );
      toast.success(
        `Updated @${targetUser.username} to ${ROLE_LABELS[nextRole] || nextRole}`
      );
    } catch (err) {
      toast.error(err.message);
    } finally {
      setRoleUpdatingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;

    try {
      await removeUser(userToDelete._id);
      setAdminUsers((prev) => prev.filter((u) => u._id !== userToDelete._id));
      toast.success(`Removed @${userToDelete.username}`);
      setUserToDelete(null);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const displayedUsers = isAdmin ? filteredAdminUsers : searchResults;
  const isLoading = isAdmin ? adminLoading : searchLoading;
  const activeError = isAdmin ? adminError : searchError;

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold text-foreground">
              Challengers
            </h1>
            <p className="text-sm text-muted-foreground">
              Everyone competing in CodeArena
            </p>
          </div>

          <div className="relative w-full sm:w-80">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={searchInput}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search challengers"
              aria-label="Search challengers"
              className="bg-card pl-9 pr-8"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => handleSearchChange("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
        </div>

        {/* Table / States */}
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          {isLoading ? (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-14 pl-4">Avatar</TableHead>
                  <TableHead>Full name</TableHead>
                  <TableHead>Username</TableHead>
                  {isAdmin && <TableHead>Email</TableHead>}
                  {isAdmin && <TableHead>Role</TableHead>}
                  <TableHead>Joined</TableHead>
                  {isAdmin && (
                    <TableHead className="pr-4 text-right">Actions</TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {Array.from({ length: 6 }).map((_, idx) => (
                  <TableRow key={idx} className="even:bg-elevated/40">
                    <TableCell className="pl-4">
                      <Skeleton className="size-8 rounded-full" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-32" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-4 w-24" />
                    </TableCell>
                    {isAdmin && (
                      <TableCell>
                        <Skeleton className="h-4 w-44" />
                      </TableCell>
                    )}
                    {isAdmin && (
                      <TableCell>
                        <Skeleton className="h-5 w-20 rounded-full" />
                      </TableCell>
                    )}
                    <TableCell>
                      <Skeleton className="h-4 w-24" />
                    </TableCell>
                    {isAdmin && (
                      <TableCell className="pr-4 text-right">
                        <Skeleton className="ml-auto h-8 w-36" />
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : activeError ? (
            <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
              <AlertCircle className="size-8 text-destructive" />
              <p className="text-sm text-foreground">{activeError}</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={isAdmin ? refetchAdminUsers : handleRetrySearch}
              >
                <RefreshCw className="size-3.5" />
                Retry
              </Button>
            </div>
          ) : !isAdmin && !hasSearched ? (
            <div className="px-6 py-14 text-center">
              <p className="text-sm text-muted-foreground">
                Search for a challenger by username or name.
              </p>
            </div>
          ) : displayedUsers.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <p className="text-sm text-muted-foreground">
                No challengers found
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-14 pl-4">Avatar</TableHead>
                  <TableHead>Full name</TableHead>
                  <TableHead>Username</TableHead>
                  {isAdmin && <TableHead>Email</TableHead>}
                  {isAdmin && <TableHead>Role</TableHead>}
                  <TableHead>Joined</TableHead>
                  {isAdmin && (
                    <TableHead className="pr-4 text-right">Actions</TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayedUsers.map((item) => {
                  const initial = (item.username?.[0] || "U").toUpperCase();
                  const isSelf =
                    String(item._id) === String(authUser?._id || "");
                  const isUpdatingRole = roleUpdatingId === item._id;

                  return (
                    <TableRow
                      key={item._id}
                      className="even:bg-elevated/40 hover:bg-elevated/70"
                    >
                      <TableCell className="pl-4">
                        <Avatar className="size-8 border border-border">
                          <AvatarImage
                            src={item.profilePhoto || undefined}
                            alt={item.username || "User avatar"}
                          />
                          <AvatarFallback className="bg-elevated text-xs font-medium text-foreground">
                            {initial}
                          </AvatarFallback>
                        </Avatar>
                      </TableCell>

                      <TableCell className="font-medium text-foreground">
                        {item.fullname || "—"}
                      </TableCell>

                      <TableCell>
                        <Link
                          to={`/user/${item._id}`}
                          className="font-mono text-xs text-[#6366f1] hover:text-[#818cf8] underline-offset-4 hover:underline"
                        >
                          @{item.username}
                        </Link>
                      </TableCell>

                      {isAdmin && (
                        <TableCell className="text-xs text-muted-foreground">
                          {item.email}
                        </TableCell>
                      )}

                      {isAdmin && (
                        <TableCell>
                          <Badge variant="secondary" className="text-xs">
                            {ROLE_LABELS[item.role] || item.role}
                          </Badge>
                        </TableCell>
                      )}

                      <TableCell className="text-xs text-muted-foreground">
                        {formatJoinedDate(item.createdAt)}
                      </TableCell>

                      {isAdmin && (
                        <TableCell className="pr-4 text-right">
                          {!isSelf && (
                            <div className="inline-flex items-center justify-end gap-2">
                              <Select
                                value={item.role}
                                onValueChange={(nextRole) =>
                                  handleRoleChange(item, nextRole)
                                }
                                disabled={isUpdatingRole}
                              >
                                <SelectTrigger
                                  size="sm"
                                  aria-label={`Change role for ${item.username}`}
                                  className="w-[146px] bg-background"
                                >
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {ROLE_OPTIONS.map((opt) => (
                                    <SelectItem
                                      key={opt.value}
                                      value={opt.value}
                                    >
                                      {opt.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>

                              <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                onClick={() => setUserToDelete(item)}
                                aria-label={`Delete ${item.username}`}
                                className="text-muted-foreground hover:text-destructive"
                              >
                                <Trash2 className="size-4" />
                              </Button>
                            </div>
                          )}
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </div>
      </div>

      {/* Delete confirmation dialog */}
      <Dialog
        open={Boolean(userToDelete)}
        onOpenChange={(open) => {
          if (!open && !removing) setUserToDelete(null);
        }}
      >
        <DialogContent className="bg-card border-border sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Remove challenger?</DialogTitle>
            <DialogDescription>
              This will permanently delete{" "}
              <span className="font-mono font-medium text-foreground">
                @{userToDelete?.username}
              </span>{" "}
              and all of their submissions. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={removing}
              onClick={() => setUserToDelete(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={removing}
              onClick={handleConfirmDelete}
            >
              {removing ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Removing...
                </>
              ) : (
                "Remove account"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
