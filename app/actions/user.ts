"use server";

import { z } from "zod";
import { sendWelcomeEmail } from "@/app/actions/email";
import { runDataConnectMutation, runDataConnectQuery } from "@/lib/dataconnect";
import type { AppUser } from "@/types/database";

const syncAuthenticatedUserSchema = z.object({
  firebaseUid: z.string().trim().min(1, "Missing Firebase user id."),
  email: z.string().trim().email("Firebase user is missing a valid email address."),
  displayName: z.string().trim().optional().nullable(),
  profileImg: z.string().trim().url().optional().nullable()
});

export type SyncAuthenticatedUserInput = z.input<typeof syncAuthenticatedUserSchema>;

export type SyncAuthenticatedUserResult =
  | {
      ok: true;
      user: AppUser;
    }
  | {
      ok: false;
      error: string;
    };

type UserMutationVariables = {
  firebaseUid: string;
  email: string;
  displayName: string;
  profileImg: string | null;
};

type GetUserByFirebaseUidData = {
  users: AppUser[];
};

type GetUserByEmailData = {
  users: AppUser[];
};

type ListUsersData = {
  users: AppUser[];
};

type InsertUserData = {
  user_insert: unknown;
};

type MarkWelcomeEmailSentData = {
  user_update: unknown;
};

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getFallbackDisplayName(email: string) {
  return email.split("@")[0] || "PrompterAI User";
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function isAlreadyExistsError(error: unknown) {
  if (!(error instanceof Error)) {
    return false;
  }

  const message = error.message.toLowerCase();
  return message.includes("already_exists") || message.includes("unique constraint") || message.includes("duplicate");
}

function getActionErrorMessage(error: unknown) {
  if (error instanceof z.ZodError) {
    return error.issues[0]?.message ?? "Invalid user profile data.";
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return "Unable to sync your profile. Please try again.";
}

async function sendWelcomeEmailOnce(appUser: AppUser) {
  if (appUser.welcomeEmailSent) {
    return appUser;
  }

  const emailResult = await sendWelcomeEmail(appUser.email, appUser.displayName);
  if (!emailResult.success) {
    console.warn("Welcome email skipped:", emailResult.error);
    return appUser;
  }

  try {
    await runDataConnectMutation<MarkWelcomeEmailSentData, { userId: string }>("MarkWelcomeEmailSent", {
      userId: appUser.id
    });
    return { ...appUser, welcomeEmailSent: true };
  } catch (markError) {
    console.warn("Welcome email sent but could not be marked as sent:", markError);
    return appUser;
  }
}

export async function syncAuthenticatedUserAction(
  input: SyncAuthenticatedUserInput
): Promise<SyncAuthenticatedUserResult> {
  try {
    const parsed = syncAuthenticatedUserSchema.parse(input);
    const email = normalizeEmail(parsed.email);

    const [existingUserData, existingEmailData] = await Promise.all([
      runDataConnectQuery<GetUserByFirebaseUidData, { firebaseUid: string }>("GetUserByFirebaseUid", {
        firebaseUid: parsed.firebaseUid
      }),
      runDataConnectQuery<GetUserByEmailData, { email: string }>("GetUserByEmail", { email })
    ]);

    let existingUser: AppUser | undefined = existingUserData.users[0] ?? existingEmailData.users[0];
    if (!existingUser) {
      const allUsersData = await runDataConnectQuery<ListUsersData, Record<string, never>>("ListUsers", {});
      existingUser = allUsersData.users.find(
        (appUser) => appUser.firebaseUid === parsed.firebaseUid || normalizeEmail(appUser.email) === email
      );
    }

    if (existingUser) {
      return {
        ok: true,
        user: await sendWelcomeEmailOnce(existingUser)
      };
    }

    const variables: UserMutationVariables = {
      firebaseUid: parsed.firebaseUid,
      email,
      displayName: parsed.displayName || getFallbackDisplayName(email),
      profileImg: parsed.profileImg || null
    };

    try {
      await runDataConnectMutation<InsertUserData, UserMutationVariables>("InsertUser", variables);
    } catch (insertError) {
      if (!isAlreadyExistsError(insertError)) {
        throw insertError;
      }

      const [existingUserAfterConflict, existingEmailAfterConflict] = await Promise.all([
        runDataConnectQuery<GetUserByFirebaseUidData, { firebaseUid: string }>("GetUserByFirebaseUid", {
          firebaseUid: parsed.firebaseUid
        }),
        runDataConnectQuery<GetUserByEmailData, { email: string }>("GetUserByEmail", { email })
      ]);
      const conflictedUser = existingUserAfterConflict.users[0] ?? existingEmailAfterConflict.users[0];

      if (conflictedUser) {
        return {
          ok: true,
          user: await sendWelcomeEmailOnce(conflictedUser)
        };
      }

      throw insertError;
    }

    let insertedUser: AppUser | undefined;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const insertedUserData = await runDataConnectQuery<GetUserByFirebaseUidData, { firebaseUid: string }>(
        "GetUserByFirebaseUid",
        { firebaseUid: parsed.firebaseUid }
      );

      insertedUser = insertedUserData.users[0];
      if (insertedUser) break;
      await wait(250);
    }

    if (!insertedUser) {
      const allUsersData = await runDataConnectQuery<ListUsersData, Record<string, never>>("ListUsers", {});
      insertedUser = allUsersData.users.find((appUser) => appUser.firebaseUid === parsed.firebaseUid || normalizeEmail(appUser.email) === email);
    }

    if (!insertedUser) {
      throw new Error("User was inserted but could not be loaded from the database.");
    }

    return {
      ok: true,
      user: await sendWelcomeEmailOnce(insertedUser)
    };
  } catch (error) {
    console.error("Firebase Auth user sync failed:", error);

    return {
      ok: false,
      error: getActionErrorMessage(error)
    };
  }
}
