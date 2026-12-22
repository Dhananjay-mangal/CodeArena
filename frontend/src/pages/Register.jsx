import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Loader2, Upload, User, X } from "lucide-react";
import { toast } from "sonner";
import { AuthBrandPanel } from "@/components/AuthBrandPanel";
import { Logo } from "@/components/Logo";
import { useAuth } from "@/context/AuthContext";
import { usePageTitle } from "@/hooks/usePageTitle";
import { getErrorMessage } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Register() {
  usePageTitle("Create Account");
  const { user, register: registerAccount } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [serverError, setServerError] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const fileInputRef = useRef(null);
  const previewUrlRef = useRef("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
      fullname: "",
    },
  });

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  if (user) {
    return <Navigate to="/" replace />;
  }

  const updatePreview = (file) => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = "";
    }
    if (file) {
      const objectUrl = URL.createObjectURL(file);
      previewUrlRef.current = objectUrl;
      setPreviewUrl(objectUrl);
    } else {
      setPreviewUrl("");
    }
  };

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0] || null;
    setSelectedFile(file);
    updatePreview(file);
  };

  const clearPhoto = () => {
    setSelectedFile(null);
    updatePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const onSubmit = async (data) => {
    setServerError("");

    const formData = new FormData();
    formData.append("username", data.username.trim());
    formData.append("email", data.email.trim());
    formData.append("password", data.password);

    const trimmedName = data.fullname?.trim();
    if (trimmedName) {
      formData.append("fullname", trimmedName);
    }

    if (selectedFile) {
      formData.append("profilePhoto", selectedFile);
    }

    try {
      await registerAccount(formData);
      toast.success("Account created, please log in");
      navigate("/login", { replace: true });
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background text-foreground">
      <AuthBrandPanel />

      <main className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6">
          <div className="flex justify-center lg:hidden">
            <Logo iconClassName="size-7" textClassName="text-2xl" />
          </div>

          <Card className="rounded-xl border border-border bg-card shadow-none">
            <CardHeader>
              <CardTitle className="text-2xl font-semibold">
                Create your account
              </CardTitle>
              <CardDescription>
                Join CodeArena and start solving challenges.
              </CardDescription>
            </CardHeader>

            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-elevated">
                    {previewUrl ? (
                      <img
                        src={previewUrl}
                        alt="Profile photo preview"
                        className="size-full object-cover"
                      />
                    ) : (
                      <User
                        className="size-7 text-muted-foreground"
                        aria-hidden="true"
                      />
                    )}
                  </div>

                  <div className="flex-1 space-y-1.5">
                    <Label htmlFor="profilePhoto">
                      Profile photo (optional)
                    </Label>
                    <div className="flex items-center gap-2">
                      <label
                        htmlFor="profilePhoto"
                        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-input bg-transparent px-3 text-xs font-medium text-foreground transition-colors hover:bg-accent focus-within:ring-2 focus-within:ring-ring"
                      >
                        <Upload className="size-3.5" />
                        {selectedFile ? "Change photo" : "Upload photo"}
                        <input
                          ref={fileInputRef}
                          id="profilePhoto"
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/gif"
                          onChange={handlePhotoChange}
                          className="sr-only"
                        />
                      </label>
                      {selectedFile && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          onClick={clearPhoto}
                          aria-label="Remove selected photo"
                        >
                          <X className="size-3.5" />
                        </Button>
                      )}
                    </div>
                    {selectedFile && (
                      <p className="truncate text-xs text-muted-foreground max-w-[220px]">
                        {selectedFile.name}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    type="text"
                    autoComplete="username"
                    placeholder="johndoe"
                    aria-invalid={Boolean(errors.username)}
                    {...register("username", {
                      required: "Username is required",
                      validate: (val) =>
                        val.trim().length > 0 || "Username is required",
                    })}
                  />
                  {errors.username && (
                    <p className="text-xs text-destructive">
                      {errors.username.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fullname">Full name (optional)</Label>
                  <Input
                    id="fullname"
                    type="text"
                    autoComplete="name"
                    placeholder="John Doe"
                    {...register("fullname")}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    aria-invalid={Boolean(errors.email)}
                    {...register("email", {
                      required: "Email is required",
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: "Enter a valid email address",
                      },
                    })}
                  />
                  {errors.email && (
                    <p className="text-xs text-destructive">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="At least 6 characters"
                      className="pr-10"
                      aria-invalid={Boolean(errors.password)}
                      {...register("password", {
                        required: "Password is required",
                        minLength: {
                          value: 6,
                          message: "Password must be at least 6 characters",
                        },
                      })}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-r-md"
                    >
                      {showPassword ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-xs text-destructive">
                      {errors.password.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm password</Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      placeholder="Re-enter your password"
                      className="pr-10"
                      aria-invalid={Boolean(errors.confirmPassword)}
                      {...register("confirmPassword", {
                        required: "Please confirm your password",
                        validate: (val, formValues) =>
                          val === formValues.password || "Passwords do not match",
                      })}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={
                        showConfirmPassword
                          ? "Hide confirm password"
                          : "Show confirm password"
                      }
                      className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-r-md"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-xs text-destructive">
                      {errors.confirmPassword.message}
                    </p>
                  )}
                </div>
              </CardContent>

              <CardFooter className="mt-6 flex flex-col gap-4">
                {serverError && (
                  <div
                    role="alert"
                    className="w-full rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
                  >
                    {serverError}
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-[#6366f1] hover:bg-[#818cf8] text-white"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Creating account...
                    </>
                  ) : (
                    "Create account"
                  )}
                </Button>

                <p className="text-center text-sm text-muted-foreground">
                  Already have an account?{" "}
                  <Link
                    to="/login"
                    className="font-medium text-[#6366f1] hover:text-[#818cf8] underline-offset-4 hover:underline"
                  >
                    Sign in
                  </Link>
                </p>
              </CardFooter>
            </form>
          </Card>
        </div>
      </main>
    </div>
  );
}
