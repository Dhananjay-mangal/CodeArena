import { useCallback, useState } from "react";
import api, { getErrorMessage } from "@/lib/api";

export function useProfileUpload() {
  const [loading, setLoading] = useState(false);

  const uploadPhoto = useCallback(async (file) => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("profilePhoto", file);
      const res = await api.patch("/change-profile-photo", formData);
      return res.data?.data ?? null;
    } catch (err) {
      throw new Error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  return { uploadPhoto, loading };
}
