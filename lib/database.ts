import type { User as FirebaseUser } from "firebase/auth";
import { syncAuthenticatedUserAction } from "@/app/actions/user";
import { runDataConnectMutation, runDataConnectQuery } from "@/lib/dataconnect";
import type { AppUser, Category, Comment, Like, Prompt, PromptStatus } from "@/types/database";

export type UpsertUserVariables = {
  firebaseUid: string;
  email: string;
  displayName: string;
  profileImg?: string | null;
};

export type UpdateUserVariables = {
  userId: string;
  email: string;
  displayName: string;
  profileImg?: string | null;
};

export type CreatePromptVariables = {
  title: string;
  systemPrompt: string;
  variables?: string | null;
  status?: PromptStatus;
  userId: string;
  categoryId: string;
};

export type AddCommentVariables = {
  content: string;
  userId: string;
  promptId: string;
};

export type LikePromptVariables = {
  userId: string;
  promptId: string;
  likesCount: number;
};

export type UserLikeSummary = {
  prompt: Pick<Prompt, "id">;
};

export type UpdatePromptStatusVariables = {
  promptId: string;
  status: PromptStatus;
};

export async function syncAuthenticatedUser(user: FirebaseUser) {
  const result = await syncAuthenticatedUserAction({
    firebaseUid: user.uid,
    email: user.email ?? "",
    displayName: user.displayName ?? user.email?.split("@")[0] ?? "PrompterAI User",
    profileImg: user.photoURL
  });

  if (!result.ok) {
    throw new Error(result.error);
  }

  return { users: [result.user] };
}

export async function getUserByFirebaseUid(firebaseUid: string) {
  return runDataConnectQuery<{ users: AppUser[] }, { firebaseUid: string }>("GetUserByFirebaseUid", { firebaseUid });
}

export async function getUserByEmail(email: string) {
  return runDataConnectQuery<{ users: AppUser[] }, { email: string }>("GetUserByEmail", { email: email.trim().toLowerCase() });
}

export async function listUsers() {
  return runDataConnectQuery<{ users: AppUser[] }, Record<string, never>>("ListUsers", {});
}

export async function insertUser(variables: UpsertUserVariables) {
  return runDataConnectMutation<{ user_insert: unknown }, UpsertUserVariables>("InsertUser", variables);
}

export async function updateUser(variables: UpdateUserVariables) {
  return runDataConnectMutation<{ user_update: unknown }, UpdateUserVariables>("UpdateUser", variables);
}

export async function markWelcomeEmailSent(userId: string) {
  return runDataConnectMutation<{ user_update: unknown }, { userId: string }>("MarkWelcomeEmailSent", { userId });
}

export async function deleteUser(userId: string) {
  return runDataConnectMutation<{ user_delete?: unknown }, { userId: string }>("DeleteUser", { userId });
}

export async function listCategories() {
  return runDataConnectQuery<{ categories: Category[] }, Record<string, never>>("ListCategories", {});
}

export async function getCategoryBySlug(slug: string) {
  const data = await runDataConnectQuery<{ categories: Category[] }, { slug: string }>("GetCategoryBySlug", { slug });
  return data.categories[0] ?? null;
}

export async function listPrompts() {
  return runDataConnectQuery<{ prompts: Prompt[] }, Record<string, never>>("ListPrompts", {});
}

export async function listUserLikes(userId: string) {
  return runDataConnectQuery<{ likes: UserLikeSummary[] }, { userId: string }>("ListUserLikes", { userId });
}

export async function getPrompt(promptId: string) {
  return runDataConnectQuery<{ prompt: Prompt | null }, { promptId: string }>("GetPrompt", { promptId });
}

export async function listPromptComments(promptId: string) {
  return runDataConnectQuery<{ comments: Comment[] }, { promptId: string }>("ListPromptComments", { promptId });
}

export async function createPrompt(variables: CreatePromptVariables) {
  return runDataConnectMutation<{ prompt_insert: Prompt }, CreatePromptVariables>("CreatePrompt", variables);
}

export async function updatePromptStatus(variables: UpdatePromptStatusVariables) {
  return runDataConnectMutation<{ prompt_update: unknown }, UpdatePromptStatusVariables>("UpdatePromptStatus", variables);
}

export async function likePrompt(variables: LikePromptVariables) {
  return runDataConnectMutation<{ like_insert: Like }, LikePromptVariables>("LikePrompt", variables);
}

export async function unlikePrompt(variables: LikePromptVariables) {
  return runDataConnectMutation<{ like_delete?: Like | null }, LikePromptVariables>("UnlikePrompt", variables);
}

export async function addComment(variables: AddCommentVariables) {
  return runDataConnectMutation<{ comment_insert: Comment }, AddCommentVariables>("AddComment", variables);
}
