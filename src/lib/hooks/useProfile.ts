import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { ChurchProfileData } from "@/types/profile";

async function fetchProfile(): Promise<ChurchProfileData | null> {
  const res = await fetch("/api/profile");
  if (!res.ok) throw new Error("프로필 조회 실패");
  return res.json();
}

async function saveProfile(data: ChurchProfileData): Promise<ChurchProfileData> {
  const method = data.id ? "PUT" : "POST";
  const body = data.id ? data : { ...data };
  const res = await fetch("/api/profile", {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error("프로필 저장 실패");
  return res.json();
}

export function useProfile() {
  return useQuery({
    queryKey: ["profile"],
    queryFn: fetchProfile,
  });
}

export function useSaveProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });
}
