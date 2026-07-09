export type TimestampString = string;

export type AppUser = {
  id: string;
  firebaseUid: string;
  email: string;
  displayName: string;
  profileImg?: string | null;
  welcomeEmailSent: boolean;
  createdAt: TimestampString;
};

export type Category = {
  id: string;
  categoryName: string;
  slug: string;
};

export type PromptStatus = "draft" | "published" | "archived";

export type Prompt = {
  id: string;
  title: string;
  systemPrompt: string;
  variables?: string | null;
  status: PromptStatus;
  likesCount: number;
  createdAt: TimestampString;
  updatedAt: TimestampString;
  user: AppUser;
  category: Category;
};

export type Like = {
  user: AppUser;
  prompt: Prompt;
  createdAt: TimestampString;
};

export type Comment = {
  id: string;
  content: string;
  user: AppUser;
  prompt: Prompt;
  createdAt: TimestampString;
};
