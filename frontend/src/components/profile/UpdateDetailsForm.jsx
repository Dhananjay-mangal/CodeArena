import { useState } from "react";
import { useForm } from "react-hook-form";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import { useUpdateDetails } from "@/hooks/useUpdateDetails";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function UpdateDetailsForm() {
  const { user, setUser } = useAuth();
  const { updateDetails, loading } = useUpdateDetails();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      username: user?.username || "",
      email: user?.email || "",
      fullname: user?.fullname || "",
    },
  });

  const onSubmit = async (data) => {
    setServerError("");

    const nextUsername = data.username.trim();
    const nextEmail = data.email.trim().toLowerCase();
    const nextFullname = data.fullname.trim();

    const payload = {};
    if (nextUsername !== (user?.username || "")) {
      payload.username = nextUsername;
    }
    if (nextEmail !== (user?.email || "").toLowerCase()) {
      payload.email = nextEmail;
    }
    if (nextFullname !== (user?.fullname || "")) {
      payload.fullname = nextFullname;
    }

    if (Object.keys(payload).length === 0) {
      toast.info("No changes to save");
      return;
    }

    try {
      const updatedUser = await updateDetails(payload);
      if (updatedUser) {
        setUser(updatedUser);
        reset({
          username: updatedUser.username || "",
          email: updatedUser.email || "",
          fullname: updatedUser.fullname || "",
        });
      }
      toast.success("Profile updated");
    } catch (err) {
      setServerError(err.message);
      toast.error(err.message);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="rounded-xl border border-border bg-card p-5 space-y-4"
    >
      <div>
        <h3 className="text-base font-semibold text-foreground">
          Update details
        </h3>
        <p className="text-xs text-muted-foreground">
          Only modified fields will be sent to the server.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="settings-username">Username</Label>
          <Input
            id="settings-username"
            type="text"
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
          <Label htmlFor="settings-fullname">Full name</Label>
          <Input
            id="settings-fullname"
            type="text"
            placeholder="Your full name"
            {...register("fullname")}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="settings-email">Email</Label>
        <Input
          id="settings-email"
          type="email"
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
          <p className="text-xs text-destructive">{errors.email.message}</p>
        )}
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
          disabled={loading}
          className="bg-[#6366f1] hover:bg-[#818cf8] text-white"
        >
          {loading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Saving...
            </>
          ) : (
            "Save changes"
          )}
        </Button>
      </div>
    </form>
  );
}
