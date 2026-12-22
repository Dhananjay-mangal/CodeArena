import { useEffect, useRef, useState } from "react";
import { Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { useProfileUpload } from "@/hooks/useProfileUpload";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

export function UpdateProfilePhoto() {
  const { user, setUser } = useAuth();
  const { uploadPhoto, loading } = useProfileUpload();
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [serverError, setServerError] = useState("");

  const fileInputRef = useRef(null);
  const previewUrlRef = useRef("");

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  const updatePreview = (file) => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = "";
    }
    if (file) {
      const nextUrl = URL.createObjectURL(file);
      previewUrlRef.current = nextUrl;
      setPreviewUrl(nextUrl);
    } else {
      setPreviewUrl("");
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] || null;
    setServerError("");
    setSelectedFile(file);
    updatePreview(file);
  };

  const clearSelection = () => {
    setSelectedFile(null);
    updatePreview(null);
    setServerError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!selectedFile) return;

    setServerError("");
    try {
      const updatedUser = await uploadPhoto(selectedFile);
      if (updatedUser) {
        setUser(updatedUser);
      }
      clearSelection();
      toast.success("Profile photo updated");
    } catch (err) {
      setServerError(err.message);
      toast.error(err.message);
    }
  };

  const initial = (user?.username?.[0] || "U").toUpperCase();
  const displaySrc = previewUrl || user?.profilePhoto || undefined;

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-border bg-card p-5 space-y-4"
    >
      <div>
        <h3 className="text-base font-semibold text-foreground">
          Profile photo
        </h3>
        <p className="text-xs text-muted-foreground">
          Upload a JPEG, PNG, WEBP, or GIF image (max 5 MB).
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <Avatar className="size-20 border border-border">
          <AvatarImage
            src={displaySrc}
            alt={user?.username || "Profile photo preview"}
          />
          <AvatarFallback className="bg-elevated text-xl font-semibold text-foreground">
            {initial}
          </AvatarFallback>
        </Avatar>

        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <label
              htmlFor="settings-profile-photo"
              className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-input bg-transparent px-3 text-xs font-medium text-foreground transition-colors hover:bg-accent focus-within:ring-2 focus-within:ring-ring"
            >
              <Upload className="size-3.5" />
              {selectedFile ? "Choose another photo" : "Choose photo"}
              <input
                ref={fileInputRef}
                id="settings-profile-photo"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>

            {selectedFile && (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={clearSelection}
                aria-label="Clear selected photo"
              >
                <X className="size-4" />
              </Button>
            )}
          </div>

          {selectedFile && (
            <p className="truncate text-xs text-muted-foreground max-w-xs">
              {selectedFile.name}
            </p>
          )}
        </div>
      </div>

      {serverError && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
        >
          {serverError}
        </div>
      )}

      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={!selectedFile || loading}
          className="bg-[#6366f1] hover:bg-[#818cf8] text-white"
        >
          {loading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Uploading...
            </>
          ) : (
            "Save photo"
          )}
        </Button>
      </div>
    </form>
  );
}
