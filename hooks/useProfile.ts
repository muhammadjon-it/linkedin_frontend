import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addEducation, addExperience, addSkill, deleteEducation, deleteExperience,
  deleteSkill, getUserById, updateExperience, updateProfile, uploadProfilePhoto,
} from "@/api/users";
import { currentUserKey } from "@/hooks/useAuth";
import { useAuthStore } from "@/store/authStore";
import type { ExperienceInput, User } from "@/types/user";

// Query
function profileKey(id: string) {
  return ["users", "profile", id];
}

export function useProfile(id: string) {
  return useQuery({
    queryKey: profileKey(id),
    queryFn: ({ signal }) => getUserById(id, signal),
    enabled: Boolean(id),
  });
}

// Cache
function useSaveProfile() {
  const queryClient = useQueryClient();

  return async function saveProfile(user: User, displayChanged = false) {
    await queryClient.cancelQueries({ queryKey: profileKey(user.id) });
    queryClient.setQueryData(profileKey(user.id), user);

    const { user: currentUser, setUser } = useAuthStore.getState();
    if (currentUser?.id === user.id) {
      const updated = { ...currentUser, ...user };
      setUser(updated);
      queryClient.setQueryData(currentUserKey, updated);
    }

    const requests = [queryClient.invalidateQueries({ queryKey: profileKey(user.id) })];
    if (displayChanged) {
      requests.push(
        queryClient.invalidateQueries({ queryKey: ["users", "suggestions"] }),
        queryClient.invalidateQueries({ queryKey: ["users", "search"] }),
      );
    }
    await Promise.all(requests);
  };
}

// Mutations
export function useUpdateProfile() {
  const saveProfile = useSaveProfile();
  return useMutation({ mutationFn: updateProfile, onSuccess: (user) => saveProfile(user, true) });
}

export function useUploadProfilePhoto() {
  const saveProfile = useSaveProfile();
  return useMutation({ mutationFn: uploadProfilePhoto, onSuccess: (user) => saveProfile(user, true) });
}

export function useExperienceActions() {
  const saveProfile = useSaveProfile();
  const add = useMutation({ mutationFn: addExperience, onSuccess: (user) => saveProfile(user) });
  const update = useMutation({
    mutationFn: ({ id, data }: { id: string; data: ExperienceInput }) => updateExperience(id, data),
    onSuccess: (user) => saveProfile(user),
  });
  const remove = useMutation({ mutationFn: deleteExperience, onSuccess: (user) => saveProfile(user) });

  return { add, update, remove };
}

export function useEducationActions() {
  const saveProfile = useSaveProfile();
  const add = useMutation({ mutationFn: addEducation, onSuccess: (user) => saveProfile(user) });
  const remove = useMutation({ mutationFn: deleteEducation, onSuccess: (user) => saveProfile(user) });

  return { add, remove };
}

export function useSkillActions() {
  const saveProfile = useSaveProfile();
  const add = useMutation({ mutationFn: addSkill, onSuccess: (user) => saveProfile(user) });
  const remove = useMutation({ mutationFn: deleteSkill, onSuccess: (user) => saveProfile(user) });

  return { add, remove };
}
